import { useState, type FormEvent } from "react";
import { errorMessage } from "../../lib/errorMessage";
import type { Task } from "../../types/task";

interface TaskRowProps {
  task: Task;
  onUpdate: (task: Task) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const rowClass = "flex items-center gap-4";

export default function TaskRow({ task, onUpdate, onDelete }: TaskRowProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const errorId = `task-${task.id}-error`;

  // ينفذ العملية ويعرض خطأها داخل هذا الصف فقط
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
      await onUpdate({ ...task, title: title.trim() });
      setEditing(false); // لا نصل هنا إن فشل الحفظ
    });
  }

  return (
    <li className="rounded-[10px] bg-white p-4 shadow-[0_2px_8px_rgb(20_20_20/0.08)]">
      {editing ? (
        <form onSubmit={handleSave} className={rowClass}>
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
            className="min-w-0 flex-1 border-b border-gray-500 aria-invalid:border-red-700"
          />
          <button type="submit" disabled={busy}>
            {busy ? "Saving..." : "Save"}
          </button>
          <button type="button" disabled={busy} onClick={cancelEditing}>
            Cancel
          </button>
        </form>
      ) : (
        <div className={`${rowClass} ${busy ? "opacity-60" : ""}`}>
          <label className="flex min-w-0 flex-1 items-center gap-4">
            <input
              type="checkbox"
              checked={task.isDone}
              disabled={busy}
              onChange={() =>
                run(() => onUpdate({ ...task, isDone: !task.isDone }))
              }
              className="size-5 shrink-0 accent-gray-950"
            />
            <span
              dir="auto"
              className={`min-w-0 flex-1 wrap-anywhere ${task.isDone ? "text-gray-500 line-through" : ""}`}
            >
              {task.title}
            </span>
          </label>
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
      )}

      {error ? (
        <p id={errorId} role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
    </li>
  );
}
