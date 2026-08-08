import s from "./RecentTasksHistory.module.css"
import type { RecentTask, TaskDisplayStatus } from "@/types/taskflow";

type RecentTasksHistoryProps = Pick<RecentTask, "title" | "project" | "status"> & { onClick?: () => void };



function RecentTasksHistory({ title, project, status, onClick }: RecentTasksHistoryProps) {
    const statusClassNames: Record<TaskDisplayStatus, string> = {
        "Due Today": s.dueToday,
        Overdue: s.overdue,
        "In Progress": s.inProgress,
        Completed: s.completed,
        "To Do": s.toDo,
        Blocked: s.blocked,
    };


    return (
        <button className={s.wrapper} type="button" onClick={onClick}>
            <div className={s.content}>
                <h3 className={s.title}>{title}</h3>
                <p className={s.project}>{project}</p>
            </div>

            <div className={`${s.status} ${statusClassNames[status]}`}>
                {status}
            </div>
        </button>
    )
}

export default RecentTasksHistory
