import s from "./DashboardHeader.module.css";

interface DashboardHeaderProps {
  name: string;
  onCreateTask?: () => void;
}

export default function DashboardHeader({ name, onCreateTask }: DashboardHeaderProps) {
  const greetingLine = `Welcome back, ${name}! 👋`;
  const text = "Here’s what’s happening with your work today.";
  return (
    <header className={s.wrapper}>
      <div className={s.greetingContent}>
        <p className={s.greetingLine}>{greetingLine}</p>
        <p className={s.greetingParagraph}>{text}</p>
      </div>
      {onCreateTask ? (
        <button className={s.button} type="button" onClick={onCreateTask}>
          <span aria-hidden="true">+</span>
          Create Task
        </button>
      ) : null}
    </header>
  );
}
