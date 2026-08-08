"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import ProjectFormModal from "@/components/features/projects/ProjectFormModal/ProjectFormModal";
import ProjectDetailsModal from "@/components/features/projects/ProjectDetailsModal/ProjectDetailsModal";
import ConfirmModal from "@/components/ui/ConfirmModal/ConfirmModal";
import { localTaskRepository } from "@/lib/tasks/task-repository";
import { getEffectiveTaskStatus } from "@/lib/tasks/task-utils";
import { formatProjectDuration } from "@/lib/projects/project-utils";
import { useTeam } from "@/components/providers/TeamProvider";
import type { ProjectDraft, ProjectRecord, TaskRecord } from "@/types/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const toneClasses = { purple: s.purple, orange: s.orange, green: s.green, blue: s.blue, rose: s.rose, cyan: s.cyan };
type Filter = "All Projects" | "Active" | "Completed" | "Archived";
type ProjectAction = { type: "archive" | "delete"; project: ProjectRecord };

interface ProjectsWorkspaceProps {
  initialProjects: ProjectRecord[];
  initialTasks: TaskRecord[];
  memberOptions: string[];
}

export default function ProjectsWorkspace({ initialProjects, initialTasks, memberOptions }: ProjectsWorkspaceProps) {
  const router = useRouter();
  const { activeTeam } = useTeam();
  const [projects, setProjects] = useState(initialProjects);
  const [taskRecords, setTaskRecords] = useState(initialTasks);
  const [archived, setArchived] = useState<number[]>([]);
  const [filter, setFilter] = useState<Filter>("All Projects");
  const [ascending, setAscending] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);
  const [viewingProject, setViewingProject] = useState<ProjectRecord | null>(null);
  const [pendingAction, setPendingAction] = useState<ProjectAction | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => { localTaskRepository.list(initialTasks).then(setTaskRecords); }, [initialTasks]);
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(timer); }, []);

  const projectsWithStats = useMemo(() => projects.map((project) => {
    const related = taskRecords.filter((task) => task.project === project.name);
    const completed = related.filter((task) => getEffectiveTaskStatus(task, new Date(now)) === "Completed").length;
    return { ...project, progress: related.length ? Math.round((completed / related.length) * 100) : 0, tasks: `${completed} / ${related.length}` };
  }), [now, projects, taskRecords]);

  const visible = useMemo(() => projectsWithStats.filter((project) => project.teamId === activeTeam.id)
    .filter((project) => filter === "All Projects" || (filter === "Archived" ? archived.includes(project.id) : filter === "Completed" ? project.progress === 100 && !archived.includes(project.id) : project.progress < 100 && !archived.includes(project.id)))
    .sort((a, b) => ascending ? a.name.localeCompare(b.name) : b.id - a.id), [activeTeam.id, archived, ascending, filter, projectsWithStats]);

  function createProject(draft: ProjectDraft) {
    const id = projects.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    setProjects([...projects, { ...draft, id, teamId: activeTeam.id }]);
    setIsCreating(false);
  }

  function updateProject(draft: ProjectDraft) {
    if (!editingProject) return;
    setProjects(projects.map((project) => project.id === editingProject.id ? { ...draft, id: project.id, teamId: project.teamId } : project));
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
    if (pendingAction.type === "archive") {
      setArchived([...new Set([...archived, pendingAction.project.id])]);
    } else {
      setProjects(projects.filter((project) => project.id !== pendingAction.project.id));
    }
    setPendingAction(null);
  }

  return (
    <main className={ui.page}>
      <PageHeader title="Projects" description="Keep your initiatives organized and moving toward the finish line." actionLabel="New Project" onAction={() => setIsCreating(true)} />

      <div className={s.controls}><div className={s.tabs} role="tablist" aria-label="Project filters">{(["All Projects", "Active", "Completed", "Archived"] as Filter[]).map((item) => <button className={filter === item ? s.activeTab : ""} type="button" role="tab" aria-selected={filter === item} onClick={() => setFilter(item)} key={item}>{item}</button>)}</div><button className={ui.emptyButton} type="button" onClick={() => setAscending((value) => !value)}>{ascending ? "Name ↑" : "Last updated ↓"}</button></div>
      <section className={s.projectGrid} aria-label="Projects">
        {visible.map((project) => <article className={`${ui.card} ${s.projectCard}`} key={project.id} role="button" tabIndex={0} onClick={() => setViewingProject(project)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setViewingProject(project); } }}><div className={s.projectHeader}><div className={`${s.projectIcon} ${toneClasses[project.tone]}`}>{project.name.charAt(0)}</div><button className={s.editIconButton} type="button" title="Edit project" onClick={(event) => { event.stopPropagation(); setEditingProject(project); }} aria-label={`Edit ${project.name}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4.3-1 10.8-10.8a2.1 2.1 0 0 0-3-3L5.3 16 4 20Zm10.7-13.5 3 3" /></svg></button></div><h2>{project.name}</h2><p className={s.description}>{project.description}</p><div className={s.progressHeading}><span>Progress</span><strong>{project.progress}%</strong></div><div className={ui.progressTrack}><div className={ui.progressBar} style={{ width: `${project.progress}%` }} /></div><footer className={s.projectFooter}><div className={ui.avatarStack}>{project.initials.map((initials, index) => <span className={`${ui.avatar} ${index === 1 ? ui.avatarGreen : index === 2 ? ui.avatarOrange : ""}`} key={`${initials}-${index}`}>{initials}</span>)}</div><div className={s.projectMeta}><span>{project.tasks} tasks</span><time>{formatProjectDuration(project)}</time></div></footer></article>)}
      </section>
      {isCreating ? <ProjectFormModal memberOptions={memberOptions} onClose={() => setIsCreating(false)} onSubmit={createProject} /> : null}
      {editingProject ? <ProjectFormModal project={editingProject} memberOptions={memberOptions} onClose={() => setEditingProject(null)} onSubmit={updateProject} onArchive={() => requestProjectAction("archive", editingProject)} onDelete={() => requestProjectAction("delete", editingProject)} /> : null}
      {viewingProject ? <ProjectDetailsModal project={viewingProject} onClose={() => setViewingProject(null)} onEdit={editViewedProject} onViewTasks={() => router.push(`/tasks?project=${encodeURIComponent(viewingProject.name)}`)} /> : null}
      {pendingAction ? <ConfirmModal title={pendingAction.type === "archive" ? "Archive project?" : "Delete project?"} description={pendingAction.type === "archive" ? `“${pendingAction.project.name}” will move to Archived. You can still find it using the Archived filter.` : `“${pendingAction.project.name}” will be permanently removed. This action cannot be undone.`} confirmLabel={pendingAction.type === "archive" ? "Archive project" : "Delete project"} tone={pendingAction.type === "archive" ? "warning" : "danger"} onCancel={cancelProjectAction} onConfirm={confirmProjectAction} /> : null}
    </main>
  );
}
