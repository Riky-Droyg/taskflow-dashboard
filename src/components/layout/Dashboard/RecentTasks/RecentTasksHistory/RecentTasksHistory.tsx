import s from "./RecentTasksHistory.module.css";
import TaskStatusBadge from "@/components/features/tasks/TaskStatusBadge/TaskStatusBadge";
import type { RecentTask } from "@/types/taskflow";

type RecentTasksHistoryProps = Pick<RecentTask, "title" | "project" | "status"> & {
  onClick?: () => void;
};

function RecentTasksHistory({ title, project, status, onClick }: RecentTasksHistoryProps) {
  return (
    <button className={s.wrapper} type="button" onClick={onClick}>
      <div className={s.content}>
        <h3 className={s.title}>{title}</h3>
        <p className={s.project}>{project}</p>
      </div>

      <TaskStatusBadge status={status} className={s.status} />
    </button>
  );
}

export default RecentTasksHistory;
