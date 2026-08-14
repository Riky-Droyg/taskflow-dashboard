import { describe, expect, it } from "vitest";
import { scrubSentryEvent } from "./sentry-privacy";

describe("Sentry privacy", () => {
  it("removes request secrets and user data", () => {
    const event = scrubSentryEvent({
      user: { email: "user@example.test" },
      extra: { token: "secret" },
      breadcrumbs: [{ message: "password=secret" }],
      request: {
        url: "https://taskflow.test/reset?token=secret",
        headers: { authorization: "Bearer secret" },
        cookies: { session: "secret" },
        data: { password: "secret" },
        query_string: "token=secret",
      },
    });
    expect(event.user).toBeUndefined();
    expect(event.extra).toBeUndefined();
    expect(event.breadcrumbs).toBeUndefined();
    expect(event.request).toEqual({ url: "https://taskflow.test/reset", headers: undefined });
  });
});
