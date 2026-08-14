import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ sendMail: vi.fn(), info: vi.fn() }));

vi.mock("@/server/env", () => ({
  env: {
    EMAIL_PROVIDER: "mailpit",
    EMAIL_FROM: "taskflow@example.test",
    SMTP_HOST: "localhost",
    SMTP_PORT: 1025,
  },
}));
vi.mock("@/server/observability/logger", () => ({ logger: { info: mocks.info } }));
vi.mock("nodemailer", () => ({
  default: { createTransport: () => ({ sendMail: mocks.sendMail }) },
}));

import {
  sendPasswordResetEmail,
  sendProjectInvitationEmail,
  sendVerificationEmail,
} from "./email-service";

describe("local email delivery", () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ["verification", () => sendVerificationEmail("user@example.test", "http://localhost/verify")],
    ["password-reset", () => sendPasswordResetEmail("user@example.test", "http://localhost/reset")],
    [
      "project-invitation",
      () => sendProjectInvitationEmail("user@example.test", "Project", "http://localhost/invite"),
    ],
  ])("sends %s messages through Mailpit SMTP", async (category, send) => {
    mocks.sendMail.mockResolvedValue({ messageId: "local-message" });
    await expect(send()).resolves.toEqual({ delivered: true, provider: "mailpit" });
    expect(mocks.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: "user@example.test" }),
    );
    expect(mocks.info).toHaveBeenCalledWith("email_delivered", { category, provider: "mailpit" });
  });
});
