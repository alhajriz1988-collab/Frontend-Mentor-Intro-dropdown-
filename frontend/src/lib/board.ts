import type { Task, TaskStatus } from "../types/task";

// حسابات اللوحة فقط، دون React ودون طلبات. كل دالة ترجع نسخة جديدة ولا تعدّل القديمة.

export const columns: { status: TaskStatus; label: string }[] = [
  { status: "Todo", label: "To do" },
  { status: "InProgress", label: "In progress" },
  { status: "Done", label: "Done" },
];

export function statusLabel(status: TaskStatus) {
  return columns.find((column) => column.status === status)?.label ?? status;
}

export function columnTasks(tasks: Task[], status: TaskStatus) {
  return tasks.filter((task) => task.status === status);
}

// يضع المهمة في عمود ومكان محددين، ويبقي ترتيب البقية
export function placeTask(
  tasks: Task[],
  id: number,
  status: TaskStatus,
  index: number,
) {
  const moved = tasks.find((task) => task.id === id);
  if (!moved) return tasks;

  const others = tasks.filter((task) => task.id !== id);
  const column = columnTasks(others, status);
  column.splice(index, 0, { ...moved, status });

  return [...others.filter((task) => task.status !== status), ...column];
}
