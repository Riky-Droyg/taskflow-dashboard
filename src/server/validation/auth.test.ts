import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "better-auth/crypto";

import { signInSchema, signUpSchema } from "./auth";

describe("authentication boundary", () => {
  it("normalizes email and validates signup fields", () => {
    const result = signUpSchema.parse({
      name: "  Test User  ",
      email: "  TEST@EXAMPLE.COM ",
      password: "safe-password",
    });
    expect(result).toMatchObject({ name: "Test User", email: "test@example.com" });
    expect(signUpSchema.safeParse({ name: "A", email: "wrong", password: "short" }).success).toBe(
      false,
    );
  });

  it("requires a valid login payload", () => {
    expect(
      signInSchema.safeParse({ email: "user@example.com", password: "password123" }).success,
    ).toBe(true);
    expect(signInSchema.safeParse({ email: "user@example.com", password: "123" }).success).toBe(
      false,
    );
  });

  it("hashes passwords with Better Auth and verifies without exposing plaintext", async () => {
    const password = "correct-horse-battery-staple";
    const hash = await hashPassword(password);
    expect(hash).not.toContain(password);
    await expect(verifyPassword({ hash, password })).resolves.toBe(true);
    await expect(verifyPassword({ hash, password: "wrong-password" })).resolves.toBe(false);
  });
});
