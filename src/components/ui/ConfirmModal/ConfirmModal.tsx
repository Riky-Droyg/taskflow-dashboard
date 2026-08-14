"use client";

import { useEffect, useId } from "react";
import s from "./ConfirmModal.module.css";
import { useDialogFocusTrap } from "@/components/ui/Dialog/useDialogFocusTrap";

interface ConfirmModalProps {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "danger" | "warning";
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmModal({
  title,
  description,
  confirmLabel,
  tone = "danger",
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useDialogFocusTrap<HTMLElement>();

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [onCancel]);

  return (
    <div
      className={s.backdrop}
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onCancel()}
    >
      <section
        ref={dialogRef}
        className={s.modal}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <div className={`${s.icon} ${s[tone]}`} aria-hidden="true">
          {tone === "danger" ? (
            <svg viewBox="0 0 24 24">
              <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13M10 11v5m4-5v5" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24">
              <path d="M4 7h16v13H4zM8 4h8l2 3M9 12h6" />
            </svg>
          )}
        </div>
        <div className={s.copy}>
          <h2 id={titleId}>{title}</h2>
          <p id={descriptionId}>{description}</p>
        </div>
        <footer>
          <button className={s.cancelButton} type="button" onClick={onCancel}>
            Cancel
          </button>
          <button
            className={`${s.confirmButton} ${s[tone]}`}
            type="button"
            onClick={onConfirm}
            autoFocus
          >
            {confirmLabel}
          </button>
        </footer>
      </section>
    </div>
  );
}
