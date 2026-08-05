import s from "./TasksByStatusText.module.css"

interface TasksByStatusTextProps {
    name: string;
    value: number;
    interest: number;
    color: string;
}

function TasksByStatusText({ name, value, interest, color }: TasksByStatusTextProps) {
    return (
        <p className={s.item}>
            <span className={s.dot} style={{ backgroundColor: color }} aria-hidden="true" />
            <span className={s.name}>{name}</span>
            <span className={s.value}>— {value} ({interest}%)</span>
        </p>
    )
}

export default TasksByStatusText
