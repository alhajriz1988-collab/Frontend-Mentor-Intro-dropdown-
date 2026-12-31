import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { errorMessage } from "../../lib/errorMessage";
import type { Task } from "../../types/task";
import DueBadge from "./DueBadge";

interface TaskCardProps {
  projectId: number;
  task: Task;
  canEdit: boolean;
  locked: boolean;
  onRename: (task: Task, title: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export const cardClass =
  "rounded-[10px] bg-white p-4 wrap-anywhere shadow-[0_2px_8px_rgb(20_20_20/0.08)]";

export default function TaskCard({
  projectId,
  task,
  canEdit,
  locked,
  onRename,
  onDelete,
}: TaskCardProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [titleBefore, setTitleBefore] = useState(task.title);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const errorId = `task-${task.id}-error`;

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    // لا سحب لمن يشاهد فقط، ولا أثناء الكتابة أو الحفظ
    disabled: { draggable: !canEdit || editing || busy || locked },
  });

  // ينفذ العملية ويعرض خطأها داخل هذه البطاقة فقط
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function startEditing() {
    setTitle(task.title);
    setTitleBefore(task.title);
    setError("");
    setEditing(true);
  }

  function cancelEditing() {
    setError("");
    setEditing(false);
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    return run(async () => {
      await onRename(task, title.trim());
      setEditing(false); // لا نصل هنا إن فشل الحفظ
    });
  }

  return (
    // listeners على البطاقة كلها: اسحبها من أي مكان بالفأرة أو بضغطة مطوّلة باللمس
    <li
      ref={setNodeRef}
      {...listeners}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`${cardClass} ${isDragging ? "opacity-40" : ""} ${editing || !canEdit ? "" : "cursor-grab touch-manipulation select-none"}`}
    >
      {editing ? (
        <form onSubmit={handleSave} className="flex flex-col gap-3">
          <input
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setError("");
            }}
            aria-label="Task title"
            aria-invalid={error !== ""}
            aria-describedby={error ? errorId : undefined}
            dir="auto"
            readOnly={busy}
            autoFocus
            className="w-full border-b border-gray-500 aria-invalid:border-red-700"
          />
          {task.title !== titleBefore ? (
            <p role="status" className="text-base text-gray-500">
              Someone changed this title to “<bdi>{task.title}</bdi>”. Saving
              will replace it.
            </p>
          ) : null}
          <div className="flex gap-4 text-base">
            <button type="submit" disabled={busy}>
              {busy ? "Saving..." : "Save"}
            </button>
            <button type="button" disabled={busy} onClick={cancelEditing}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className={busy ? "opacity-60" : ""}>
          <p dir="auto">
            {/* المتصفح يسحب الروابط بطريقته، فنوقفه ليعمل سحب البطاقة */}
            <Link
              href={`/projects/${projectId}/tasks/${task.id}`}
              draggable={false}
              className="hover:underline [-webkit-touch-callout:none]"
            >
              {task.title}
            </Link>
          </p>
          {task.dueDate || task.commentCount > 0 ? (
            <p className="mt-1 flex flex-wrap gap-x-4 text-base text-gray-500">
              {task.dueDate ? (
                <DueBadge dueDate={task.dueDate} status={task.status} />
              ) : null}
              {task.commentCount > 0 ? (
                <span>
                  {task.commentCount === 1
                    ? "1 comment"
                    : `${task.commentCount} comments`}
                </span>
              ) : null}
            </p>
          ) : null}
          {canEdit ? (
            <div className="mt-3 flex gap-4 text-base text-gray-500">
              {/* لمستخدمي لوحة المفاتيح: مسافة للالتقاط، ثم الأسهم، ثم مسافة للإفلات */}
              <button
                type="button"
                ref={setActivatorNodeRef}
                {...attributes}
                aria-label={`Move ${task.title}`}
                className="mr-auto cursor-grab"
              >
                Move
              </button>
              <button
                type="button"
                aria-label={`Edit ${task.title}`}
                disabled={busy}
                onClick={startEditing}
              >
                Edit
              </button>
              <button
                type="button"
                aria-label={`Delete ${task.title}`}
                disabled={busy}
                onClick={() => run(() => onDelete(task.id))}
              >
                Delete
              </button>
            </div>
          ) : null}
        </div>
      )}

      {error ? (
        <p id={errorId} role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
    </li>
  );
}
