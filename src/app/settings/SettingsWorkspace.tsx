"use client";
/* eslint-disable @next/next/no-img-element -- local FileReader previews use data URLs */

import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import type { SettingsPreference, SettingsProfile, SettingsSection } from "@/types/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const storageKey = "taskflow.settings";
const timezoneOptions = [
  { value: "kyiv", label: "Kyiv (GMT+3)" },
  { value: "london", label: "London (GMT+1)" },
  { value: "new-york", label: "New York (GMT-4)" },
];
interface SecuritySettings {
  sessionAlerts: boolean;
}

interface StoredSettings {
  profile: SettingsProfile;
  preferences: SettingsPreference[];
  security: SecuritySettings;
  plan: "Free" | "Pro";
  avatar: string | null;
}

const defaultSecurity: SecuritySettings = { sessionAlerts: true };
const integrations = [
  {
    id: "calendar",
    name: "Google Calendar",
    description: "Synchronize task deadlines and events.",
  },
  { id: "slack", name: "Slack", description: "Receive workspace notifications in Slack." },
  { id: "github", name: "GitHub", description: "Link repositories and development tasks." },
];

export default function SettingsWorkspace({
  sections,
  initialPreferences,
  initialProfile,
}: {
  sections: SettingsSection[];
  initialPreferences: SettingsPreference[];
  initialProfile: SettingsProfile;
}) {
  const [active, setActive] = useState("Profile");
  const [profile, setProfile] = useState(initialProfile);
  const [savedProfile, setSavedProfile] = useState(initialProfile);
  const [preferences, setPreferences] = useState(initialPreferences);
  const [security, setSecurity] = useState(defaultSecurity);
  const [plan, setPlan] = useState<"Free" | "Pro">("Free");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = JSON.parse(
          localStorage.getItem(storageKey) ?? "null",
        ) as Partial<StoredSettings> | null;
        if (!stored) return;
        if (stored.profile) {
          setProfile(stored.profile);
          setSavedProfile(stored.profile);
        }
        if (stored.preferences) setPreferences(stored.preferences);
        if (stored.security) setSecurity(stored.security);
        if (stored.plan) setPlan(stored.plan);
        if (stored.avatar) setAvatar(stored.avatar);
      } catch {
        localStorage.removeItem(storageKey);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function persist(changes: Partial<StoredSettings>, successMessage: string) {
    const next: StoredSettings = {
      profile,
      preferences,
      security,
      plan,
      avatar,
      ...changes,
    };
    localStorage.setItem(storageKey, JSON.stringify(next));
    setMessage(successMessage);
  }

  function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (
      !profile.firstName.trim() ||
      !profile.lastName.trim() ||
      !/^\S+@\S+\.\S+$/.test(profile.email)
    ) {
      setMessage("Complete the required profile fields correctly.");
      return;
    }
    setSavedProfile(profile);
    persist({ profile }, "Profile saved locally.");
  }

  function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2_000_000) {
      setMessage("Image must be smaller than 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = String(reader.result);
      setAvatar(image);
      persist({ avatar: image }, "Profile photo updated.");
    };
    reader.readAsDataURL(file);
  }

  function renderProfile() {
    return (
      <section className={`${ui.card} ${s.settingsCard}`}>
        <div className={s.cardHeader}>
          <h2>Profile information</h2>
          <p>Update your personal details and profile photo.</p>
        </div>
        <div className={s.profileRow}>
          {avatar ? (
            <img className={s.profileAvatar} src={avatar} alt="Profile" />
          ) : (
            <div
              className={s.profileAvatar}
            >{`${profile.firstName[0] ?? ""}${profile.lastName[0] ?? ""}`}</div>
          )}
          <div>
            <h3>Profile photo</h3>
            <p>PNG or JPG, maximum size 2 MB.</p>
            <div className={s.avatarActions}>
              <label>
                Upload new
                <input type="file" accept="image/png,image/jpeg" hidden onChange={upload} />
              </label>
              <button
                type="button"
                onClick={() => {
                  setAvatar(null);
                  persist({ avatar: null }, "Profile photo removed.");
                }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
        <form onSubmit={saveProfile}>
          <div className={s.formGrid}>
            <label>
              First name *
              <input
                className={ui.textInput}
                maxLength={50}
                value={profile.firstName}
                onChange={(event) => setProfile({ ...profile, firstName: event.target.value })}
              />
            </label>
            <label>
              Last name *
              <input
                className={ui.textInput}
                maxLength={50}
                value={profile.lastName}
                onChange={(event) => setProfile({ ...profile, lastName: event.target.value })}
              />
            </label>
            <label className={s.fullWidth}>
              Email address
              <input
                className={`${ui.textInput} ${s.readonlyInput}`}
                type="email"
                value={profile.email}
                readOnly
                aria-readonly="true"
              />
              <small>The account email cannot be changed.</small>
            </label>
            <label>
              Role
              <input
                className={ui.textInput}
                maxLength={40}
                value={profile.role}
                onChange={(event) => setProfile({ ...profile, role: event.target.value })}
              />
            </label>
            <label>
              Timezone
              <CustomSelect
                value={profile.timezone}
                options={timezoneOptions}
                onChange={(value) => setProfile({ ...profile, timezone: value })}
                ariaLabel="Timezone"
              />
            </label>
          </div>
          <footer className={s.formFooter}>
            <button
              className={ui.emptyButton}
              type="button"
              onClick={() => {
                setProfile(savedProfile);
                setMessage("Unsaved profile changes discarded.");
              }}
            >
              Cancel
            </button>
            <button className={s.saveButton} type="submit">
              Save changes
            </button>
          </footer>
        </form>
      </section>
    );
  }

  function renderNotifications() {
    return (
      <section className={`${ui.card} ${s.settingsCard}`}>
        <div className={s.cardHeader}>
          <h2>Notification preferences</h2>
          <p>Choose which workspace updates you want to receive.</p>
        </div>
        <div className={s.preferenceList}>
          {preferences.map((item, index) => (
            <label className={s.preferenceItem} key={item.title}>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() =>
                  setPreferences((current) =>
                    current.map((preference, itemIndex) =>
                      itemIndex === index
                        ? { ...preference, checked: !preference.checked }
                        : preference,
                    ),
                  )
                }
              />
              <span className={s.switch} />
            </label>
          ))}
        </div>
        <footer className={s.formFooter}>
          <button
            className={s.saveButton}
            type="button"
            onClick={() => persist({ preferences }, "Notification preferences saved.")}
          >
            Save notifications
          </button>
        </footer>
      </section>
    );
  }

  function renderIntegrations() {
    return (
      <section className={`${ui.card} ${s.settingsCard}`}>
        <div className={s.cardHeader}>
          <h2>Integrations</h2>
          <p>External integrations will become available after backend connection.</p>
        </div>
        <div className={s.integrationList}>
          {integrations.map((integration) => {
            return (
              <article className={s.integrationItem} key={integration.id}>
                <span className={s.integrationIcon}>{integration.name.charAt(0)}</span>
                <div>
                  <h3>{integration.name}</h3>
                  <p>{integration.description}</p>
                </div>
                <button className={s.connectButton} type="button" disabled>
                  Unavailable
                </button>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  function renderSecurity() {
    const passwordValid =
      newPassword.length >= 8 && newPassword === confirmPassword && Boolean(currentPassword);
    return (
      <div className={s.settingsContent}>
        <section className={`${ui.card} ${s.settingsCard}`}>
          <div className={s.cardHeader}>
            <h2>Security</h2>
            <p>Control account protection and sign-in alerts.</p>
          </div>
          <div className={s.preferenceList}>
            <label className={s.preferenceItem}>
              <div>
                <h3>New session alerts</h3>
                <p>Notify me when a new device signs in.</p>
              </div>
              <input
                type="checkbox"
                checked={security.sessionAlerts}
                onChange={() =>
                  setSecurity({ ...security, sessionAlerts: !security.sessionAlerts })
                }
              />
              <span className={s.switch} />
            </label>
          </div>
          <footer className={s.formFooter}>
            <button
              className={s.saveButton}
              type="button"
              onClick={() => persist({ security }, "Security preferences saved.")}
            >
              Save security
            </button>
          </footer>
        </section>
        <section className={`${ui.card} ${s.settingsCard}`}>
          <div className={s.cardHeader}>
            <h2>Change password</h2>
            <p>Use at least eight characters for your new password.</p>
          </div>
          <div className={s.formGrid}>
            <label className={s.fullWidth}>
              Current password
              <input
                className={ui.textInput}
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
              />
            </label>
            <label>
              New password
              <input
                className={ui.textInput}
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
              />
            </label>
            <label>
              Confirm password
              <input
                className={ui.textInput}
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </label>
          </div>
          <footer className={s.formFooter}>
            <button
              className={s.saveButton}
              type="button"
              disabled={!passwordValid}
              onClick={() => {
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setMessage("Password change is validated and ready for backend connection.");
              }}
            >
              Update password
            </button>
          </footer>
        </section>
      </div>
    );
  }

  function renderBilling() {
    return (
      <section className={`${ui.card} ${s.settingsCard}`}>
        <div className={s.cardHeader}>
          <h2>Billing plan</h2>
          <p>Manage the locally selected workspace plan.</p>
        </div>
        <div className={s.planCard}>
          <div>
            <span>Current plan</span>
            <h3>{plan}</h3>
            <p>
              {plan === "Free"
                ? "Core task and project management features."
                : "Unlimited teams, integrations and advanced workspace controls."}
            </p>
          </div>
          <button
            className={plan === "Free" ? s.saveButton : s.disconnectButton}
            type="button"
            onClick={() => {
              const next = plan === "Free" ? "Pro" : "Free";
              setPlan(next);
              persist({ plan: next }, `Plan changed to ${next} locally.`);
            }}
          >
            {plan === "Free" ? "Switch to Pro" : "Downgrade to Free"}
          </button>
        </div>
      </section>
    );
  }

  const content =
    active === "Profile"
      ? renderProfile()
      : active === "Notifications"
        ? renderNotifications()
        : active === "Integrations"
          ? renderIntegrations()
          : active === "Security"
            ? renderSecurity()
            : renderBilling();

  return (
    <main className={ui.page}>
      <PageHeader
        title="Settings"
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
