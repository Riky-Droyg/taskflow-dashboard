"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import ProjectFormModal from "@/components/features/projects/ProjectFormModal/ProjectFormModal";
import ProjectDetailsModal from "@/components/features/projects/ProjectDetailsModal/ProjectDetailsModal";
import ConfirmModal from "@/components/ui/ConfirmModal/ConfirmModal";
import { getEffectiveTaskStatus } from "@/lib/tasks/task-utils";
import { formatProjectDuration } from "@/lib/projects/project-utils";
import { useTeam } from "@/components/providers/TeamProvider";
import { getProjectPermission, taskflowPermissions } from "@/lib/permissions/taskflow-permissions";
import type { ProjectDraft, ProjectRecord } from "@/types/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";
import { EmptyState, ErrorState } from "@/components/ui/WorkspaceState/WorkspaceState";

const toneClasses = {
  purple: s.purple,
  orange: s.orange,
  green: s.green,
  blue: s.blue,
  rose: s.rose,
  cyan: s.cyan,
};
type Filter = "All Projects" | "Active" | "Completed" | "Archived";
type ProjectAction = { type: "archive" | "delete"; project: ProjectRecord };

export default function ProjectsWorkspace() {
  const router = useRouter();
  const {
    activeProject,
    authError,
    accessibleProjects,
    projectMemberships,
    members,
    currentMember,
    tasks: taskRecords,
    createProject: createStoredProject,
    selectProject,
    updateProject: updateStoredProject,
    archiveProject,
    removeProject,
  } = useTeam();
  const canCreateProject = taskflowPermissions.canCreateProject(Boolean(currentMember));
  const [filter, setFilter] = useState<Filter>("All Projects");
  const [ascending, setAscending] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);
  const [viewingProject, setViewingProject] = useState<ProjectRecord | null>(null);
  const [pendingAction, setPendingAction] = useState<ProjectAction | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [operationError, setOperationError] = useState("");

  function permissionForProject(project: ProjectRecord) {
    return getProjectPermission(projectMemberships, project.id, currentMember?.id);
  }

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const projectsWithStats = useMemo(
    () =>
      accessibleProjects.map((project) => {
        const related = taskRecords.filter((task) => task.projectId === project.id);
        const completed = related.filter(
          (task) => getEffectiveTaskStatus(task, new Date(now)) === "Completed",
        ).length;
        return {
          ...project,
          progress: related.length ? Math.round((completed / related.length) * 100) : 0,
          tasks: `${completed} / ${related.length}`,
        };
      }),
    [accessibleProjects, now, taskRecords],
  );

  const visible = useMemo(
    () =>
      projectsWithStats
        .filter(
          (project) =>
            filter === "All Projects" ||
            (filter === "Archived"
              ? project.status === "archived"
              : filter === "Completed"
                ? project.progress === 100 && project.status === "active"
                : project.progress < 100 && project.status === "active"),
        )
        .sort((a, b) => (ascending ? a.name.localeCompare(b.name) : b.id - a.id)),
    [ascending, filter, projectsWithStats],
  );

  function createProject(draft: ProjectDraft) {
    const result = createStoredProject(draft);
    if (!result.ok) return setOperationError(result.message);
    setOperationError("");
    setIsCreating(false);
  }

  function updateProject(draft: ProjectDraft) {
    if (!editingProject) return;
    const result = updateStoredProject(editingProject.id, {
      ...draft,
      initials: editingProject.initials,
    });
    if (!result.ok) return setOperationError(result.message);
    setOperationError("");
    setEditingProject(null);
  }

  function editViewedProject() {
    if (!viewingProject) return;
    setEditingProject(viewingProject);
    setViewingProject(null);
  }

  function requestProjectAction(type: ProjectAction["type"], project: ProjectRecord) {
    setEditingProject(null);
    setPendingAction({ type, project });
  }

  function cancelProjectAction() {
    if (pendingAction) setEditingProject(pendingAction.project);
    setPendingAction(null);
  }

  function confirmProjectAction() {
    if (!pendingAction) return;
    let result;
    if (pendingAction.type === "archive") {
      result = archiveProject(pendingAction.project.id);
    } else {
      result = removeProject(pendingAction.project.id);
      if (!result.ok && result.code === "PROJECT_HAS_TASKS") {
        result = archiveProject(pendingAction.project.id);
      }
    }
    if (!result.ok) {
      setOperationError(result.message);
      setEditingProject(pendingAction.project);
    } else {
      setOperationError("");
    }
    setPendingAction(null);
  }

  return (
    <main className={ui.page}>
      <PageHeader
        title="Projects"
        description="Keep your initiatives organized and moving toward the finish line."
        actionLabel={canCreateProject ? "New Project" : undefined}
        onAction={canCreateProject ? () => setIsCreating(true) : undefined}
      />
      {authError ? <ErrorState message={authError} /> : null}

      <div className={s.controls}>
        <div className={s.tabs} role="tablist" aria-label="Project filters">
          {(["All Projects", "Active", "Completed", "Archived"] as Filter[]).map((item) => (
            <button
              className={filter === item ? s.activeTab : ""}
              type="button"
              role="tab"
              aria-selected={filter === item}
              onClick={() => setFilter(item)}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
        <button
          className={ui.emptyButton}
          type="button"
          onClick={() => setAscending((value) => !value)}
        >
          {ascending ? "Name ↑" : "Last updated ↓"}
        </button>
      </div>
      <section className={s.projectGrid} aria-label="Projects">
        {visible.map((project) => {
          const permission = permissionForProject(project);
          const canEditProject = taskflowPermissions.canManageProject(permission);
          return (
            <article
              className={`${ui.card} ${s.projectCard} ${project.id === activeProject.id ? s.selectedProject : ""}`}
              key={project.id}
              role="button"
              tabIndex={0}
              onClick={() => setViewingProject(project)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setViewingProject(project);
                }
              }}
            >
              <div className={s.projectHeader}>
                <div className={`${s.projectIcon} ${toneClasses[project.tone]}`}>
                  {project.name.charAt(0)}
                </div>
                <div className={s.projectActions}>
                  {project.status === "archived" ? (
                    <span className={s.selectedBadge}>Archived</span>
                  ) : project.id === activeProject.id ? (
                    <span className={s.selectedBadge}>Selected</span>
                  ) : (
                    <button
                      className={s.selectProjectButton}
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        selectProject(project.id);
                      }}
                    >
                      Select project
                    </button>
                  )}
                  {canEditProject ? (
                    <button
                      className={s.editIconButton}
                      type="button"
                      title="Edit project"
                      onClick={(event) => {
                        event.stopPropagation();
                        setEditingProject(project);
                      }}
                      aria-label={`Edit ${project.name}`}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="m4 20 4.3-1 10.8-10.8a2.1 2.1 0 0 0-3-3L5.3 16 4 20Zm10.7-13.5 3 3" />
                      </svg>
                    </button>
                  ) : null}
                </div>
              </div>
              <div className={s.projectTitleRow}>
                <h2>{project.name}</h2>
                <span className={`${s.roleBadge} ${s[`role${permission}`]}`}>
                  {permission === "owner" ? "Owner" : permission === "admin" ? "Admin" : "Executor"}
                </span>
              </div>
              <p className={s.description}>{project.description}</p>
              <div className={s.progressHeading}>
                <span>Progress</span>
                <strong>{project.progress}%</strong>
              </div>
              <div className={ui.progressTrack}>
                <div className={ui.progressBar} style={{ width: `${project.progress}%` }} />
              </div>
              <footer className={s.projectFooter}>
                <div className={ui.avatarStack}>
                  {projectMemberships
                    .filter((membership) => membership.projectId === project.id)
                    .map((membership) => membership.memberId)
                    .map((memberId, index) => (
                      <span
                        className={`${ui.avatar} ${index === 1 ? ui.avatarGreen : index === 2 ? ui.avatarOrange : ""}`}
                        key={memberId}
                      >
                        {members.find((member) => member.id === memberId)?.initials ?? "?"}
                      </span>
                    ))}
                </div>
                <div className={s.projectMeta}>
                  <span>{project.tasks} tasks</span>
                  <time>{formatProjectDuration(project)}</time>
                </div>
              </footer>
            </article>
          );
        })}
      </section>
      {!authError && visible.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Create a project or change the selected filter."
          actionLabel={canCreateProject ? "New Project" : undefined}
          onAction={canCreateProject ? () => setIsCreating(true) : undefined}
        />
      ) : null}
      {isCreating ? (
        <ProjectFormModal
          operationError={operationError}
          onClose={() => setIsCreating(false)}
          onSubmit={createProject}
        />
      ) : null}
      {editingProject ? (
        <ProjectFormModal
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onSubmit={updateProject}
          onArchive={() => requestProjectAction("archive", editingProject)}
          onDelete={() => requestProjectAction("delete", editingProject)}
          operationError={operationError}
        />
      ) : null}
      {viewingProject ? (
        <ProjectDetailsModal
          project={viewingProject}
          onClose={() => setViewingProject(null)}
          onEdit={editViewedProject}
          onViewTasks={() =>
            router.push(`/tasks?project=${encodeURIComponent(viewingProject.name)}`)
          }
          canEdit={taskflowPermissions.canManageProject(permissionForProject(viewingProject))}
        />
      ) : null}
      {pendingAction ? (
        <ConfirmModal
          title={pendingAction.type === "archive" ? "Archive project?" : "Delete project?"}
          description={
            pendingAction.type === "archive"
              ? `“${pendingAction.project.name}” will move to Archived. You can still find it using the Archived filter.`
              : taskRecords.some((task) => task.projectId === pendingAction.project.id)
                ? `“${pendingAction.project.name}” has linked tasks, so it cannot be permanently deleted. Confirm to archive it safely instead.`
                : `“${pendingAction.project.name}” and its empty team will be permanently removed.`
          }
          confirmLabel={
            pendingAction.type === "archive" ||
            taskRecords.some((task) => task.projectId === pendingAction.project.id)
              ? "Archive project"
              : "Delete project"
          }
          tone={pendingAction.type === "archive" ? "warning" : "danger"}
          onCancel={cancelProjectAction}
          onConfirm={confirmProjectAction}
        />
      ) : null}
    </main>
  );
}
