import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const preferenceItems = [
  { title: "Task assignments", description: "Notify me when a task is assigned to me", checked: true },
  { title: "Due date reminders", description: "Send a reminder one day before a task is due", checked: true },
  { title: "Project updates", description: "Notify me when project progress changes", checked: false },
  { title: "Weekly summary", description: "Receive a productivity summary every Monday", checked: true },
];

export default function SettingsPage() {
  return (
    <main className={ui.page}>
      <PageHeader
        title="Settings"
        description="Manage your profile, workspace preferences and notifications."
      />

      <div className={s.settingsLayout}>
        <nav className={`${ui.card} ${s.settingsNav}`} aria-label="Settings sections">
          <button className={s.activeNavItem} type="button"><span>◉</span>Profile</button>
          <button type="button"><span>◇</span>Workspace</button>
          <button type="button"><span>♢</span>Notifications</button>
          <button type="button"><span>⌘</span>Integrations</button>
          <button type="button"><span>⌁</span>Security</button>
          <button type="button"><span>◌</span>Billing</button>
        </nav>

        <div className={s.settingsContent}>
          <section className={`${ui.card} ${s.settingsCard}`}>
            <div className={s.cardHeader}>
              <div><h2>Profile information</h2><p>Update your personal details and profile photo.</p></div>
            </div>

            <div className={s.profileRow}>
              <div className={s.profileAvatar}>OB</div>
              <div>
                <h3>Profile photo</h3>
                <p>PNG or JPG, maximum size 2 MB.</p>
                <div className={s.avatarActions}><button type="button">Upload new</button><button type="button">Remove</button></div>
              </div>
            </div>

            <form className={s.formGrid}>
              <label>First name<input className={ui.textInput} defaultValue="Oleksandr" /></label>
              <label>Last name<input className={ui.textInput} defaultValue="Blokha" /></label>
              <label className={s.fullWidth}>Email address<input className={ui.textInput} type="email" defaultValue="oleksandr@mail.com" /></label>
              <label>Role<input className={ui.textInput} defaultValue="Product Designer" /></label>
              <label>Timezone<select className={ui.selectControl} defaultValue="kyiv"><option value="kyiv">Kyiv (GMT+3)</option><option value="london">London (GMT+1)</option></select></label>
              <label className={s.fullWidth}>Bio<textarea className={`${ui.textArea} ${s.bio}`} defaultValue="Product designer focused on useful, accessible digital experiences." /></label>
            </form>

            <footer className={s.formFooter}><button className={ui.emptyButton} type="button">Cancel</button><button className={s.saveButton} type="button">Save changes</button></footer>
          </section>

          <section className={`${ui.card} ${s.settingsCard}`}>
            <div className={s.cardHeader}><div><h2>Notification preferences</h2><p>Choose which updates you want to receive.</p></div></div>
            <div className={s.preferenceList}>
              {preferenceItems.map((item) => (
                <label className={s.preferenceItem} key={item.title}>
                  <div><h3>{item.title}</h3><p>{item.description}</p></div>
                  <input type="checkbox" defaultChecked={item.checked} />
                  <span className={s.switch} aria-hidden="true" />
                </label>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
