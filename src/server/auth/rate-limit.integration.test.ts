import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/server/db/prisma";

const databaseUrl = process.env.DATABASE_URL ?? "";
if (!/test/i.test(databaseUrl)) throw new Error("Integration tests require a test database.");

const baseURL = "http://rate-limit.test";
const testAuth = betterAuth({
  secret: "rate-limit-integration-secret-longer-than-32-characters",
  baseURL,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true },
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 1,
    customRules: { "/sign-in/email": { window: 60, max: 1 } },
  },
});

beforeAll(() => prisma.rateLimit.deleteMany());
afterAll(async () => {
  await prisma.rateLimit.deleteMany();
  await prisma.$disconnect();
});

describe("shared authentication rate limit", () => {
  it("persists counters in PostgreSQL and throttles subsequent requests", async () => {
    const signIn = () =>
      testAuth.handler(
        new Request(`${baseURL}/api/auth/sign-in/email`, {
          method: "POST",
          headers: { origin: baseURL, "content-type": "application/json" },
          body: JSON.stringify({ email: "missing@example.test", password: "InvalidPass123!" }),
        }),
      );
    expect((await signIn()).status).toBe(401);
    const throttled = await signIn();
    expect(throttled.status).toBe(429);
    expect(await prisma.rateLimit.count()).toBeGreaterThan(0);
  });
});
