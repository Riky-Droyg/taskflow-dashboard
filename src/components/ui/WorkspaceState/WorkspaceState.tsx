import s from "./WorkspaceState.module.css";

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className={s.state} role="status">
      <strong>{label}</strong>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className={s.state}>
      <strong>{title}</strong>
      <p>{description}</p>
      {actionLabel && onAction ? (
        <button className={s.action} type="button" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message,
}: {
  title?: string;
  message: string;
}) {
  return (
    <div className={`${s.state} ${s.error}`} role="alert">
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}

export function InlineError({ message }: { message?: string }) {
  return message ? (
    <p className={s.inline} role="alert">
      {message}
    </p>
  ) : null;
}
