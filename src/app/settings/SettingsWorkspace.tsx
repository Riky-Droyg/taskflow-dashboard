"use client";
/* eslint-disable @next/next/no-img-element -- profile uses a user-provided external URL */
import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import { updateProfileAction, updateSettingsAction } from "@/server/actions/settings-actions";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const sections = [
  { label: "Profile", icon: "◉" },
  { label: "Notifications", icon: "✉" },
  { label: "Integrations", icon: "⌁" },
  { label: "Security", icon: "⌾" },
  { label: "Billing", icon: "◇" },
];
const timezoneOptions = [
  { value: "Europe/Kyiv", label: "Kyiv" },
  { value: "Europe/London", label: "London" },
  { value: "America/New_York", label: "New York" },
];
const integrations = [
  {
    id: "calendar",
    name: "Google Calendar",
    description: "Synchronize task deadlines and events.",
  },
  { id: "slack", name: "Slack", description: "Receive workspace notifications in Slack." },
  { id: "github", name: "GitHub", description: "Link repositories and development tasks." },
];
type Preferences = {
  timezone: string;
  taskAssignmentEmails: boolean;
  dueDateReminderEmails: boolean;
  projectUpdateEmails: boolean;
  weeklySummaryEmails: boolean;
};

export default function SettingsWorkspace({
  initialProfile,
  initialPreferences,
  plan,
}: {
  initialProfile: { name: string; email: string; jobTitle: string; image: string };
  initialPreferences: Preferences;
  plan: string;
}) {
  const router = useRouter();
  const [active, setActive] = useState("Profile");
  const [profile, setProfile] = useState(initialProfile);
  const [savedProfile, setSavedProfile] = useState(initialProfile);
  const [preferences, setPreferences] = useState(initialPreferences);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  function run(
    operation: () => Promise<{ success: boolean; error?: { message: string } }>,
    success: string,
    done?: () => void,
  ) {
    setMessage("");
    startTransition(async () => {
      const result = await operation();
      if (!result.success) return setMessage(result.error?.message ?? "Could not save changes.");
      done?.();
      setMessage(success);
      router.refresh();
    });
  }
  function saveProfile(event: FormEvent) {
    event.preventDefault();
    run(
      () =>
        updateProfileAction({
          name: profile.name,
          jobTitle: profile.jobTitle,
          image: profile.image,
        }),
      "Profile saved.",
      () => setSavedProfile(profile),
    );
  }
  const notificationItems = [
    {
      key: "taskAssignmentEmails" as const,
      title: "Task assignments",
      description: "Email me when a task is assigned to me.",
    },
    {
      key: "dueDateReminderEmails" as const,
      title: "Due date reminders",
      description: "Email me before task deadlines.",
    },
    {
      key: "projectUpdateEmails" as const,
      title: "Project updates",
      description: "Email me about important project changes.",
    },
    {
      key: "weeklySummaryEmails" as const,
      title: "Weekly summary",
      description: "Send a weekly activity summary.",
    },
  ];
  const profileView = (
    <section className={`${ui.card} ${s.settingsCard}`}>
      <div className={s.cardHeader}>
        <h2>Profile information</h2>
        <p>Update your public profile. Your account email cannot be changed.</p>
      </div>
      <div className={s.profileRow}>
        {profile.image ? (
          <img className={s.profileAvatar} src={profile.image} alt="Profile" />
        ) : (
          <div className={s.profileAvatar}>
            {profile.name
              .split(/\s+/)
              .map((part) => part[0])
              .slice(0, 2)
              .join("")}
          </div>
        )}
        <div>
          <h3>Profile image</h3>
          <p>Use a public HTTPS image URL. File uploads are not enabled.</p>
        </div>
      </div>
      <form onSubmit={saveProfile}>
        <div className={s.formGrid}>
          <label className={s.fullWidth}>
            Full name *
            <input
              className={ui.textInput}
              maxLength={100}
              value={profile.name}
              onChange={(event) => setProfile({ ...profile, name: event.target.value })}
            />
          </label>
          <label className={s.fullWidth}>
            Email address
            <input
              className={`${ui.textInput} ${s.readonlyInput}`}
              value={profile.email}
              readOnly
              aria-readonly="true"
            />
          </label>
          <label>
            Role
            <input
              className={ui.textInput}
              maxLength={80}
              value={profile.jobTitle}
              onChange={(event) => setProfile({ ...profile, jobTitle: event.target.value })}
            />
          </label>
          <label>
            Image URL
            <input
              className={ui.textInput}
              type="url"
              value={profile.image}
              onChange={(event) => setProfile({ ...profile, image: event.target.value })}
            />
          </label>
          <label>
            Timezone
            <CustomSelect
              value={preferences.timezone}
              options={timezoneOptions}
              onChange={(timezone) => setPreferences({ ...preferences, timezone })}
              ariaLabel="Timezone"
            />
          </label>
        </div>
        <footer className={s.formFooter}>
          <button className={ui.emptyButton} type="button" onClick={() => setProfile(savedProfile)}>
            Cancel
          </button>
          <button className={s.saveButton} disabled={pending} type="submit">
            Save changes
          </button>
        </footer>
      </form>
    </section>
  );
  const notifications = (
    <section className={`${ui.card} ${s.settingsCard}`}>
      <div className={s.cardHeader}>
        <h2>Notification preferences</h2>
        <p>Choose which email updates you want to receive.</p>
      </div>
      <div className={s.preferenceList}>
        {notificationItems.map((item) => (
          <label className={s.preferenceItem} key={item.key}>
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            <input
              type="checkbox"
              checked={preferences[item.key]}
              onChange={() =>
                setPreferences({ ...preferences, [item.key]: !preferences[item.key] })
              }
            />
            <span className={s.switch} />
          </label>
        ))}
      </div>
      <footer className={s.formFooter}>
        <button
          className={s.saveButton}
          disabled={pending}
          type="button"
          onClick={() =>
            run(() => updateSettingsAction(preferences), "Notification preferences saved.")
          }
        >
          Save notifications
        </button>
      </footer>
    </section>
  );
  const integrationsView = (
    <section className={`${ui.card} ${s.settingsCard}`}>
      <div className={s.cardHeader}>
        <h2>Integrations</h2>
        <p>External integrations are not enabled in this MVP.</p>
      </div>
      <div className={s.integrationList}>
        {integrations.map((item) => (
          <article className={s.integrationItem} key={item.id}>
            <span className={s.integrationIcon}>{item.name[0]}</span>
            <div>
              <h3>{item.name}</h3>
              <p>{item.description}</p>
            </div>
            <button className={s.connectButton} disabled>
              Unavailable
            </button>
          </article>
        ))}
      </div>
    </section>
  );
  const security = (
    <section className={`${ui.card} ${s.settingsCard}`}>
      <div className={s.cardHeader}>
        <h2>Security</h2>
        <p>Your sessions and password are managed securely by Better Auth.</p>
      </div>
      <div className={s.planCard}>
        <div>
          <span>Database sessions</span>
          <h3>Enabled</h3>
          <p>Use Sign out in the sidebar to end the current session.</p>
        </div>
      </div>
    </section>
  );
  const billing = (
    <section className={`${ui.card} ${s.settingsCard}`}>
      <div className={s.cardHeader}>
        <h2>Billing plan</h2>
        <p>Checkout and billing management are outside this MVP.</p>
      </div>
      <div className={s.planCard}>
        <div>
          <span>Current plan</span>
          <h3>{plan}</h3>
          <p>Billing records are server-backed; payments are not enabled.</p>
        </div>
        <button disabled>Unavailable</button>
      </div>
    </section>
  );
  const content =
    active === "Profile"
      ? profileView
      : active === "Notifications"
        ? notifications
        : active === "Integrations"
          ? integrationsView
          : active === "Security"
            ? security
            : billing;
  return (
    <main className={ui.page} aria-busy={pending}>
      <PageHeader
        title="Settings"
        showTitle={false}
        description="Manage your profile, notifications, integrations and security."
      />
      {message ? (
        <div className={s.statusMessage} role="status">
          {message}
          <button type="button" onClick={() => setMessage("")} aria-label="Dismiss message">
            ×
          </button>
        </div>
      ) : null}
      <div className={s.settingsLayout}>
        <nav className={`${ui.card} ${s.settingsNav}`} aria-label="Settings sections">
          {sections.map((section) => (
            <button
              className={active === section.label ? s.activeNavItem : ""}
              type="button"
              onClick={() => {
                setActive(section.label);
                setMessage("");
              }}
              key={section.label}
            >
              <span>{section.icon}</span>
              {section.label}
            </button>
          ))}
        </nav>
        <div className={s.settingsContent}>{content}</div>
      </div>
    </main>
  );
}
