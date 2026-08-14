"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import ProjectDetailsModal from "@/components/features/projects/ProjectDetailsModal/ProjectDetailsModal";
import ProjectFormModal from "@/components/features/projects/ProjectFormModal/ProjectFormModal";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import ConfirmModal from "@/components/ui/ConfirmModal/ConfirmModal";
import { EmptyState, InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import {
  archiveProjectAction,
  createProjectAction,
  deleteProjectAction,
  restoreProjectAction,
  updateProjectAction,
} from "@/server/actions/project-actions";
import type { ActionResult } from "@/server/actions/action-result";
import type { ServerProject, ServerProjectDraft } from "@/types/server-project";
import { setActiveProjectAction } from "@/server/actions/active-project-actions";
import { loadMoreProjectsAction } from "@/server/actions/pagination-actions";

import ui from "../workspace.module.css";
import s from "./page.module.css";

const toneClasses = {
  purple: s.purple,
  orange: s.orange,
  green: s.green,
  blue: s.blue,
  rose: s.rose,
  cyan: s.cyan,
};
type Filter = "All Projects" | "Active" | "Completed" | "Archived";
type ProjectAction = { type: "archive" | "restore" | "delete"; project: ServerProject };

export default function ProjectsWorkspace({
  initialProjects,
  initialActiveProjectId,
  initialNextCursor,
}: {
  initialProjects: ServerProject[];
  initialActiveProjectId: string;
  initialNextCursor: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [filter, setFilter] = useState<Filter>("All Projects");
  const [ascending, setAscending] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [editingProject, setEditingProject] = useState<ServerProject | null>(null);
  const [viewingProject, setViewingProject] = useState<ServerProject | null>(null);
  const [pendingAction, setPendingAction] = useState<ProjectAction | null>(null);
  const [operationError, setOperationError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [projects, setProjects] = useState(initialProjects);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>(
    initialActiveProjectId || projects.find((item) => item.status === "active")?.id,
  );

  const visible = useMemo(
    () =>
      projects
        .filter((project) => {
          if (filter === "All Projects") return true;
          if (filter === "Archived") return project.status === "archived";
          if (filter === "Completed")
            return project.status === "active" && project.progress === 100;
          return project.status === "active" && project.progress < 100;
        })
        .sort((a, b) =>
          ascending ? a.name.localeCompare(b.name) : b.updatedAt.localeCompare(a.updatedAt),
        ),
    [ascending, filter, projects],
  );

  function loadMore() {
    if (!nextCursor) return;
    setOperationError("");
    startTransition(async () => {
      const result = await loadMoreProjectsAction(nextCursor);
      if (!result.success) return setOperationError(result.error.message);
      setProjects((current) => {
        const known = new Set(current.map(({ id }) => id));
        return [...current, ...result.data.items.filter(({ id }) => !known.has(id))];
      });
      setNextCursor(result.data.nextCursor);
    });
  }

  function selectProject(id: string) {
    setActiveProjectId(id);
    startTransition(async () => {
      const result = await setActiveProjectAction(id);
      if (!result.success) setOperationError(result.error.message);
      else router.refresh();
    });
  }

  function handleResult<T>(result: ActionResult<T>, onSuccess: () => void) {
    if (!result.success) {
      setOperationError(result.error.message);
      setFieldErrors(result.error.fieldErrors ?? {});
      return;
    }
    setOperationError("");
    setFieldErrors({});
    onSuccess();
    router.refresh();
  }

  function createProject(draft: ServerProjectDraft) {
    startTransition(async () => {
      const result = await createProjectAction(draft);
      handleResult(result, () => {
        setIsCreating(false);
        if (result.success) selectProject(result.data.id);
      });
    });
  }

  function updateProject(draft: ServerProjectDraft) {
    if (!editingProject) return;
    startTransition(async () => {
      const result = await updateProjectAction(editingProject.id, draft, editingProject.updatedAt);
      handleResult(result, () => setEditingProject(null));
    });
  }

  function confirmProjectAction() {
    if (!pendingAction) return;
    startTransition(async () => {
      const action =
        pendingAction.type === "archive"
          ? archiveProjectAction
          : pendingAction.type === "restore"
            ? restoreProjectAction
            : deleteProjectAction;
      const result = await action(pendingAction.project.id);
      handleResult(result, () => {
        if (pendingAction.project.id === activeProjectId) {
          setActiveProjectId(undefined);
        }
        setPendingAction(null);
      });
    });
  }

  function openCreate() {
    setOperationError("");
    setFieldErrors({});
    setIsCreating(true);
  }

  return (
    <main className={ui.page}>
      <PageHeader
        title="Projects"
        showTitle={false}
        description="Keep your initiatives organized and moving toward the finish line."
        actionLabel="New Project"
        onAction={openCreate}
      />
      <InlineError
        message={operationError && !isCreating && !editingProject ? operationError : undefined}
      />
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

      <section className={s.projectGrid} aria-label="Projects" aria-busy={isPending}>
        {visible.map((project) => (
          <article
            className={`${ui.card} ${s.projectCard} ${project.id === activeProjectId ? s.selectedProject : ""}`}
            key={project.id}
            role="button"
            tabIndex={0}
            onClick={() => setViewingProject(project)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") setViewingProject(project);
            }}
          >
            <div className={s.projectHeader}>
              <div className={`${s.projectIcon} ${toneClasses[project.tone]}`}>
                {project.name.charAt(0)}
              </div>
              <div className={s.projectActions}>
                {project.status === "archived" ? (
                  <button
                    className={s.selectProjectButton}
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setPendingAction({ type: "restore", project });
                    }}
                    disabled={project.permission !== "owner"}
                  >
                    Restore
                  </button>
                ) : project.id === activeProjectId ? (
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
                {project.permission === "owner" ? (
                  <button
                    className={s.editIconButton}
                    type="button"
                    title="Edit project"
                    onClick={(event) => {
                      event.stopPropagation();
                      setOperationError("");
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
              <span className={`${s.roleBadge} ${s[`role${project.permission}`]}`}>
                {project.permission === "owner"
                  ? "Owner"
                  : project.permission === "admin"
                    ? "Admin"
                    : "Executor"}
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
                {project.members.map((member, index) => (
                  <span
                    className={`${ui.avatar} ${index === 1 ? ui.avatarGreen : index === 2 ? ui.avatarOrange : ""}`}
                    key={member.id}
                    title={member.name}
                  >
                    {member.initials}
                  </span>
                ))}
              </div>
              <div className={s.projectMeta}>
                <span>
                  {project.completedTasks} / {project.totalTasks} tasks
                </span>
                <time>
                  {project.startDate && project.endDate
                    ? `${project.startDate} — ${project.endDate}`
                    : "No dates"}
                </time>
              </div>
            </footer>
          </article>
        ))}
      </section>

      {nextCursor ? (
        <div className={s.paginationRow}>
          <button className={ui.emptyButton} type="button" onClick={loadMore} disabled={isPending}>
            {isPending ? "Loading…" : "Load more projects"}
          </button>
        </div>
      ) : null}

      {visible.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Create a project or change the selected filter."
          actionLabel="New Project"
          onAction={openCreate}
        />
      ) : null}
      {isCreating ? (
        <ProjectFormModal
          pending={isPending}
          fieldErrors={fieldErrors}
          operationError={operationError}
          onClose={() => setIsCreating(false)}
          onSubmit={createProject}
        />
      ) : null}
      {editingProject ? (
        <ProjectFormModal
          project={editingProject}
          pending={isPending}
          fieldErrors={fieldErrors}
          operationError={operationError}
          onClose={() => setEditingProject(null)}
          onSubmit={updateProject}
          onArchive={() => {
            setEditingProject(null);
            setPendingAction({ type: "archive", project: editingProject });
          }}
          onDelete={() => {
            setEditingProject(null);
            setPendingAction({ type: "delete", project: editingProject });
          }}
        />
      ) : null}
      {viewingProject ? (
        <ProjectDetailsModal
          project={viewingProject}
          onClose={() => setViewingProject(null)}
          onEdit={() => {
            setEditingProject(viewingProject);
            setViewingProject(null);
          }}
          onViewTasks={() =>
            startTransition(async () => {
              await setActiveProjectAction(viewingProject.id);
              router.push(`/tasks?project=${encodeURIComponent(viewingProject.id)}`);
            })
          }
          onViewTeam={() =>
            startTransition(async () => {
              await setActiveProjectAction(viewingProject.id);
              router.push(`/team?project=${encodeURIComponent(viewingProject.id)}`);
            })
          }
          canEdit={viewingProject.permission === "owner"}
        />
      ) : null}
      {pendingAction ? (
        <ConfirmModal
          title={`${pendingAction.type === "archive" ? "Archive" : pendingAction.type === "restore" ? "Restore" : "Delete"} project?`}
          description={
            pendingAction.type === "delete"
              ? `“${pendingAction.project.name}” can be deleted only when it has no tasks.`
              : `Confirm this change for “${pendingAction.project.name}”.`
          }
          confirmLabel={
            pendingAction.type === "archive"
              ? "Archive project"
              : pendingAction.type === "restore"
                ? "Restore project"
                : "Delete project"
          }
          tone={pendingAction.type === "delete" ? "danger" : "warning"}
          onCancel={() => setPendingAction(null)}
          onConfirm={confirmProjectAction}
        />
      ) : null}
    </main>
  );
}
