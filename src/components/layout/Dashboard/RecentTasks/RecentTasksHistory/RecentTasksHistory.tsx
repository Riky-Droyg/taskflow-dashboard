import s from "./RecentTasksHistory.module.css"



interface RecentTasksHistoryProps {
    title: string,
    project: string,
    status: string,
}



function RecentTasksHistory({ title, project, status }: RecentTasksHistoryProps) {
    const statusClassNames: Record<string, string> = {
        "Due Today": s.dueToday,
        "In Progress": s.inProgress,
        Completed: s.completed,
        "To Do": s.toDo,
    };


    return (
        <div className={s.wrapper}>
            <div className={s.content}>
                <h3 className={s.title}>{title}</h3>
                <p className={s.project}>{project}</p>
            </div>

            <div className={`${s.status} ${statusClassNames[status] ?? s.toDo}`}>
                {status}
            </div>
        </div>
    )
}

export default RecentTasksHistory
