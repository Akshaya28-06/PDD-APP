import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ExcelJS from "exceljs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPORTS_DIR = path.join(__dirname, "reports");
const REPORT_PATH = path.join(REPORTS_DIR, "load-test-report.xlsx");

const VUS = Number(process.env.VUS || 100);
const DURATION_SECONDS = Number(process.env.DURATION_SECONDS || 60);
const EXTERNAL_TARGET_URL = process.env.TARGET_URL || "";

function percentile(sortedArr, p) {
  if (sortedArr.length === 0) return 0;
  const idx = Math.ceil((p / 100) * sortedArr.length) - 1;
  return sortedArr[Math.max(0, Math.min(idx, sortedArr.length - 1))];
}

async function startLocalProxyServer() {
  const proxyPath = path.resolve(__dirname, "../backend/ai-proxy/src/proxy.mjs");
  let handler;
  if (fs.existsSync(proxyPath)) {
    const { createProxyHandler } = await import(pathToFileURL(proxyPath).href);
    handler = createProxyHandler({
      verifyIdToken: async (token) => {
        if (token === "load-test-token") return { uid: "load-user-1", email: "load@test.local" };
        throw new Error("Invalid token");
      },
      groqKey: "mock-groq-key",
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          choices: [{ message: { content: "General medication guidance: consult your pharmacist." } }],
        }),
      }),
      rateLimiter: () => true,
    });
  } else {
    handler = (req, res) => {
      if (req.method === "GET" && req.url === "/health") {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: true, service: "api-load-target" }));
      }
      if (req.method === "POST" && req.url === "/v1/ai/chat") {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: true, choices: [{ message: { content: "OK" } }] }));
      }
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "not_found" }));
    };
  }

  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  return { server, baseUrl: `http://127.0.0.1:${address.port}` };
}

async function runVirtualUser(vuId, baseUrl, endTimeMs, stats, perSecondBuckets) {
  while (Date.now() < endTimeMs) {
    const startNs = process.hrtime.bigint();
    let statusCode = 0;
    let ok = false;
    let endpoint = "/health";

    try {
      // Alternate between GET /health and POST /v1/ai/chat (unauthenticated/auth check)
      const isHealth = stats.total % 4 !== 0;
      endpoint = isHealth ? "/health" : "/v1/ai/chat";

      const res = await fetch(`${baseUrl}${endpoint}`, {
        method: isHealth ? "GET" : "POST",
        headers: isHealth
          ? {}
          : {
              "Content-Type": "application/json",
              Authorization: "Bearer load-test-token",
            },
        body: isHealth
          ? undefined
          : JSON.stringify({
              messages: [{ role: "user", content: "What is paracetamol used for?" }],
            }),
      });
      statusCode = res.status;
      await res.arrayBuffer();
      ok = res.status >= 200 && res.status < 400;
    } catch {
      ok = false;
      statusCode = 0;
    }

    const durationMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    stats.total += 1;
    if (ok) stats.passed += 1;
    else stats.failed += 1;
    stats.durations.push(durationMs);

    const secIndex = Math.max(0, Math.floor((Date.now() - stats.startTimeMs) / 1000));
    if (!perSecondBuckets.has(secIndex)) {
      perSecondBuckets.set(secIndex, { second: secIndex + 1, requests: 0, errors: 0, totalMs: 0 });
    }
    const bucket = perSecondBuckets.get(secIndex);
    bucket.requests += 1;
    if (!ok) bucket.errors += 1;
    bucket.totalMs += durationMs;

    if (stats.samples.length < 500) {
      stats.samples.push({
        vuId,
        endpoint,
        statusCode,
        ok,
        durationMs: Number(durationMs.toFixed(2)),
        timestamp: new Date().toISOString(),
      });
    }

    // Small yield so 100 VUs run smoothly without starving event loop
    await new Promise((r) => setTimeout(r, 25));
  }
}

async function generateExcelReport(summary, perSecondRows, samples) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Meal-Res-Q / PDDApp Load Test Runner";
  workbook.created = new Date();

  // Sheet 1: Summary
  const summarySheet = workbook.addWorksheet("Load Test Summary");
  summarySheet.columns = [
    { header: "Metric", key: "metric", width: 34 },
    { header: "Value", key: "value", width: 28 },
    { header: "Description", key: "description", width: 52 },
  ];
  summarySheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  summarySheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F4E78" } };

  const summaryRows = [
    { metric: "Test Type", value: "Baseline / Load Testing", description: "Concurrent virtual users sustained over target duration" },
    { metric: "Virtual Users (VUs)", value: summary.vus, description: "Concurrent simulated users" },
    { metric: "Test Duration (seconds)", value: summary.durationSec, description: "Continuous load test duration" },
    { metric: "Target Base URL", value: summary.baseUrl, description: "API endpoint under test" },
    { metric: "Total Requests Sent", value: summary.totalRequests, description: "Total HTTP requests completed" },
    { metric: "Successful Requests", value: summary.passedRequests, description: "HTTP 2xx/3xx responses" },
    { metric: "Failed Requests", value: summary.failedRequests, description: "HTTP 4xx/5xx or network errors" },
    { metric: "Error Rate (%)", value: `${summary.errorRate}%`, description: "Percentage of failed requests" },
    { metric: "Requests Per Second (RPS)", value: summary.rps, description: "Throughput handled by API per second" },
    { metric: "Min Response Time (ms)", value: summary.minMs, description: "Fastest observed response time" },
    { metric: "Average Response Time (ms)", value: summary.avgMs, description: "Mean response time across all requests" },
    { metric: "P50 (Median) Response Time (ms)", value: summary.p50Ms, description: "50th percentile response time" },
    { metric: "P95 Response Time (ms)", value: summary.p95Ms, description: "95th percentile response time" },
    { metric: "P99 Response Time (ms)", value: summary.p99Ms, description: "99th percentile response time" },
    { metric: "Max Response Time (ms)", value: summary.maxMs, description: "Slowest observed response time" },
    { metric: "Generated At", value: new Date().toISOString(), description: "UTC timestamp of report generation" },
  ];
  summarySheet.addRows(summaryRows);

  // Sheet 2: Per-Second Throughput
  const rpsSheet = workbook.addWorksheet("Per-Second Metrics");
  rpsSheet.columns = [
    { header: "Second #", key: "second", width: 12 },
    { header: "Requests/sec (RPS)", key: "requests", width: 20 },
    { header: "Errors", key: "errors", width: 12 },
    { header: "Avg Latency (ms)", key: "avgMs", width: 20 },
  ];
  rpsSheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  rpsSheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2E75B6" } };
  rpsSheet.addRows(perSecondRows);

  // Sheet 3: Request Samples
  const sampleSheet = workbook.addWorksheet("Request Samples");
  sampleSheet.columns = [
    { header: "VU ID", key: "vuId", width: 10 },
    { header: "Endpoint", key: "endpoint", width: 22 },
    { header: "HTTP Status", key: "statusCode", width: 14 },
    { header: "Passed", key: "ok", width: 10 },
    { header: "Response Time (ms)", key: "durationMs", width: 20 },
    { header: "Timestamp", key: "timestamp", width: 28 },
  ];
  sampleSheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sampleSheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2E75B6" } };
  sampleSheet.addRows(samples);

  await workbook.xlsx.writeFile(REPORT_PATH);
  console.log(`[load-tests] Excel report saved to ${REPORT_PATH}`);
}

async function main() {
  let localServer = null;
  let baseUrl = EXTERNAL_TARGET_URL;

  if (!baseUrl) {
    const started = await startLocalProxyServer();
    localServer = started.server;
    baseUrl = started.baseUrl;
  }

  console.log(`[load-tests] Starting Baseline/Load Test: ${VUS} VUs for ${DURATION_SECONDS}s against ${baseUrl}`);

  const stats = {
    total: 0,
    passed: 0,
    failed: 0,
    durations: [],
    samples: [],
    startTimeMs: Date.now(),
  };
  const perSecondBuckets = new Map();
  const endTimeMs = stats.startTimeMs + DURATION_SECONDS * 1000;

  const vuPromises = [];
  for (let i = 1; i <= VUS; i += 1) {
    vuPromises.push(runVirtualUser(i, baseUrl, endTimeMs, stats, perSecondBuckets));
  }
  await Promise.all(vuPromises);

  if (localServer) {
    await new Promise((resolve) => localServer.close(resolve));
  }

  const elapsedSec = Math.max(0.001, (Date.now() - stats.startTimeMs) / 1000);
  const sorted = [...stats.durations].sort((a, b) => a - b);
  const sumMs = sorted.reduce((acc, v) => acc + v, 0);

  const summary = {
    vus: VUS,
    durationSec: Number(elapsedSec.toFixed(2)),
    baseUrl,
    totalRequests: stats.total,
    passedRequests: stats.passed,
    failedRequests: stats.failed,
    errorRate: stats.total > 0 ? ((stats.failed / stats.total) * 100).toFixed(2) : "0.00",
    rps: Number((stats.total / elapsedSec).toFixed(2)),
    minMs: sorted.length ? Number(sorted[0].toFixed(2)) : 0,
    avgMs: sorted.length ? Number((sumMs / sorted.length).toFixed(2)) : 0,
    p50Ms: Number(percentile(sorted, 50).toFixed(2)),
    p95Ms: Number(percentile(sorted, 95).toFixed(2)),
    p99Ms: Number(percentile(sorted, 99).toFixed(2)),
    maxMs: sorted.length ? Number(sorted[sorted.length - 1].toFixed(2)) : 0,
  };

  const perSecondRows = Array.from(perSecondBuckets.values())
    .sort((a, b) => a.second - b.second)
    .map((b) => ({
      second: b.second,
      requests: b.requests,
      errors: b.errors,
      avgMs: b.requests > 0 ? Number((b.totalMs / b.requests).toFixed(2)) : 0,
    }));

  console.log("[load-tests] Results:", summary);
  await generateExcelReport(summary, perSecondRows, stats.samples);

  if (stats.failed > 0 && stats.failed / Math.max(1, stats.total) > 0.05) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("[load-tests] Fatal error:", err);
  process.exit(1);
});
