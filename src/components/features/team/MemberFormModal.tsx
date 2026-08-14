"use client";
import { useEffect, useState, useTransition } from "react";
import CustomSelect from "@/components/ui/CustomSelect/CustomSelect";
import { InlineError } from "@/components/ui/WorkspaceState/WorkspaceState";
import type { ActionResult } from "@/server/actions/action-result";
import type {
  ServerProjectMember,
  ServerProjectPermission,
  UserSearchResult,
} from "@/types/server-team";
import s from "@/app/team/page.module.css";
import { useDialogFocusTrap } from "@/components/ui/Dialog/useDialogFocusTrap";

export default function MemberFormModal({
  actorPermission,
  member,
  pending,
  error,
  onClose,
  onSearch,
  onInvite,
  onSave,
}: {
  projectId: string;
  actorPermission: ServerProjectPermission;
  member?: ServerProjectMember;
  pending: boolean;
  error?: string;
  onClose: () => void;
  onSearch: (query: string) => Promise<ActionResult<UserSearchResult[]>>;
  onInvite: (value: {
    email: string;
    role: string;
    permission: string;
  }) => Promise<ActionResult<{ invitationUrl?: string }>>;
  onSave: (value: { userId: string; role: string; permission: string }) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<UserSearchResult[]>([]);
  const [selected, setSelected] = useState<UserSearchResult | null>(null);
  const [role, setRole] = useState(member?.role ?? "");
  const [permission, setPermission] = useState<ServerProjectPermission>(
    member?.permission ?? "executor",
  );
  const [localError, setLocalError] = useState("");
  const [invitationUrl, setInvitationUrl] = useState("");
  const [searching, startSearch] = useTransition();
  const dialogRef = useDialogFocusTrap<HTMLElement>();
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
  const options =
    actorPermission === "owner"
      ? [
          { value: "executor", label: "Executor" },
          { value: "admin", label: "Admin" },
        ]
      : [{ value: "executor", label: "Executor" }];
  function search() {
    setLocalError("");
    startSearch(async () => {
      const result = await onSearch(query);
      if (!result.success) {
        setResults([]);
        setLocalError(result.error.message);
      } else setResults(result.data);
    });
  }
  function save() {
    if (!member && !selected) return setLocalError("Choose an existing user.");
    if (role.trim().length < 2)
      return setLocalError("Project role must contain at least 2 characters.");
    onSave({ userId: member?.id ?? selected!.id, role: role.trim(), permission });
  }
  function invite() {
    if (!/^\S+@\S+\.\S+$/.test(query))
      return setLocalError("Enter a valid email address to invite.");
    if (role.trim().length < 2)
      return setLocalError("Project role must contain at least 2 characters.");
    startSearch(async () => {
      const result = await onInvite({ email: query, role: role.trim(), permission });
      if (!result.success) return setLocalError(result.error.message);
      setInvitationUrl(
        result.data.invitationUrl ??
          "Invitation created. Email delivery must be configured in production.",
      );
      setLocalError("");
    });
  }
  return (
    <div
      className={s.memberModalBackdrop}
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        ref={dialogRef}
        className={s.memberModal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-modal-title"
      >
        <div className={s.memberFormTitle}>
          <div>
            <h2 id="member-modal-title">{member ? "Edit project member" : "Add project member"}</h2>
            <p>
              {member
                ? "Update this member’s project-specific role and access."
                : "Search an existing account or invite a person by email."}
            </p>
          </div>
          <button className={s.iconButton} type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        {!member ? (
          <div className={s.memberSearch}>
            <label className={s.field}>
              <span>Search by name or email *</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && search()}
                placeholder="Enter at least 2 characters"
              />
            </label>
            <button className={s.cancelButton} type="button" disabled={searching} onClick={search}>
              {searching ? "Searching…" : "Search"}
            </button>
          </div>
        ) : null}
        {!member && results.length ? (
          <div className={s.searchResults}>
            {results.map((user) => (
              <button
                className={selected?.id === user.id ? s.selectedSearchResult : ""}
                type="button"
                key={user.id}
                onClick={() => {
                  setSelected(user);
                  if (!role) setRole(user.jobTitle || "Team member");
                }}
              >
                <span className={s.searchAvatar}>{user.initials}</span>
                <span>
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </span>
                {selected?.id === user.id ? <b>✓</b> : null}
              </button>
            ))}
          </div>
        ) : null}
        {member || selected ? (
          <div className={s.selectedMemberSummary}>
            <strong>{member?.name ?? selected?.name}</strong>
            <small>{member?.email ?? selected?.email}</small>
          </div>
        ) : null}
        <div className={s.memberFormGrid}>
          <label className={s.field}>
            <span>Project role *</span>
            <input maxLength={60} value={role} onChange={(event) => setRole(event.target.value)} />
          </label>
          <label className={s.selectField}>
            <span>Access level *</span>
            <CustomSelect
              value={permission}
              options={options}
              onChange={(value) => setPermission(value as ServerProjectPermission)}
              ariaLabel="Access level"
            />
          </label>
        </div>
        <InlineError message={localError || error} />
        {invitationUrl ? (
          <p className={s.invitationResult}>
            Development invitation: <a href={invitationUrl}>{invitationUrl}</a>
          </p>
        ) : null}
        <div className={s.formActions}>
          <button className={s.cancelButton} type="button" onClick={onClose}>
            Cancel
          </button>
          {!member && !selected ? (
            <button className={s.cancelButton} type="button" disabled={searching} onClick={invite}>
              Invite email
            </button>
          ) : null}
          <button className={s.primaryButton} type="button" disabled={pending} onClick={save}>
            {pending ? "Saving…" : "Save"}
          </button>
        </div>
      </section>
    </div>
  );
}
