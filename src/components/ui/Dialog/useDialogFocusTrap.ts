"use client";

import { useEffect, useRef } from "react";

const focusableSelector =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useDialogFocusTrap<T extends HTMLElement>() {
  const dialogRef = useRef<T>(null);
  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const elements = () =>
      dialogRef.current
        ? [...dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector)].filter(
            (element) => !element.hidden && element.getAttribute("aria-hidden") !== "true",
          )
        : [];
    queueMicrotask(() => elements()[0]?.focus());
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const targets = elements();
      const first = targets[0];
      const last = targets.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      previousFocus?.focus();
    };
  }, []);
  return dialogRef;
}
