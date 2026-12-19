import http from "node:http";

const MAX_BODY_BYTES = 32 * 1024;
const MAX_MESSAGES = 12;
const MAX_CONTENT_CHARS = 1500;
const PROVIDER_TIMEOUT_MS = 20_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQ = 20;

const SYSTEM_SAFETY_PROMPT =
  "You are RxAssist, a healthcare information assistant. Provide general medication education only. " +
  "Do not invent medication dosages, fabricate prescription details, or diagnose medical conditions. " +
  "Always encourage patients to verify medication changes with a licensed doctor or pharmacist.";

/**
 * Validates incoming ChatRequest payload without logging sensitive medical text.
 */
export function validateChatPayload(body) {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Invalid JSON body" };
  }
  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    return { valid: false, error: `messages must contain 1..${MAX_MESSAGES} items` };
  }
  const sanitized = [];
  for (const msg of messages) {
    if (!msg || typeof msg !== "object") {
      return { valid: false, error: "Invalid message entry" };
    }
    const role = msg.role;
    const content = typeof msg.content === "string" ? msg.content.trim() : "";
    if (!["system", "user", "assistant"].includes(role)) {
      return { valid: false, error: "Invalid message role" };
    }
    if (!content || content.length > MAX_CONTENT_CHARS) {
      return { valid: false, error: `Message content must be 1..${MAX_CONTENT_CHARS} chars` };
    }
    sanitized.push({ role, content });
  }
  const maxTokens = Number.isFinite(body.max_tokens)
    ? Math.min(Math.max(Number(body.max_tokens), 64), 1500)
    : 1000;
  const temperature = Number.isFinite(body.temperature)
    ? Math.min(Math.max(Number(body.temperature), 0), 1)
    : 0.5;

  return {
    valid: true,
    payload: {
      model: typeof body.model === "string" ? body.model : "",
      messages: [{ role: "system", content: SYSTEM_SAFETY_PROMPT }, ...sanitized.filter((m) => m.role !== "system")],
      max_tokens: maxTokens,
      temperature
    }
  };
}

export function createRateLimiter(windowMs = RATE_LIMIT_WINDOW_MS, maxReq = RATE_LIMIT_MAX_REQ) {
  const buckets = new Map();
  return function checkLimit(uid, now = Date.now()) {
    const entry = buckets.get(uid);
    if (!entry || now - entry.windowStart >= windowMs) {
      buckets.set(uid, { windowStart: now, count: 1 });
      return true;
    }
    if (entry.count >= maxReq) return false;
    entry.count += 1;
    return true;
  };
}

async function callProvider({ url, apiKey, headers = {}, payload, fetchImpl = fetch }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
  try {
    const res = await fetchImpl(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        ...headers
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    if (!res.ok) {
      const err = new Error(`Provider HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) {
      const err = new Error("Empty provider response");
      err.status = 502;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export function createProxyHandler({
  verifyIdToken,
  groqKey = process.env.GROQ_API_KEY || "",
  openRouterKey = process.env.OPENROUTER_API_KEY || "",
  groqModel = process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  openRouterModel = process.env.OPENROUTER_MODEL || "anthropic/claude-3.5-sonnet",
  fetchImpl = fetch,
  rateLimiter = createRateLimiter()
}) {
  return async function handleRequest(req, res) {
    const sendJson = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };

    if (req.method === "GET" && req.url === "/health") {
      return sendJson(200, { ok: true, service: "sara-ai-proxy" });
    }

    if (req.method !== "POST" || req.url !== "/v1/ai/chat") {
      return sendJson(404, { error: "not_found", message: "Endpoint not found" });
    }

    const authHeader = req.headers["authorization"] || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return sendJson(401, { error: "unauthorized", message: "Missing Bearer token" });
    }

    let uid;
    try {
      const decoded = await verifyIdToken(token);
      uid = decoded?.uid;
      if (!uid) throw new Error("Missing uid");
    } catch {
      return sendJson(401, { error: "invalid_token", message: "Authentication token expired or invalid" });
    }

    if (!rateLimiter(uid)) {
      return sendJson(429, { error: "rate_limited", message: "Too many requests. Please wait a moment." });
    }

    let rawBody = "";
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        return sendJson(413, { error: "payload_too_large", message: "Request exceeds size limit" });
      }
      rawBody += chunk;
    }

    let parsed;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return sendJson(400, { error: "invalid_json", message: "Malformed JSON payload" });
    }

    const validation = validateChatPayload(parsed);
    if (!validation.valid) {
      return sendJson(400, { error: "validation_error", message: validation.error });
    }

    if (!groqKey && !openRouterKey) {
      return sendJson(503, { error: "provider_unconfigured", message: "AI provider keys not configured on server" });
    }

    try {
      if (groqKey) {
        try {
          const data = await callProvider({
            url: "https://api.groq.com/openai/v1/chat/completions",
            apiKey: groqKey,
            payload: { ...validation.payload, model: groqModel },
            fetchImpl
          });
          return sendJson(200, data);
        } catch (err) {
          console.warn(`[ai-proxy] Groq failed for uid=${uid.slice(0, 6)}...: status=${err.status || err.name}`);
          if (!openRouterKey) throw err;
        }
      }

      const data = await callProvider({
        url: "https://openrouter.ai/api/v1/chat/completions",
        apiKey: openRouterKey,
        headers: { "HTTP-Referer": "https://ai-rxtranslate.app", "X-Title": "AI RxTranslate" },
        payload: { ...validation.payload, model: openRouterModel },
        fetchImpl
      });
      return sendJson(200, data);
    } catch (err) {
      const status = err?.name === "AbortError" ? 504 : err?.status === 429 ? 429 : 502;
      console.error(`[ai-proxy] Provider failure status=${status}`);
      return sendJson(status, { error: "provider_error", message: "AI service temporarily unavailable" });
    }
  };
}
