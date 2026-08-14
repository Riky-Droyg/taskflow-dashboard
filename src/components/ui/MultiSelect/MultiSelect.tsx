"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { CustomSelectOption } from "@/components/ui/CustomSelect/CustomSelect";
import s from "./MultiSelect.module.css";

export default function MultiSelect({
  values,
  options,
  onChange,
  ariaLabel,
}: {
  values: string[];
  options: readonly CustomSelectOption[];
  onChange: (values: string[]) => void;
  ariaLabel: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  useEffect(() => {
    if (!isOpen) return;
    const outside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", outside);
    window.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", outside);
      window.removeEventListener("keydown", escape);
    };
  }, [isOpen]);
  function toggle(value: string) {
    onChange(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
    if (window.matchMedia("(max-width: 520px)").matches) setIsOpen(false);
  }
  const optionFor = (value: string) => options.find((option) => option.value === value);
  return (
    <div className={s.root} ref={rootRef}>
      <div
        ref={triggerRef}
        className={s.trigger}
        role="combobox"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setIsOpen((current) => !current);
          }
        }}
      >
        <span className={values.length ? s.chips : s.placeholder}>
          {values.length
            ? values.map((value) => (
                <span className={s.chip} key={value}>
                  <span>{optionFor(value)?.label ?? value}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${value}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggle(value);
                    }}
                  >
                    ×
                  </button>
                </span>
              ))
            : "Select members"}
        </span>
        <svg viewBox="0 0 12 8" aria-hidden="true">
          <path d="m1 1 5 5 5-5" />
        </svg>
      </div>
      {isOpen ? (
        <div className={s.menu} role="listbox" aria-multiselectable="true" id={listId}>
          {options.length ? (
            options.map((option) => (
              <button
                className={`${s.option} ${values.includes(option.value) ? s.selected : ""}`}
                type="button"
                role="option"
                aria-selected={values.includes(option.value)}
                onClick={() => toggle(option.value)}
                key={option.value}
              >
                <span className={s.avatar} aria-hidden="true">
                  {option.initials ?? option.label.slice(0, 2).toUpperCase()}
                </span>
                <span className={s.optionCopy}>
                  <strong>{option.label}</strong>
                  {option.description ? <small>{option.description}</small> : null}
                </span>
                <span className={s.check}>{values.includes(option.value) ? "✓" : ""}</span>
              </button>
            ))
          ) : (
            <p className={s.empty}>No available members</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
