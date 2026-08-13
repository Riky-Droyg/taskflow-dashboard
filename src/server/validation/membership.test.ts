import { describe, expect, it } from "vitest";
import { membershipInputSchema } from "./membership";

describe("membership validation", () => {
  it("trims fields and rejects short roles or mass assignment", () => {
    expect(
      membershipInputSchema.parse({ userId: " u1 ", role: " Designer ", permission: "EXECUTOR" }),
    ).toEqual({ userId: "u1", role: "Designer", permission: "EXECUTOR" });
    const result = membershipInputSchema.safeParse({
      userId: "u1",
      role: "x",
      permission: "OWNER",
      createdAt: new Date(),
    });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.flatten().fieldErrors.role).toBeDefined();
  });
});
