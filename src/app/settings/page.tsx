import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import { getSettingsPageData } from "@/lib/data/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

export default async function SettingsPage() {
  const { sections, preferences, profile } = await getSettingsPageData();

  return (
    <main className={ui.page}>
      <PageHeader
        title="Settings"
        description="Manage your profile, workspace preferences and notifications."
      />

      <div className={s.settingsLayout}>
        <nav className={`${ui.card} ${s.settingsNav}`} aria-label="Settings sections">
          {sections.map((section) => (
            <button className={section.active ? s.activeNavItem : ""} type="button" key={section.label}>
              <span>{section.icon}</span>{section.label}
            </button>
          ))}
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
              <label>First name<input className={ui.textInput} defaultValue={profile.firstName} /></label>
              <label>Last name<input className={ui.textInput} defaultValue={profile.lastName} /></label>
              <label className={s.fullWidth}>Email address<input className={ui.textInput} type="email" defaultValue={profile.email} /></label>
              <label>Role<input className={ui.textInput} defaultValue={profile.role} /></label>
              <label>Timezone<select className={ui.selectControl} defaultValue={profile.timezone}><option value="kyiv">Kyiv (GMT+3)</option><option value="london">London (GMT+1)</option></select></label>
              <label className={s.fullWidth}>Bio<textarea className={`${ui.textArea} ${s.bio}`} defaultValue={profile.bio} /></label>
            </form>

            <footer className={s.formFooter}><button className={ui.emptyButton} type="button">Cancel</button><button className={s.saveButton} type="button">Save changes</button></footer>
          </section>

          <section className={`${ui.card} ${s.settingsCard}`}>
            <div className={s.cardHeader}><div><h2>Notification preferences</h2><p>Choose which updates you want to receive.</p></div></div>
            <div className={s.preferenceList}>
              {preferences.map((item) => (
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
