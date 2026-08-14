import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it("allows only application-relative paths", () => {
    expect(safeRedirectPath("/tasks?project=one")).toBe("/tasks?project=one");
    expect(safeRedirectPath("https://evil.test/steal")).toBe("/projects");
    expect(safeRedirectPath("//evil.test/steal")).toBe("/projects");
    expect(safeRedirectPath("javascript:alert(1)")).toBe("/projects");
  });
});
