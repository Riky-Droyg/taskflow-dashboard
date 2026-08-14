import { beforeEach, describe, expect, it, vi } from "vitest";

const { info } = vi.hoisted(() => ({ info: vi.fn() }));
vi.mock("@/server/env", () => ({
  env: {
    EMAIL_PROVIDER: "resend",
    EMAIL_FROM: "taskflow@example.test",
    RESEND_API_KEY: "resend-test-secret",
  },
}));
vi.mock("@/server/observability/logger", () => ({ logger: { info } }));

import { sendPasswordResetEmail } from "./email-service";

describe("Resend email adapter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200 }));
  });

  it("uses the API adapter while keeping credentials out of logs", async () => {
    await expect(
      sendPasswordResetEmail("private@example.test", "https://taskflow.test/reset?token=secret"),
    ).resolves.toEqual({ delivered: true, provider: "resend" });
    expect(fetch).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ Authorization: "Bearer resend-test-secret" }),
      }),
    );
    expect(info).toHaveBeenCalledWith("email_delivered", { category: "password-reset" });
    expect(JSON.stringify(info.mock.calls)).not.toContain("resend-test-secret");
    expect(JSON.stringify(info.mock.calls)).not.toContain("private@example.test");
  });
});
