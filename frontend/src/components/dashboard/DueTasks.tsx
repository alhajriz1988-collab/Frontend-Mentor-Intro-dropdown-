"use client";

import Link from "next/link";
import { addDays, formatDate } from "../../lib/dates";
import { useToday } from "../../lib/useToday";
import type { Task } from "../../types/task";

interface DueTasksProps {
  projectId: number;
  tasks: Task[];
}

type DueTask = Task & { dueDate: string };

export default function DueTasks({ projectId, tasks }: DueTasksProps) {
  const today = useToday();
  const nextWeek = addDays(today, 7);

  // المهام غير المكتملة التي لها موعد، الأقرب أولًا
  const open = tasks
    .filter(
      (task): task is DueTask =>
        task.dueDate !== null && task.status !== "Done",
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return (
    <div className="grid items-start gap-x-8 gap-y-12 min-[904px]:grid-cols-2">
      <DueList
        heading="Overdue"
        empty="Nothing is overdue."
        projectId={projectId}
        tasks={open.filter((task) => task.dueDate < today)}
      />
      <DueList
        heading="Due in the next 7 days"
        empty="Nothing is due in the next 7 days."
        projectId={projectId}
        tasks={open.filter(
          (task) => task.dueDate >= today && task.dueDate <= nextWeek,
        )}
      />
    </div>
  );
}

function DueList({
  heading,
  empty,
  projectId,
  tasks,
}: {
  heading: string;
  empty: string;
  projectId: number;
  tasks: DueTask[];
}) {
  return (
    <section>
      <h2 className="mb-4 text-2xl font-bold">{heading}</h2>
      {tasks.length === 0 ? (
        <p className="text-gray-500">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-baseline gap-4 rounded-[10px] bg-white p-4 shadow-[0_2px_8px_rgb(20_20_20/0.08)]"
            >
              <Link
                href={`/projects/${projectId}/tasks/${task.id}`}
                dir="auto"
                className="min-w-0 flex-1 wrap-anywhere hover:underline"
              >
                {task.title}
              </Link>
              <time
                dateTime={task.dueDate}
                className="shrink-0 text-base text-gray-500"
              >
                {formatDate(task.dueDate)}
              </time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
