import type {
  ProjectDraft,
  ProjectRecord,
  TaskDraft,
  TaskRecord,
  TeamMember,
} from "@/types/taskflow";
import type { OperationResult } from "@/lib/taskflow/operations";

// Backend-facing contracts. The current local provider implements equivalent actions;
// HTTP/server-action implementations can replace it without changing feature components.
export interface ProjectRepository {
  listForMember(memberId: number): Promise<ProjectRecord[]>;
  create(draft: ProjectDraft): Promise<OperationResult<ProjectRecord>>;
  update(id: number, draft: ProjectDraft): Promise<OperationResult<ProjectRecord>>;
  archive(id: number): Promise<OperationResult<ProjectRecord>>;
  remove(id: number): Promise<OperationResult<ProjectRecord>>;
}

export interface TaskRepository {
  listForProject(projectId: number): Promise<TaskRecord[]>;
  create(draft: TaskDraft): Promise<OperationResult<TaskRecord>>;
  update(id: number, draft: TaskDraft): Promise<OperationResult<TaskRecord>>;
  remove(id: number): Promise<OperationResult<TaskRecord>>;
}

export interface MemberRepository {
  list(): Promise<TeamMember[]>;
  create(member: Omit<TeamMember, "id">): Promise<OperationResult<TeamMember>>;
  remove(id: number): Promise<OperationResult<TeamMember>>;
}

export interface SettingsRepository<TSettings> {
  getForUser(userId: number): Promise<TSettings>;
  saveForUser(userId: number, settings: TSettings): Promise<TSettings>;
}
