import { cookies } from "next/headers";

export const ACTIVE_PROJECT_COOKIE = "taskflow.active-project";
export const ALL_PROJECTS = "All";

export function resolveActiveProjectId(
  accessibleProjectIds: readonly string[],
  requestedProjectId?: string,
  storedProjectId?: string,
) {
  if (requestedProjectId === ALL_PROJECTS) return ALL_PROJECTS;
  if (requestedProjectId && accessibleProjectIds.includes(requestedProjectId)) {
    return requestedProjectId;
  }
  if (storedProjectId === ALL_PROJECTS) return ALL_PROJECTS;
  if (storedProjectId && accessibleProjectIds.includes(storedProjectId)) return storedProjectId;
  return accessibleProjectIds[0] ?? ALL_PROJECTS;
}

export async function getStoredActiveProjectId() {
  return (await cookies()).get(ACTIVE_PROJECT_COOKIE)?.value;
}

export async function resolveServerActiveProjectId(
  accessibleProjectIds: readonly string[],
  requestedProjectId?: string,
) {
  return resolveActiveProjectId(
    accessibleProjectIds,
    requestedProjectId,
    await getStoredActiveProjectId(),
  );
}
