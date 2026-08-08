import s from "./DashboardHeader.module.css"


interface DashboardHeaderProps {
    name: string;
    onCreateTask: () => void;
}

export default function DashboardHeader({ name, onCreateTask }: DashboardHeaderProps) {
    const greetingLine = `Welcome back, ${name}! 👋`;
    const text = "Here’s what’s happening with your work today."
    return (
        <header className={s.wrapper}>

            <div className={s.greetingContent}>
                <h1 className={s.greetingLine}>{greetingLine}</h1>
                <p className={s.greetingParagraph}>{text}</p>
            </div>
            <button className={s.button} type="button" onClick={onCreateTask}>
                <span aria-hidden="true">+</span>
                Create Task
            </button>
        </header>
    );
}
