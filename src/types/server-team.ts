import type { ServerProject, ServerProjectMember, ServerProjectPermission } from "./server-project";

export type ServerTeam = ServerProject;

export interface SharedMember {
  id: string;
  name: string;
  email: string;
  image: string | null;
  jobTitle: string;
  initials: string;
  sharedProjects: Array<{ id: string; name: string }>;
}

export interface UserSearchResult {
  id: string;
  name: string;
  email: string;
  image: string | null;
  jobTitle: string;
  initials: string;
}

export interface MembershipDraft {
  userId: string;
  role: string;
  permission: ServerProjectPermission;
}

export type { ServerProjectMember };
export type { ServerProjectPermission };
