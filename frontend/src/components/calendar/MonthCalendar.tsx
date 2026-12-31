"use client";

import Link from "next/link";
import { addMonths, formatDate, monthDays } from "../../lib/dates";
import { useToday } from "../../lib/useToday";
import type { Task } from "../../types/task";

interface MonthCalendarProps {
  projectId: number;
  tasks: Task[];
  month: string | undefined; // بدونه نعرض الشهر الحالي
}

export default function MonthCalendar({
  projectId,
  tasks,
  month,
}: MonthCalendarProps) {
  const today = useToday();
  const shown = month ?? today.slice(0, 7);
  const days = monthDays(shown);
  const monthTasks = tasks.filter((task) => task.dueDate?.startsWith(shown));
  const link = (target: string) =>
    `/projects/${projectId}/calendar?month=${target}`;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <h2 aria-live="polite" className="mr-auto text-2xl font-bold">
          {formatDate(`${shown}-01`, { month: "long", year: "numeric" })}
        </h2>
        <div className="flex gap-6">
          <Link href={link(addMonths(shown, -1))} aria-label="Previous month">
            Previous
          </Link>
          <Link href={`/projects/${projectId}/calendar`}>Today</Link>
          <Link href={link(addMonths(shown, 1))} aria-label="Next month">
            Next
          </Link>
        </div>
      </div>

      {monthTasks.length === 0 ? (
        <p className="mb-5 text-gray-500">
          No tasks are due this month. Open a task to give it a due date.
        </p>
      ) : null}

      {/* على الشاشة الكبيرة شبكة من 7 أعمدة. وعلى الجوال لا تتسع العناوين،
          فتصبح قائمة بالأيام التي فيها مهام فقط. */}
      <div
        aria-hidden="true"
        className="hidden grid-cols-7 gap-px pb-2 text-base text-gray-500 min-[904px]:grid"
      >
        {days.slice(0, 7).map((day) => (
          <span key={day} className="px-2">
            {formatDate(day, { weekday: "short" })}
          </span>
        ))}
      </div>
      <ol className="flex flex-col gap-3 min-[904px]:grid min-[904px]:grid-cols-7 min-[904px]:gap-px min-[904px]:overflow-hidden min-[904px]:rounded-[10px] min-[904px]:border min-[904px]:border-gray-500/20 min-[904px]:bg-gray-500/20">
        {days.map((day) => {
          const dayTasks = monthTasks.filter((task) => task.dueDate === day);
          const isToday = day === today;

          return (
            <li
              key={day}
              aria-current={isToday ? "date" : undefined}
              className={`min-w-0 rounded-[10px] p-4 min-[904px]:min-h-28 min-[904px]:rounded-none min-[904px]:p-2 ${
                day.startsWith(shown) ? "bg-white" : "bg-gray-50"
              } ${dayTasks.length === 0 ? "max-[903px]:hidden" : ""}`}
            >
              <time
                dateTime={day}
                className={`text-base ${isToday ? "font-bold" : "text-gray-500"}`}
              >
                <span className="min-[904px]:hidden">
                  {formatDate(day, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </span>
                <span className="max-[903px]:hidden">
                  {formatDate(day, { day: "numeric" })}
                </span>
                {isToday ? " Today" : ""}
              </time>
              <ul className="mt-1 flex flex-col gap-1">
                {dayTasks.map((task) => (
                  <li key={task.id}>
                    <Link
                      href={`/projects/${projectId}/tasks/${task.id}`}
                      dir="auto"
                      className={`block text-base wrap-anywhere hover:underline ${
                        task.status === "Done"
                          ? "text-gray-500 line-through"
                          : task.dueDate! < today
                            ? "text-red-700"
                            : ""
                      }`}
                    >
                      {task.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </>
  );
}
