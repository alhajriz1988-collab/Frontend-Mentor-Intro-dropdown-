"use client";

import { formatDate } from "../../lib/dates";
import { useToday } from "../../lib/useToday";
import type { TaskStatus } from "../../types/task";
import Icon from "../ui/Icon";

interface DueBadgeProps {
  dueDate: string;
  status: TaskStatus;
}

// نكتب Overdue ولا نكتفي بالأحمر، فبعض الناس لا يميزون الألوان
export default function DueBadge({ dueDate, status }: DueBadgeProps) {
  const today = useToday();
  const open = status !== "Done";
  const overdue = open && dueDate < today;
  const dueToday = open && dueDate === today;

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${
        overdue
          ? "font-bold text-red-700"
          : dueToday
            ? "font-bold text-gray-950"
            : ""
      }`}
    >
      <Icon name="calendar" />
      <span>
        {overdue ? "Overdue" : "Due"}{" "}
        <time dateTime={dueDate}>
          {dueToday ? "today" : formatDate(dueDate)}
        </time>
      </span>
    </span>
  );
}
