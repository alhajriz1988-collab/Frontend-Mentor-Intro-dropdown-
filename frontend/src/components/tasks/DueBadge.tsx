"use client";

import { formatDate } from "../../lib/dates";
import { useToday } from "../../lib/useToday";
import type { TaskStatus } from "../../types/task";

interface DueBadgeProps {
  dueDate: string;
  status: TaskStatus;
}

// نكتب Overdue ولا نكتفي بالأحمر، فبعض الناس لا يميزون الألوان
export default function DueBadge({ dueDate, status }: DueBadgeProps) {
  const today = useToday();
  const overdue = status !== "Done" && dueDate < today;

  return (
    <span className={overdue ? "text-red-700" : ""}>
      {overdue ? "Overdue" : "Due"}{" "}
      <time dateTime={dueDate}>{formatDate(dueDate)}</time>
    </span>
  );
}
