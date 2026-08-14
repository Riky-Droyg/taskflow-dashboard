export class OptimisticConflictError extends Error {
  readonly code = "CONFLICT";

  constructor(resource: "task" | "project") {
    super(
      `This ${resource} was changed by another user. Refresh the page and review the latest version.`,
    );
    this.name = "OptimisticConflictError";
  }
}

export function parseExpectedUpdatedAt(value: string, resource: "task" | "project") {
  const parsed = new Date(value);
  if (!value || Number.isNaN(parsed.getTime())) throw new OptimisticConflictError(resource);
  return parsed;
}
