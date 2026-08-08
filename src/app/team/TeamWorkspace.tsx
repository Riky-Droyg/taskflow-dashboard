"use client";

import { type FormEvent, useEffect, useState } from "react";
import PageHeader from "@/components/layout/Workspace/PageHeader/PageHeader";
import MetricsGrid from "@/components/layout/Workspace/MetricsGrid/MetricsGrid";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import ConfirmModal from "@/components/ui/ConfirmModal/ConfirmModal";
import { useTeam } from "@/components/providers/TeamProvider";
import type { MemberPermission, TeamMember, TeamRecord, WorkspaceMetric } from "@/types/taskflow";
import ui from "../workspace.module.css";
import s from "./page.module.css";

const avatars = {
  primary: "",
  green: ui.avatarGreen,
  orange: ui.avatarOrange,
  rose: ui.avatarRose,
};
const roleOptions = [
  { value: "all", label: "All roles" },
  { value: "design", label: "Design" },
  { value: "development", label: "Development" },
  { value: "management", label: "Management" },
];
const tones: TeamRecord["tone"][] = ["purple", "blue", "green", "orange"];
const memberStorageKey = "taskflow.members";
const permissionOptions = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "executor", label: "Executor" },
];
const permissionLabels: Record<MemberPermission, string> = {
  owner: "Owner",
  admin: "Admin",
  executor: "Executor",
};
const permissionDescriptions: Record<MemberPermission, string> = {
  owner: "Full access: manages everything, assigns roles and can transfer ownership.",
  admin: "Can add members and tasks, edit tasks and assign executors.",
  executor: "Can view assigned work and update the tasks assigned to them.",
};

type TeamScreen =
  { mode: "list" } | { mode: "create" } | { mode: "members" } | { mode: "details"; teamId: number };

export default function TeamWorkspace({
  initialMembers,
  metrics,
}: {
  initialMembers: TeamMember[];
  metrics: WorkspaceMetric[];
}) {
  const { teams, activeTeam, selectTeam, createTeam, updateTeam } = useTeam();
  const [members, setMembers] = useState(initialMembers);
  const [screen, setScreen] = useState<TeamScreen>({ mode: "list" });
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [memberEmails, setMemberEmails] = useState<string[]>([]);
  const [tone, setTone] = useState<TeamRecord["tone"]>("purple");
  const [errors, setErrors] = useState<{ name?: boolean; description?: boolean }>({});
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [editingMemberEmail, setEditingMemberEmail] = useState<string | null>(null);
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("");
  const [memberPermission, setMemberPermission] = useState<MemberPermission>("executor");
  const [memberErrors, setMemberErrors] = useState<{
    name?: boolean;
    email?: boolean;
    role?: boolean;
  }>({});
  const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = JSON.parse(window.localStorage.getItem(memberStorageKey) ?? "null") as
          TeamMember[] | null;
        if (Array.isArray(stored))
          setMembers(
            stored.map((member) => ({ ...member, permission: member.permission ?? "executor" })),
          );
      } catch {
        window.localStorage.removeItem(memberStorageKey);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showMemberForm) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") resetMemberForm();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [showMemberForm]);

  const viewedTeam =
    screen.mode === "details" ? teams.find((team) => team.id === screen.teamId) : undefined;
  const teamMembers = viewedTeam
    ? members.filter((member) => viewedTeam.memberEmails.includes(member.email))
    : [];
  const normalizedQuery = query.trim().toLowerCase();
  const visibleMembers = teamMembers
    .filter(
      (member) =>
        member.name.toLowerCase().includes(normalizedQuery) ||
        member.email.toLowerCase().includes(normalizedQuery),
    )
    .filter(
      (member) =>
        role === "all" ||
        (role === "design"
          ? /design/i.test(member.role)
          : role === "development"
            ? /developer/i.test(member.role)
            : /manager/i.test(member.role)),
    );
  const teamMetrics = metrics.map((metric, index) => {
    if (index === 0) return { ...metric, value: String(teamMembers.length) };
    if (index === 1)
      return {
        ...metric,
        value: String(teamMembers.filter((member) => member.status === "Online").length),
      };
    if (index === 2)
      return {
        ...metric,
        value: String(teamMembers.reduce((sum, member) => sum + member.tasks, 0)),
      };
    const average = teamMembers.length
      ? Math.round(
          teamMembers.reduce((sum, member) => sum + member.workload, 0) / teamMembers.length,
        )
      : 0;
    return { ...metric, value: `${average}%` };
  });

  function resetCreateForm() {
    setName("");
    setDescription("");
    setMemberEmails([]);
    setTone("purple");
    setErrors({});
  }

  function submitTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = { name: !name.trim(), description: !description.trim() };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.description) return;

    const team = createTeam({
      name: name.trim(),
      description: description.trim(),
      memberEmails,
      tone,
    });
    selectTeam(team.id);
    resetCreateForm();
    setScreen({ mode: "details", teamId: team.id });
  }

  function toggleMember(email: string) {
    setMemberEmails((current) =>
      current.includes(email) ? current.filter((item) => item !== email) : [...current, email],
    );
  }

  function persistMembers(nextMembers: TeamMember[]) {
    setMembers(nextMembers);
    window.localStorage.setItem(memberStorageKey, JSON.stringify(nextMembers));
  }

  function resetMemberForm() {
    setShowMemberForm(false);
    setEditingMemberEmail(null);
    setMemberName("");
    setMemberEmail("");
    setMemberRole("");
    setMemberPermission("executor");
    setMemberErrors({});
  }

  function startEditingMember(member: TeamMember) {
    setEditingMemberEmail(member.email);
    setMemberName(member.name);
    setMemberEmail(member.email);
    setMemberRole(member.role);
    setMemberPermission(member.permission);
    setMemberErrors({});
    setShowMemberForm(true);
  }

  function saveMember() {
    const normalizedEmail = memberEmail.trim().toLowerCase();
    const nextErrors = {
      name: !memberName.trim(),
      email:
        !/^\S+@\S+\.\S+$/.test(normalizedEmail) ||
        members.some(
          (member) => member.email === normalizedEmail && member.email !== editingMemberEmail,
        ),
      role: !memberRole.trim(),
    };
    setMemberErrors(nextErrors);
    if (nextErrors.name || nextErrors.email || nextErrors.role) return;

    const existing = editingMemberEmail
      ? members.find((member) => member.email === editingMemberEmail)
      : undefined;
    const nextMember: TeamMember = {
      initials: memberName
        .trim()
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      name: memberName.trim(),
      email: normalizedEmail,
      role: memberRole.trim(),
      tasks: existing?.tasks ?? 0,
      workload: existing?.workload ?? 0,
      status: existing?.status ?? "Offline",
      permission: memberPermission,
      avatarTone: existing?.avatarTone ?? avatarsForNewMember(members.length),
    };

    if (editingMemberEmail) {
      persistMembers(
        members.map((member) => {
          if (member.email === editingMemberEmail) return nextMember;
          if (memberPermission === "owner" && member.permission === "owner") {
            return { ...member, permission: "admin" };
          }
          return member;
        }),
      );
      if (editingMemberEmail !== normalizedEmail) {
        teams.forEach((team) => {
          if (team.memberEmails.includes(editingMemberEmail))
            updateTeam(team.id, {
              memberEmails: team.memberEmails.map((email) =>
                email === editingMemberEmail ? normalizedEmail : email,
              ),
            });
        });
        setMemberEmails((current) =>
          current.map((email) => (email === editingMemberEmail ? normalizedEmail : email)),
        );
      }
    } else {
      persistMembers([
        ...members.map((member) =>
          memberPermission === "owner" && member.permission === "owner"
            ? { ...member, permission: "admin" as const }
            : member,
        ),
        nextMember,
      ]);
      if (screen.mode === "create") setMemberEmails((current) => [...current, normalizedEmail]);
      if (screen.mode === "details" && viewedTeam)
        updateTeam(viewedTeam.id, { memberEmails: [...viewedTeam.memberEmails, normalizedEmail] });
    }
    resetMemberForm();
  }

  function deleteMember(member: TeamMember) {
    persistMembers(members.filter((item) => item.email !== member.email));
    setMemberEmails((current) => current.filter((email) => email !== member.email));
    teams.forEach((team) => {
      if (team.memberEmails.includes(member.email))
        updateTeam(team.id, {
          memberEmails: team.memberEmails.filter((email) => email !== member.email),
        });
    });
    setMemberToDelete(null);
  }

  function memberForm(showAccessLevel: boolean) {
    return (
      <div
        className={s.memberModalBackdrop}
        role="presentation"
        onMouseDown={(event) => event.target === event.currentTarget && resetMemberForm()}
      >
        <section
          className={s.memberModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-modal-title"
        >
          <div className={s.memberFormTitle}>
            <div>
              <h2 id="member-modal-title">
                {editingMemberEmail ? "Edit member" : "Add new member"}
              </h2>
              <p>The member will be available when creating and managing teams.</p>
            </div>
            <button
              className={s.iconButton}
              type="button"
              onClick={resetMemberForm}
              aria-label="Close member form"
            >
              ×
            </button>
          </div>
          <div className={s.memberFormGrid}>
            <label className={s.field}>
              <span>
                Name * <em>{memberName.length}/50</em>
              </span>
              <input
                className={memberErrors.name ? s.invalid : ""}
                maxLength={50}
                value={memberName}
                onChange={(event) => {
                  setMemberName(event.target.value);
                  setMemberErrors((current) => ({ ...current, name: false }));
                }}
                placeholder="Olena Bondar"
              />
              {memberErrors.name ? <small>Enter a name</small> : null}
            </label>
            <label className={s.field}>
              <span>Email *</span>
              <input
                className={memberErrors.email ? s.invalid : ""}
                type="email"
                maxLength={120}
                value={memberEmail}
                onChange={(event) => {
                  setMemberEmail(event.target.value);
                  setMemberErrors((current) => ({ ...current, email: false }));
                }}
                placeholder="olena@mail.com"
              />
              {memberErrors.email ? <small>Enter a unique valid email</small> : null}
            </label>
            <label className={s.field}>
              <span>
                Role * <em>{memberRole.length}/40</em>
              </span>
              <input
                className={memberErrors.role ? s.invalid : ""}
                maxLength={40}
                value={memberRole}
                onChange={(event) => {
                  setMemberRole(event.target.value);
                  setMemberErrors((current) => ({ ...current, role: false }));
                }}
                placeholder="Frontend Developer"
              />
              {memberErrors.role ? <small>Enter a role</small> : null}
            </label>
            {showAccessLevel ? (
              <label className={s.selectField}>
                <span>Access level *</span>
                <CustomSelect
                  value={memberPermission}
                  options={permissionOptions}
                  onChange={(value) => setMemberPermission(value as MemberPermission)}
                  ariaLabel="Member access level"
                />
              </label>
            ) : null}
          </div>
          {showAccessLevel ? (
            <div
              className={`${s.permissionHint} ${s[`permission${permissionLabels[memberPermission]}`]}`}
            >
              <strong>{permissionLabels[memberPermission]}</strong>
              <p>{permissionDescriptions[memberPermission]}</p>
            </div>
          ) : null}
          <div className={s.formActions}>
            <button className={s.cancelButton} type="button" onClick={resetMemberForm}>
              Cancel
            </button>
            <button className={s.primaryButton} type="button" onClick={saveMember}>
              {editingMemberEmail ? "Save changes" : "Add member"}
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (screen.mode === "create") {
    return (
      <main className={ui.page}>
        <button
          className={s.backButton}
          type="button"
          onClick={() => {
            resetCreateForm();
            setScreen({ mode: "list" });
          }}
        >
          ← All teams
        </button>
        <PageHeader
          title="Create team"
          description="Create a workspace and choose who should have access to it."
        />
        <form className={`${ui.card} ${s.teamFormCard}`} onSubmit={submitTeam} noValidate>
          <div className={s.formGrid}>
            <label className={s.field}>
              <span>
                Team name * <em>{name.length}/60</em>
              </span>
              <input
                className={errors.name ? s.invalid : ""}
                maxLength={60}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setErrors((current) => ({ ...current, name: false }));
                }}
                placeholder="Product Design"
              />
              {errors.name ? <small>Enter a team name</small> : null}
            </label>
            <label className={`${s.field} ${s.fullField}`}>
              <span>
                Description * <em>{description.length}/240</em>
              </span>
              <textarea
                className={errors.description ? s.invalid : ""}
                maxLength={240}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  setErrors((current) => ({ ...current, description: false }));
                }}
                placeholder="What does this team work on?"
                rows={3}
              />
              {errors.description ? <small>Enter a short description</small> : null}
            </label>
            <fieldset className={`${s.fieldset} ${s.fullField}`}>
              <legend className={s.legendRow}>
                <span>Members</span>
                <button
                  className={s.inlineAddButton}
                  type="button"
                  onClick={() => {
                    resetMemberForm();
                    setShowMemberForm(true);
                  }}
                >
                  + Add new member
                </button>
              </legend>
              {showMemberForm ? memberForm(false) : null}
              <div className={s.memberPicker}>
                {members.map((member) => {
                  const selected = memberEmails.includes(member.email);
                  return (
                    <button
                      className={`${s.memberOption} ${selected ? s.selectedMember : ""}`}
                      type="button"
                      onClick={() => toggleMember(member.email)}
                      key={member.email}
                    >
                      <span className={`${ui.avatar} ${avatars[member.avatarTone]}`}>
                        {member.initials}
                      </span>
                      <span>
                        <strong>{member.name}</strong>
                        <small>{member.email}</small>
                      </span>
                      <b aria-hidden="true">{selected ? "✓" : "+"}</b>
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <fieldset className={`${s.fieldset} ${s.fullField}`}>
              <legend>Team color</legend>
              <div className={s.palette}>
                {tones.map((item) => (
                  <button
                    className={`${s.colorButton} ${s[item]} ${tone === item ? s.selectedColor : ""}`}
                    type="button"
                    aria-label={`Select ${item} color`}
                    aria-pressed={tone === item}
                    onClick={() => setTone(item)}
                    key={item}
                  />
                ))}
              </div>
            </fieldset>
          </div>
          <div className={s.formActions}>
            <button
              className={s.cancelButton}
              type="button"
              onClick={() => {
                resetCreateForm();
                setScreen({ mode: "list" });
              }}
            >
              Cancel
            </button>
            <button className={s.primaryButton} type="submit">
              Create Team
            </button>
          </div>
        </form>
      </main>
    );
  }

  if (screen.mode === "members") {
    const allVisibleMembers = members.filter(
      (member) =>
        member.name.toLowerCase().includes(normalizedQuery) ||
        member.email.toLowerCase().includes(normalizedQuery) ||
        member.role.toLowerCase().includes(normalizedQuery),
    );
    return (
      <main className={ui.page}>
        {memberToDelete ? (
          <ConfirmModal
            title="Delete member?"
            description={`“${memberToDelete.name}” will be removed from all teams. This action cannot be undone.`}
            confirmLabel="Delete member"
            onCancel={() => setMemberToDelete(null)}
            onConfirm={() => deleteMember(memberToDelete)}
          />
        ) : null}
        <button
          className={s.backButton}
          type="button"
          onClick={() => {
            resetMemberForm();
            setQuery("");
            setScreen({ mode: "list" });
          }}
        >
          ← All teams
        </button>
        <div className={s.membersPageHeader}>
          <PageHeader
            title="Members"
            description="Manage everyone who can be assigned to teams and tasks."
          />
          <button
            className={s.primaryButton}
            type="button"
            onClick={() => {
              resetMemberForm();
              setShowMemberForm(true);
            }}
          >
            + Add Member
          </button>
        </div>
        {showMemberForm ? memberForm(true) : null}
        <section className={`${ui.card} ${s.allMembersPanel}`}>
          <div className={ui.toolbar}>
            <label className={ui.searchControl}>
              <span className={s.visuallyHidden}>Search all members</span>
              <input
                className={ui.searchInput}
                placeholder="Search members..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <span className={s.memberTotal}>{members.length} members</span>
          </div>
          <div className={s.allMembersGrid}>
            {allVisibleMembers.map((member) => {
              const memberTeams = teams.filter((team) => team.memberEmails.includes(member.email));
              return (
                <article className={s.memberManagementCard} key={member.email}>
                  <div className={s.memberIdentity}>
                    <span className={`${ui.avatar} ${avatars[member.avatarTone]}`}>
                      {member.initials}
                    </span>
                    <div>
                      <h2>{member.name}</h2>
                      <p>{member.email}</p>
                    </div>
                  </div>
                  <div className={s.memberRoleAccess}>
                    <p className={s.managementRole}>{member.role}</p>
                    <span
                      className={`${s.permissionBadge} ${s[`permission${permissionLabels[member.permission]}`]}`}
                    >
                      {permissionLabels[member.permission]}
                    </span>
                  </div>
                  <div className={s.memberTeams}>
                    {memberTeams.length ? (
                      memberTeams.map((team) => <span key={team.id}>{team.name}</span>)
                    ) : (
                      <small>Not added to a team</small>
                    )}
                  </div>
                  <div className={s.managementActions}>
                    <button type="button" onClick={() => startEditingMember(member)}>
                      Edit
                    </button>
                    <button
                      className={s.deleteButton}
                      type="button"
                      disabled={member.permission === "owner"}
                      title={
                        member.permission === "owner"
                          ? "Transfer ownership before deleting this member"
                          : "Delete member"
                      }
                      onClick={() => setMemberToDelete(member)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {allVisibleMembers.length === 0 ? (
            <p className={s.emptyState}>No members found.</p>
          ) : null}
        </section>
      </main>
    );
  }

  if (screen.mode === "details" && viewedTeam) {
    const isActive = viewedTeam.id === activeTeam.id;
    return (
      <main className={ui.page}>
        {showMemberForm ? memberForm(false) : null}
        <div className={s.detailNav}>
          <button
            className={s.backButton}
            type="button"
            onClick={() => {
              setQuery("");
              setRole("all");
              setScreen({ mode: "list" });
            }}
          >
            ← All teams
          </button>
          {isActive ? (
            <span className={s.activeIndicator}>✓ Active team</span>
          ) : (
            <button
              className={s.primaryButton}
              type="button"
              onClick={() => selectTeam(viewedTeam.id)}
            >
              Use this team
            </button>
          )}
        </div>
        <PageHeader
          title={viewedTeam.name}
          description={viewedTeam.description}
          actionLabel="Add Member"
          onAction={() => {
            resetMemberForm();
            setShowMemberForm(true);
          }}
        />
        <MetricsGrid metrics={teamMetrics} label={`${viewedTeam.name} statistics`} />
        <section className={`${ui.card} ${s.teamPanel}`}>
          <div className={ui.toolbar}>
            <label className={ui.searchControl}>
              <span className={s.visuallyHidden}>Search team members</span>
              <input
                className={ui.searchInput}
                placeholder="Search team members..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <div className={ui.filterGroup}>
              <CustomSelect
                value={role}
                options={roleOptions}
                onChange={setRole}
                ariaLabel="Filter by role"
              />
              <button
                className={ui.emptyButton}
                type="button"
                onClick={() => setScreen({ mode: "members" })}
              >
                Manage members
              </button>
            </div>
          </div>
          <div className={s.memberHeader}>
            <span>Member</span>
            <span>Role</span>
            <span>Access</span>
            <span>Tasks</span>
            <span>Workload</span>
            <span>Status</span>
          </div>
          <div className={s.memberList}>
            {visibleMembers.map((member) => (
              <article className={s.memberRow} key={member.email}>
                <div className={s.memberIdentity}>
                  <span className={`${ui.avatar} ${avatars[member.avatarTone]}`}>
                    {member.initials}
                  </span>
                  <div>
                    <h2>{member.name}</h2>
                    <p>{member.email}</p>
                  </div>
                </div>
                <p className={s.role}>{member.role}</p>
                <span
                  className={`${s.permissionBadge} ${s[`permission${permissionLabels[member.permission]}`]}`}
                >
                  {permissionLabels[member.permission]}
                </span>
                <strong className={s.taskCount}>{member.tasks}</strong>
                <div className={s.workload}>
                  <div className={ui.progressTrack}>
                    <div className={ui.progressBar} style={{ width: `${member.workload}%` }} />
                  </div>
                  <span>{member.workload}%</span>
                </div>
                <div className={s.onlineState}>
                  <span
                    className={
                      member.status === "Online"
                        ? s.online
                        : member.status === "Away"
                          ? s.away
                          : s.offline
                    }
                  />
                  {member.status}
                </div>
              </article>
            ))}
          </div>
          {visibleMembers.length === 0 ? (
            <p className={s.emptyState}>No team members match the selected filters.</p>
          ) : null}
        </section>
      </main>
    );
  }

  return (
    <main className={ui.page}>
      <div className={s.teamsHeader}>
        <PageHeader
          title="Teams"
          description="Open a team to manage it, or select which team's data should be used across the workspace."
        />
        <div className={s.teamHeaderActions}>
          <button
            className={s.membersButton}
            type="button"
            onClick={() => setScreen({ mode: "members" })}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m13 10v-2a4 4 0 0 0-3-3.87m-2-11.9a4 4 0 0 1 0 7.75" />
            </svg>
            Members
          </button>
          <button
            className={s.primaryButton}
            type="button"
            onClick={() => setScreen({ mode: "create" })}
          >
            + New Team
          </button>
        </div>
      </div>
      <section className={s.teamGrid} aria-label="Workspace teams">
        {teams.map((team) => {
          const isActive = team.id === activeTeam.id;
          return (
            <article
              className={`${ui.card} ${s.teamCard} ${isActive ? s.activeTeam : ""}`}
              tabIndex={0}
              role="button"
              onClick={() => setScreen({ mode: "details", teamId: team.id })}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setScreen({ mode: "details", teamId: team.id });
                }
              }}
              key={team.id}
            >
              <span className={`${s.teamIcon} ${s[team.tone]}`}>{team.name.charAt(0)}</span>
              <span className={s.teamCopy}>
                <strong>{team.name}</strong>
                <small>{team.description}</small>
                <em>{team.memberEmails.length} members</em>
              </span>
              <span className={s.cardActions}>
                {isActive ? (
                  <b className={s.activeBadge}>Active</b>
                ) : (
                  <button
                    className={s.selectButton}
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      selectTeam(team.id);
                    }}
                  >
                    Select team
                  </button>
                )}
                <small>Open →</small>
              </span>
            </article>
          );
        })}
      </section>
    </main>
  );
}

function avatarsForNewMember(index: number): TeamMember["avatarTone"] {
  const tones: TeamMember["avatarTone"][] = ["primary", "green", "orange", "rose"];
  return tones[index % tones.length];
}
