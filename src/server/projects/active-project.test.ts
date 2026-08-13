import { describe, expect, it } from "vitest";
import { resolveActiveProjectId } from "./active-project";

describe("active project resolution", () => {
  const accessible = ["project-a", "project-b"];

  it("uses a valid URL selection before the stored selection", () => {
    expect(resolveActiveProjectId(accessible, "project-b", "project-a")).toBe("project-b");
  });

  it("never returns an inaccessible URL selection", () => {
    expect(resolveActiveProjectId(accessible, "foreign-project", "project-a")).toBe("project-a");
  });

  it("supports the explicit All projects selection", () => {
    expect(resolveActiveProjectId(accessible, "All", "project-a")).toBe("All");
  });

  it("falls back to the first accessible project", () => {
    expect(resolveActiveProjectId(accessible, undefined, "deleted-project")).toBe("project-a");
  });
});
