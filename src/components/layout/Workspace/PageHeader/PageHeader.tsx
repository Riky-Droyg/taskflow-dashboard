import s from "./PageHeader.module.css";

interface PageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  actionLabel?: string;
  onAction?: () => void;
  showTitle?: boolean;
  headingLevel?: "h1" | "h2";
}

export default function PageHeader({
  title,
  description,
  badge,
  actionLabel,
  onAction,
  showTitle = true,
  headingLevel = "h1",
}: PageHeaderProps) {
  const Heading = headingLevel;
  return (
    <header className={s.wrapper}>
      <div>
        <div className={`${s.titleRow} ${!showTitle ? s.titleRowHidden : ""}`}>
          {showTitle ? <Heading className={s.title}>{title}</Heading> : null}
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
