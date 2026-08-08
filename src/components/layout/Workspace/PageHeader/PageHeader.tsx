import s from "./PageHeader.module.css";

interface PageHeaderProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function PageHeader({
  title,
  description,
  actionLabel,
  onAction,
}: PageHeaderProps) {
  return (
    <header className={s.wrapper}>
      <div>
        <h1 className={s.title}>{title}</h1>
        <p className={s.description}>{description}</p>
      </div>

      {actionLabel ? (
        <button className={s.action} type="button" onClick={onAction}>
          <span aria-hidden="true">+</span>
          {actionLabel}
        </button>
      ) : null}
    </header>
  );
}
