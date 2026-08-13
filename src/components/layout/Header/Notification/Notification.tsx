"use client";
import { useState } from "react";
import s from "./notification.module.css";

function Notification() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={s.container}>
      <button
        className={s.notificationWrapper}
        type="button"
        aria-label="Notifications"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <svg aria-hidden="true" className={s.notificationIcon}>
          <use href="/icons/sprite.svg#notification" />
        </svg>
      </button>
      {isOpen ? (
        <div className={s.popover}>
          <strong>Notifications</strong>
          <p>No new notifications.</p>
          <button type="button" onClick={() => setIsOpen(false)}>
            Mark all as read
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default Notification;
