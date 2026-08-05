import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const projects = [
  { id: 1, name: "TaskFlow Dashboard", description: "Productivity dashboard and task management experience.", progress: 72, tasks: "18 / 24", due: "May 24", initials: ["OB", "AK", "MS"], tone: s.purple },
  { id: 2, name: "Marketing Website", description: "New landing pages and campaign content for product launch.", progress: 48, tasks: "9 / 18", due: "Jun 02", initials: ["IL", "ND"], tone: s.orange },
  { id: 3, name: "Mobile Application", description: "Native mobile experience for managing tasks on the go.", progress: 86, tasks: "31 / 36", due: "May 18", initials: ["MS", "AK", "OB"], tone: s.green },
  { id: 4, name: "Design System", description: "Shared components, tokens and interaction guidelines.", progress: 64, tasks: "14 / 22", due: "Jun 12", initials: ["IL", "OB"], tone: s.blue },
  { id: 5, name: "Analytics Platform", description: "Reporting tools and team performance insights.", progress: 28, tasks: "6 / 21", due: "Jul 01", initials: ["ND", "MS"], tone: s.rose },
  { id: 6, name: "Customer Portal", description: "Self-service workspace for customers and partners.", progress: 12, tasks: "3 / 25", due: "Jul 16", initials: ["AK", "IL"], tone: s.cyan },
];

export default function ProjectsPage() {
  return (
    <main className={ui.page}>
      <PageHeader
        title="Projects"
        description="Keep your initiatives organized and moving toward the finish line."
        actionLabel="New Project"
      />

      <div className={s.controls}>
        <div className={s.tabs} role="tablist" aria-label="Project filters">
          <button className={s.activeTab} type="button" role="tab" aria-selected="true">All Projects</button>
          <button type="button" role="tab" aria-selected="false">Active</button>
          <button type="button" role="tab" aria-selected="false">Completed</button>
          <button type="button" role="tab" aria-selected="false">Archived</button>
        </div>
        <button className={ui.emptyButton} type="button">Last updated ↓</button>
      </div>

      <section className={s.projectGrid} aria-label="Projects">
        {projects.map((project) => (
          <article className={`${ui.card} ${s.projectCard}`} key={project.id}>
            <div className={s.projectHeader}>
              <div className={`${s.projectIcon} ${project.tone}`}>{project.name.charAt(0)}</div>
              <button className={s.moreButton} type="button" aria-label={`More options for ${project.name}`}>•••</button>
            </div>

            <h2>{project.name}</h2>
            <p className={s.description}>{project.description}</p>

            <div className={s.progressHeading}>
              <span>Progress</span>
              <strong>{project.progress}%</strong>
            </div>
            <div className={ui.progressTrack}>
              <div className={ui.progressBar} style={{ width: `${project.progress}%` }} />
            </div>

            <footer className={s.projectFooter}>
              <div className={ui.avatarStack} aria-label={`${project.initials.length} project members`}>
                {project.initials.map((initials, index) => (
                  <span className={`${ui.avatar} ${index === 1 ? ui.avatarGreen : index === 2 ? ui.avatarOrange : ""}`} key={initials}>{initials}</span>
                ))}
              </div>
              <div className={s.projectMeta}>
                <span>{project.tasks} tasks</span>
                <time>{project.due}</time>
              </div>
            </footer>
          </article>
        ))}
      </section>
    </main>
  );
}
