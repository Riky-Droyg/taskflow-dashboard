import s from "./DasboardHeader.module.css"


interface DasboardHeader {
    name: string;
}

export default function DasboardHeader({ name }: DasboardHeader) {
    const greetingLine = `Welcome back, ${name}! 👋`;
    const text = "Here’s what’s happening with your work today."
    return (
        <header className={s.wrapper}>

            <div className={s.greetingContent}>
                <div className={s.greetingLine}>{greetingLine}</div>
                <p className={s.greetingParagraph}>{text}</p>
            </div>
            <button className={s.button}>+ Create Task</button>
        </header>
    );
}