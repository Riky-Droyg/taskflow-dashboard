"use client";
import { useRouter } from "next/navigation";
import RecentTasksHistory from "./RecentTasksHistory/RecentTasksHistory";
import s from "./RecentTasks.module.css";
import type { RecentTask } from "@/types/taskflow";

interface RecentTasksProps {
  tasks: RecentTask[];
  onTaskClick?: (id: string | number) => void;
}

function RecentTasks({ tasks, onTaskClick }: RecentTasksProps) {
  const router = useRouter();
  return (
    <section className={s.wrapper}>
      <header className={s.header}>
        <h2 className={s.title}>Recent Tasks</h2>
        <button className={s.viewAllButton} type="button" onClick={() => router.push("/tasks")}>
          View all
        </button>
      </header>
      <div className={s.tasksList}>
        {tasks.map((el) => {
          return (
            <RecentTasksHistory
              key={el.id}
              title={el.title}
              project={el.project}
              status={el.status}
              onClick={() => onTaskClick?.(el.id)}
            />
          );
        })}
      </div>
    </section>
  );
}

export default RecentTasks;
