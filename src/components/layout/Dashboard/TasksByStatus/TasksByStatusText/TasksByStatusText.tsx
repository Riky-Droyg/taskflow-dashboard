import s from "./TasksByStatusText.module.css"

interface TasksByStatusTextProps {
    name: string;
    value: number;
    interest: number;
}

function TasksByStatusText({ name, value, interest }: TasksByStatusTextProps) {

    const text = `${name} — ${value}(${interest})`
    return (

        <p className={s.infoWrapper__paragraph}>{text}</p>

    )
}

export default TasksByStatusText