import http from "k6/http";
import { check, sleep } from "k6";

// Baseline / Load Testing Configuration:
// - 100 virtual users
// - Running continuously for 1 minute
// - Thousands of requests sent during that minute
export const options = {
  vus: 100,
  duration: "1m",
  thresholds: {
    http_req_duration: ["p(95)<1500", "avg<500"],
    http_req_failed: ["rate<0.01"],
  },
};

const BASE_URL = __ENV.TARGET_URL || "http://127.0.0.1:8080";

export default function () {
  const healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, {
    "health status is 200": (r) => r.status === 200,
    "health response time < 1500ms": (r) => r.timings.duration < 1500,
  });

  sleep(0.5);
}
