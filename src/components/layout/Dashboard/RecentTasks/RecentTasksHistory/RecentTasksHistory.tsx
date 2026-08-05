import s from "./RecentTasksHistory.module.css"



interface RecentTasksHistory {
    title: string,
    project: string,
    status: string,
}



function RecentTasksHistory({ title, project, status }: RecentTasksHistory) {


    return (
        <div className={s.wrapper}>
            <div className={s.content}>
                <h3 className={s.title}>{title}</h3>
                <h3 className={s.project}>{project}</h3>
            </div>

            <div className={s.status}>
                {status}
            </div>
        </div>
    )
}

export default RecentTasksHistory