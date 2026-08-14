import { beforeEach, describe, expect, it, vi } from "vitest";

const { info } = vi.hoisted(() => ({ info: vi.fn() }));
vi.mock("@/server/env", () => ({ env: { EMAIL_PROVIDER: "development" } }));
vi.mock("@/server/observability/logger", () => ({ logger: { info } }));

import { sendVerificationEmail } from "./email-service";

describe("development email adapter", () => {
  beforeEach(() => vi.clearAllMocks());

  it("suppresses delivery without logging the recipient or action token", async () => {
    await expect(
      sendVerificationEmail("private@example.test", "https://taskflow.test/verify?token=secret"),
    ).resolves.toEqual({ delivered: false, provider: "development" });
    expect(info).toHaveBeenCalledWith("development_email_suppressed", {
      category: "verification",
    });
    expect(JSON.stringify(info.mock.calls)).not.toContain("private@example.test");
    expect(JSON.stringify(info.mock.calls)).not.toContain("secret");
  });
});
