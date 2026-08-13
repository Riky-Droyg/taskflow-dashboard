import { describe, expect, it } from "vitest";
import { hashInvitationToken, normalizeInvitationEmail } from "./invitation-token";

describe("invitation security", () => {
  it("normalizes email and stores a one-way token representation", () => {
    expect(normalizeInvitationEmail(" User@Example.COM ")).toBe("user@example.com");
    const hash = hashInvitationToken("secret-token");
    expect(hash).not.toContain("secret-token");
    expect(hash).toHaveLength(64);
  });
});
