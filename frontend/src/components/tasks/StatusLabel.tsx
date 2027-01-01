import { statusLabel } from "../../lib/board";
import type { TaskStatus } from "../../types/task";

// مكتوبة كاملة، لأن Tailwind يبحث عن أسماء الأصناف كنص في الملفات
export const statusBackground: Record<TaskStatus, string> = {
  Todo: "bg-todo-soft",
  InProgress: "bg-doing-soft",
  Done: "bg-done-soft",
};

const statusDot: Record<TaskStatus, string> = {
  Todo: "bg-todo",
  InProgress: "bg-doing",
  Done: "bg-done",
};

// اسم الحالة وبجانبه لونها. الاسم حاضر دائمًا، فلا نعتمد على اللون وحده.
export default function StatusLabel({ status }: { status: TaskStatus }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={`size-2.5 rounded-full ${statusDot[status]}`}
      />
      {statusLabel(status)}
    </span>
  );
}
