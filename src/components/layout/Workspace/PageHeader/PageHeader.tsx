import s from "./PageHeader.module.css";

interface PageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function PageHeader({
  title,
  description,
  badge,
  actionLabel,
  onAction,
}: PageHeaderProps) {
  return (
    <header className={s.wrapper}>
      <div>
        <div className={s.titleRow}>
          <h1 className={s.title}>{title}</h1>
          {badge ? (
            <span className={s.badge}>
              <span aria-hidden="true">✓</span>
              {badge}
            </span>
          ) : null}
        </div>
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
