export type ServerProjectTone = "purple" | "orange" | "green" | "blue" | "rose" | "cyan";
export type ServerProjectPermission = "owner" | "admin" | "executor";

export interface ServerProjectMember {
  id: string;
  membershipId: string;
  initials: string;
  name: string;
  email: string;
  image: string | null;
  jobTitle: string;
  role: string;
  permission: ServerProjectPermission;
}

export interface ServerProject {
  id: string;
  name: string;
  description: string;
  tone: ServerProjectTone;
  startDate: string;
  endDate: string;
  status: "active" | "archived";
  permission: ServerProjectPermission;
  role: string;
  progress: number;
  completedTasks: number;
  totalTasks: number;
  members: ServerProjectMember[];
  memberCount?: number;
  updatedAt: string;
}

export interface ServerProjectDraft {
  name: string;
  description: string;
  tone: ServerProjectTone;
  startDate: string;
  endDate: string;
}
