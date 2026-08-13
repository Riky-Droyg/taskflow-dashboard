"use client";
import { useEffect, useRef } from "react";
import s from "./notification.module.css";

function Notification({
  isOpen,
  onToggle,
  onClose,
}: {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const outside = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) onClose();
    };
    const escape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape);
    };
  }, [isOpen, onClose]);

  return (
    <div className={s.container} ref={containerRef}>
      <button
        className={s.notificationWrapper}
        type="button"
        aria-label="Notifications"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={onToggle}
      >
        <svg aria-hidden="true" className={s.notificationIcon}>
          <use href="/icons/sprite.svg#notification" />
        </svg>
      </button>
      {isOpen ? (
        <div className={s.popover}>
          <strong>Notifications</strong>
          <p>No new notifications.</p>
          <button type="button" onClick={onClose}>
            Mark all as read
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default Notification;
