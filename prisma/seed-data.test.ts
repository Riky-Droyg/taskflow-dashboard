import { describe, expect, it } from "vitest";

import { getSeedInvariantErrors, seedMemberships, seedProjects, seedTasks } from "./seed-data";

describe("database seed fixtures", () => {
  it("keeps ownership and assignee invariants", () => {
    expect(getSeedInvariantErrors()).toEqual([]);
  });

  it("uses stable unique identifiers", () => {
    expect(new Set(seedProjects.map(({ id }) => id)).size).toBe(seedProjects.length);
    expect(new Set(seedTasks.map(({ id }) => id)).size).toBe(seedTasks.length);
    expect(
      new Set(seedMemberships.map(([projectId, userId]) => `${projectId}:${userId}`)).size,
    ).toBe(seedMemberships.length);
  });
});
