import http from "k6/http";
import { check, sleep } from "k6";

const baseUrl = __ENV.BASE_URL || "http://localhost:3000";
const email = __ENV.TEST_EMAIL;
const password = __ENV.TEST_PASSWORD;

if (!email || !password) throw new Error("TEST_EMAIL and TEST_PASSWORD are required.");
if (!__ENV.ALLOW_PRODUCTION_LOAD_TEST && /taskflow.*\.(com|app)$/i.test(baseUrl)) {
  throw new Error("Refusing a production-looking target without ALLOW_PRODUCTION_LOAD_TEST=1.");
}

export const options = {
  scenarios: {
    workspace_reads: {
      executor: "ramping-vus",
      stages: [
        { duration: "20s", target: 10 },
        { duration: "40s", target: 10 },
        { duration: "20s", target: 0 },
      ],
      gracefulRampDown: "10s",
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<750"],
    checks: ["rate>0.99"],
  },
};

export function setup() {
  const response = http.post(
    `${baseUrl}/api/auth/sign-in/email`,
    JSON.stringify({ email, password }),
    { headers: { "content-type": "application/json", origin: baseUrl } },
  );
  check(response, { "load-test user signs in": (result) => result.status === 200 });
  if (response.status !== 200) throw new Error(`Sign-in failed with HTTP ${response.status}.`);
  return { cookie: response.headers["Set-Cookie"] };
}

export default function workspaceReads({ cookie }) {
  const params = { headers: { cookie }, redirects: 0 };
  for (const path of ["/api/health", "/projects", "/tasks", "/dashboard", "/calendar"])
    check(http.get(`${baseUrl}${path}`, params), {
      [`${path} responds successfully`]: (response) => response.status === 200,
    });
  sleep(1);
}
