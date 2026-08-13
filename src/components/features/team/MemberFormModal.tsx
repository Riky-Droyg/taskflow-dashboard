"use client";

import { useEffect, useState } from "react";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import { InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import type { MemberPermission, ProjectMembership, TeamMember } from "@/types/taskflow";
import {
  permissionDescriptions,
  permissionLabels,
  permissionOptions,
} from "./team-workspace-config";
import s from "@/app/team/page.module.css";

export default function MemberFormModal({
  members,
  membership,
  member,
  projectMode,
  error,
  onClose,
  onSave,
}: {
  members: TeamMember[];
  membership?: ProjectMembership;
  member?: TeamMember;
  projectMode: boolean;
  error?: string;
  onClose: () => void;
  onSave: (value: {
    memberId?: number;
    name: string;
    email: string;
    jobTitle: string;
    role: string;
    permission: MemberPermission;
  }) => void;
}) {
  const [selectedId, setSelectedId] = useState(member ? String(member.id) : "new");
  const [name, setName] = useState(member?.name ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [jobTitle, setJobTitle] = useState(member?.jobTitle ?? "");
  const [role, setRole] = useState(membership?.role ?? member?.jobTitle ?? "");
  const [permission, setPermission] = useState<MemberPermission>(
    membership?.permission ?? "executor",
  );
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", close);
    };
  }, [onClose]);
  function choose(value: string) {
    setSelectedId(value);
    const selected = members.find((item) => item.id === Number(value));
    if (selected) {
      setName(selected.name);
      setEmail(selected.email);
      setJobTitle(selected.jobTitle);
      setRole(selected.jobTitle);
    } else {
      setName("");
      setEmail("");
      setJobTitle("");
      setRole("");
    }
  }
  function save() {
    setSubmitted(true);
    if (
      !name.trim() ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      !jobTitle.trim() ||
      (projectMode && !role.trim())
    )
      return;
    onSave({
      memberId: selectedId === "new" ? undefined : Number(selectedId),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      jobTitle: jobTitle.trim(),
      role: role.trim(),
      permission,
    });
  }
  const locked = selectedId !== "new" || Boolean(member);
  return (
    <div
      className={s.memberModalBackdrop}
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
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
              {member ? "Edit member" : projectMode ? "Add project member" : "Add member"}
            </h2>
            <p>
              {projectMode
                ? "Choose a member and configure access for this project."
                : "Members can later be added to projects."}
            </p>
          </div>
          <button className={s.iconButton} type="button" onClick={onClose}>
            ×
          </button>
        </div>
        <div className={s.memberFormGrid}>
          {projectMode && !member ? (
            <label className={`${s.selectField} ${s.fullField}`}>
              <span>Member</span>
              <CustomSelect
                value={selectedId}
                options={[
                  { value: "new", label: "+ Create new member" },
                  ...members.map((item) => ({
                    value: String(item.id),
                    label: `${item.name} — ${item.email}`,
                  })),
                ]}
                onChange={choose}
                ariaLabel="Choose member"
              />
            </label>
          ) : null}
          <label className={s.field}>
            <span>Name *</span>
            <input
              disabled={locked}
              maxLength={50}
              className={submitted && !name.trim() ? s.invalid : ""}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className={s.field}>
            <span>Email *</span>
            <input
              disabled={locked}
              maxLength={120}
              type="email"
              className={submitted && !/^\S+@\S+\.\S+$/.test(email) ? s.invalid : ""}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className={s.field}>
            <span>Job title *</span>
            <input
              maxLength={40}
              className={submitted && !jobTitle.trim() ? s.invalid : ""}
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </label>
          {projectMode ? (
            <>
              <label className={s.field}>
                <span>Project role *</span>
                <input
                  maxLength={40}
                  className={submitted && !role.trim() ? s.invalid : ""}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
              </label>
              <label className={s.selectField}>
                <span>Access level *</span>
                <CustomSelect
                  value={permission}
                  options={permissionOptions}
                  onChange={(value) => setPermission(value as MemberPermission)}
                  ariaLabel="Access level"
                />
              </label>
            </>
          ) : null}
        </div>
        {projectMode ? (
          <div className={`${s.permissionHint} ${s[`permission${permissionLabels[permission]}`]}`}>
            <strong>{permissionLabels[permission]}</strong>
            <p>{permissionDescriptions[permission]}</p>
          </div>
        ) : null}
        <InlineError message={error} />
        <div className={s.formActions}>
          <button className={s.cancelButton} type="button" onClick={onClose}>
            Cancel
          </button>
          <button className={s.primaryButton} type="button" onClick={save}>
            Save
          </button>
        </div>
      </section>
    </div>
  );
}
