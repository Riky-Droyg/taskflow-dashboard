import { describe, expect, it } from "vitest";
import { authRateLimit } from "./rate-limit";

describe("authentication rate limits", () => {
  it("applies stricter limits to sensitive endpoints", () => {
    expect(authRateLimit.customRules["/sign-in/email"].max).toBeLessThan(authRateLimit.max);
    expect(authRateLimit.customRules["/request-password-reset"].max).toBe(3);
    expect(authRateLimit.storage).toBe("database");
  });
});
