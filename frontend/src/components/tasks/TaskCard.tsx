import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { columns } from "../../lib/board";
import { errorMessage } from "../../lib/errorMessage";
import type { Task, TaskStatus } from "../../types/task";
import ActionMenu from "../ui/ActionMenu";
import Icon from "../ui/Icon";
import { fieldClass, iconButton, quietButton, smallPrimaryButton } from "../ui/styles";
import DueBadge from "./DueBadge";

interface TaskCardProps {
  projectId: number;
  task: Task;
  canEdit: boolean;
  locked: boolean;
  onRename: (task: Task, title: string) => Promise<void>;
  onMove: (task: Task, status: TaskStatus) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export const cardClass =
  "rounded-xl bg-white p-3.5 wrap-anywhere shadow-[0_1px_2px_rgb(20_20_20/0.12)]";

export default function TaskCard({
  projectId,
  task,
  canEdit,
  locked,
  onRename,
  onMove,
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

  function handleDelete() {
    // تُحذف معها تعليقاتها ولا يمكن التراجع، فنسأل أولًا
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    return run(() => onDelete(task.id));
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
            className={`${fieldClass} h-11 w-full px-3`}
          />
          {task.title !== titleBefore ? (
            <p role="status" className="text-base text-gray-500">
              Someone changed this title to “<bdi>{task.title}</bdi>”. Saving
              will replace it.
            </p>
          ) : null}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className={smallPrimaryButton}
            >
              {busy ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={cancelEditing}
              className={quietButton}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className={busy ? "opacity-60" : ""}>
          <div className="flex items-start gap-1">
            <p dir="auto" className="min-w-0 flex-1 py-1 leading-snug">
              {/* المتصفح يسحب الروابط بطريقته، فنوقفه ليعمل سحب البطاقة */}
              <Link
                href={`/projects/${projectId}/tasks/${task.id}`}
                draggable={false}
                className="hover:underline [-webkit-touch-callout:none]"
              >
                {task.title}
              </Link>
            </p>
            {canEdit ? (
              <div className="-mt-1 -mr-1.5 -mb-1 flex">
                {/* لمستخدمي لوحة المفاتيح: مسافة للالتقاط، ثم الأسهم، ثم مسافة للإفلات */}
                <button
                  type="button"
                  ref={setActivatorNodeRef}
                  {...attributes}
                  aria-label={`Move ${task.title}`}
                  className={`${iconButton} cursor-grab`}
                >
                  <Icon name="grip" />
                </button>
                <ActionMenu
                  label={`Actions for ${task.title}`}
                  disabled={busy || locked}
                  actions={[
                    { label: "Edit title", onSelect: startEditing },
                    ...columns
                      .filter(({ status }) => status !== task.status)
                      .map(({ status, label }) => ({
                        label: `Move to ${label}`,
                        onSelect: () => run(() => onMove(task, status)),
                      })),
                    { label: "Delete", onSelect: handleDelete, danger: true },
                  ]}
                />
              </div>
            ) : null}
          </div>
          {task.dueDate || task.commentCount > 0 ? (
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.9375rem] text-gray-500">
              {task.dueDate ? (
                <DueBadge dueDate={task.dueDate} status={task.status} />
              ) : null}
              {task.commentCount > 0 ? (
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="comment" />
                  <span>
                    {task.commentCount}
                    <span className="sr-only">
                      {task.commentCount === 1 ? " comment" : " comments"}
                    </span>
                  </span>
                </span>
              ) : null}
            </p>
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
