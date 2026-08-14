import { afterAll, describe, expect, it } from "vitest";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/server/db/prisma";

const databaseUrl = process.env.DATABASE_URL ?? "";
if (!/test/i.test(databaseUrl)) throw new Error("Integration tests require a test database.");

const suffix = Date.now().toString();
const email = `auth-lifecycle-${suffix}@example.test`;
const baseURL = "http://auth-lifecycle.test";
let verificationToken = "";
let resetToken = "";

const testAuth = betterAuth({
  secret: "integration-test-secret-that-is-longer-than-32-characters",
  baseURL,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    resetPasswordTokenExpiresIn: 60,
    sendResetPassword: async ({ token }) => {
      resetToken = token;
    },
    revokeSessionsOnPasswordReset: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    expiresIn: 60,
    sendVerificationEmail: async ({ token }) => {
      verificationToken = token;
    },
  },
  rateLimit: { enabled: false },
});

async function request(
  path: string,
  init: { method?: string; body?: Record<string, unknown>; cookie?: string } = {},
) {
  const response = await testAuth.handler(
    new Request(`${baseURL}/api/auth${path}`, {
      method: init.method ?? (init.body ? "POST" : "GET"),
      headers: {
        origin: baseURL,
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...(init.cookie ? { cookie: init.cookie } : {}),
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
    }),
  );
  return response;
}

function cookie(response: Response) {
  return response.headers.get("set-cookie")?.split(";")[0] ?? "";
}

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
});

describe("Better Auth lifecycle", () => {
  it("verifies email, resets password once and manages database sessions", async () => {
    const signUp = await request("/sign-up/email", {
      body: { name: "Auth Lifecycle", email, password: "OriginalPass123!" },
    });
    expect(signUp.status).toBe(200);
    expect(verificationToken).not.toBe("");

    const blockedSignIn = await request("/sign-in/email", {
      body: { email, password: "OriginalPass123!" },
    });
    expect(blockedSignIn.status).toBe(403);

    const resend = await request("/send-verification-email", {
      body: { email, callbackURL: "/projects" },
    });
    expect(resend.status).toBe(200);
    const verify = await request(`/verify-email?token=${encodeURIComponent(verificationToken)}`);
    expect([200, 302]).toContain(verify.status);
    expect(await prisma.user.findUnique({ where: { email } })).toMatchObject({
      emailVerified: true,
    });

    const firstSignIn = await request("/sign-in/email", {
      body: { email, password: "OriginalPass123!" },
    });
    expect(firstSignIn.status).toBe(200);
    const firstCookie = cookie(firstSignIn);
    expect(firstCookie).toContain("session_token");

    const resetRequest = await request("/request-password-reset", {
      body: { email, redirectTo: "/reset-password" },
    });
    expect(resetRequest.status).toBe(200);
    expect(resetToken).not.toBe("");
    const reset = await request("/reset-password", {
      body: { newPassword: "ResetPass123!", token: resetToken },
    });
    expect(reset.status).toBe(200);
    expect(
      (
        await request("/reset-password", {
          body: { newPassword: "AgainPass123!", token: resetToken },
        })
      ).status,
    ).toBe(400);
    expect(
      (await request("/sign-in/email", { body: { email, password: "OriginalPass123!" } })).status,
    ).toBe(401);

    const secondSignIn = await request("/sign-in/email", {
      body: { email, password: "ResetPass123!" },
    });
    const secondCookie = cookie(secondSignIn);
    const thirdSignIn = await request("/sign-in/email", {
      body: { email, password: "ResetPass123!" },
    });
    const thirdCookie = cookie(thirdSignIn);
    expect(secondCookie).not.toBe(thirdCookie);

    const sessionsResponse = await request("/list-sessions", { cookie: secondCookie });
    expect(sessionsResponse.status).toBe(200);
    const sessions = (await sessionsResponse.json()) as Array<{ token: string }>;
    expect(sessions.length).toBeGreaterThanOrEqual(2);
    const ownSession = (await (await request("/get-session", { cookie: secondCookie })).json()) as {
      session: { token: string };
    };
    const ownToken = ownSession.session.token;
    const otherSession = sessions.find(({ token }) => token !== ownToken);
    expect(otherSession).toBeDefined();
    const revoke = await request("/revoke-session", {
      cookie: secondCookie,
      body: { token: otherSession!.token },
    });
    expect(revoke.status).toBe(200);
    expect(await (await request("/get-session", { cookie: thirdCookie })).json()).toBeNull();

    const change = await request("/change-password", {
      cookie: secondCookie,
      body: {
        currentPassword: "ResetPass123!",
        newPassword: "FinalPass123!",
        revokeOtherSessions: true,
      },
    });
    expect(change.status).toBe(200);
    expect(
      (await request("/sign-in/email", { body: { email, password: "FinalPass123!" } })).status,
    ).toBe(200);
    expect(
      (
        await request("/reset-password", {
          body: { newPassword: "NopePass123!", token: "invalid" },
        })
      ).status,
    ).toBe(400);

    await request("/request-password-reset", {
      body: { email, redirectTo: "/reset-password" },
    });
    await prisma.verification.updateMany({
      where: { identifier: `reset-password:${resetToken}` },
      data: { expiresAt: new Date(Date.now() - 1_000) },
    });
    expect(
      (
        await request("/reset-password", {
          body: { newPassword: "ExpiredPass123!", token: resetToken },
        })
      ).status,
    ).toBe(400);

    const signOut = await request("/sign-out", { cookie: secondCookie, body: {} });
    expect(signOut.status).toBe(200);
    expect(await (await request("/get-session", { cookie: secondCookie })).json()).toBeNull();
    expect(
      await (await request("/get-session", { cookie: "better-auth.session_token=invalid" })).json(),
    ).toBeNull();

    const expiringSignIn = await request("/sign-in/email", {
      body: { email, password: "FinalPass123!" },
    });
    const expiringCookie = cookie(expiringSignIn);
    await prisma.session.updateMany({
      where: { user: { email } },
      data: { expiresAt: new Date(Date.now() - 1_000) },
    });
    expect(await (await request("/get-session", { cookie: expiringCookie })).json()).toBeNull();
  });
});
