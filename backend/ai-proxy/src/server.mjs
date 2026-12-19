import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createProxyHandler } from "./proxy.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, "../../../.env");

// Load root .env if present (never logs secret values)
if (fs.existsSync(rootEnvPath)) {
  const lines = fs.readFileSync(rootEnvPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (key && val && !process.env[key]) {
      process.env[key] = val;
    }
  }
}

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "pdd-rx";
const CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
let cachedCerts = null;
let certsExpiresAt = 0;

async function getFirebasePublicCerts() {
  const now = Date.now();
  if (cachedCerts && now < certsExpiresAt) return cachedCerts;
  const res = await fetch(CERTS_URL);
  if (!res.ok) throw new Error(`Failed to fetch Firebase certs: ${res.status}`);
  const cacheControl = res.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600_000;
  cachedCerts = await res.json();
  certsExpiresAt = now + maxAgeMs;
  return cachedCerts;
}

function decodeBase64Url(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  return Buffer.from(padded, "base64");
}

/**
 * Cryptographically verifies a Firebase Auth ID token (RS256) against Google's official X.509 certificates.
 */
async function verifyFirebaseIdToken(token) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Malformed JWT");

  const header = JSON.parse(decodeBase64Url(parts[0]).toString("utf8"));
  const payload = JSON.parse(decodeBase64Url(parts[1]).toString("utf8"));

  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported JWT header");
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= nowSec) throw new Error("Token expired");
  if (typeof payload.iat !== "number" || payload.iat > nowSec + 300) throw new Error("Invalid iat");
  if (payload.aud !== PROJECT_ID) throw new Error("Invalid audience");
  if (payload.iss !== `https://securetoken.google.com/${PROJECT_ID}`) throw new Error("Invalid issuer");
  if (typeof payload.sub !== "string" || !payload.sub) throw new Error("Missing sub");

  const certs = await getFirebasePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) throw new Error("Unknown key id");

  const verifier = crypto.createVerify("RSA-SHA256");
  verifier.update(`${parts[0]}.${parts[1]}`);
  verifier.end();
  if (!verifier.verify(certPem, decodeBase64Url(parts[2]))) {
    throw new Error("Invalid JWT signature");
  }

  return { uid: payload.sub, email: payload.email || "" };
}

const PORT = Number(process.env.PORT || 8080);
const handler = createProxyHandler({
  verifyIdToken: verifyFirebaseIdToken
});

const server = http.createServer(handler);
server.listen(PORT, "0.0.0.0", () => {
  console.log(`[ai-proxy] Listening on http://0.0.0.0:${PORT} (project=${PROJECT_ID}, groq=${Boolean(process.env.GROQ_API_KEY)}, openrouter=${Boolean(process.env.OPENROUTER_API_KEY)})`);
});
