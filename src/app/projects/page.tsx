import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import { getProjectsPageData } from "@/lib/data/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const projectToneClassNames = {
  purple: s.purple,
  orange: s.orange,
  green: s.green,
  blue: s.blue,
  rose: s.rose,
  cyan: s.cyan,
};

export default async function ProjectsPage() {
  const { projects } = await getProjectsPageData();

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
              <div className={`${s.projectIcon} ${projectToneClassNames[project.tone]}`}>{project.name.charAt(0)}</div>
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
