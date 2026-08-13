import s from "./TaskStatusIcon.module.css";

interface TaskStatusIconProps {
  type: "all" | "progress" | "completed" | "deadline";
}

export default function TaskStatusIcon({ type }: TaskStatusIconProps) {
  if (type === "all") {
    return (
      <svg className={s.svg} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 6h10M9 12h10M9 18h10" />
        <path d="m4 6 1 1 2-2M4 12h3M4 18h3" />
      </svg>
    );
  }

  const glyph = type === "progress" ? "▶" : type === "completed" ? "✓" : "!";
  return (
    <span className={s.glyph} aria-hidden="true">
      {glyph}
    </span>
  );
}
