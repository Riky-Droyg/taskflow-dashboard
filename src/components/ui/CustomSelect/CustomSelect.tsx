"use client";

import { useEffect, useId, useRef, useState } from "react";
import s from "./CustomSelect.module.css";

export interface CustomSelectOption {
  value: string;
  label: string;
  description?: string;
  initials?: string;
}

interface CustomSelectProps {
  value: string;
  options: readonly CustomSelectOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  compact?: boolean;
  color?: string;
}

export default function CustomSelect({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
  compact = false,
  color,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selected = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", closeOutside);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div
      className={`${s.root} ${compact ? s.compact : ""} ${className}`}
      ref={rootRef}
      style={color ? { color } : undefined}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        ref={triggerRef}
        className={s.trigger}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span>{selected?.label ?? value}</span>
        <svg viewBox="0 0 12 8" aria-hidden="true">
          <path d="m1 1 5 5 5-5" />
        </svg>
      </button>
      {isOpen ? (
        <div className={s.menu} role="listbox" id={listId} aria-label={ariaLabel}>
          {options.map((option) => (
            <button
              className={`${s.option} ${option.value === value ? s.selected : ""}`}
              type="button"
              role="option"
              aria-selected={option.value === value}
              key={option.value}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
                triggerRef.current?.focus();
              }}
            >
              <span>{option.label}</span>
              {option.value === value ? <span className={s.check}>✓</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
