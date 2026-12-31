import { useState, type FormEvent } from "react";
import type { Task } from "../../types/task";

interface TaskRowProps {
  task: Task;
  busy: boolean;
  onUpdate: (task: Task) => Promise<boolean>;
  onDelete: (id: number) => Promise<boolean>;
}

const rowClass =
  "flex items-center gap-4 rounded-[10px] bg-white p-4 shadow-[0_2px_8px_rgb(20_20_20/0.08)]";

export default function TaskRow({
  task,
  busy,
  onUpdate,
  onDelete,
}: TaskRowProps) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);

  function startEditing() {
    setTitle(task.title);
    setEditing(true);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    // لا نغلق وضع التعديل إلا إذا نجح الحفظ
    if (await onUpdate({ ...task, title: trimmed })) {
      setEditing(false);
    }
  }

  if (editing) {
    return (
      <li>
        <form onSubmit={handleSave} className={rowClass}>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-label="Task title"
            dir="auto"
            maxLength={200}
            required
            autoFocus
            className="min-w-0 flex-1 border-b border-gray-500"
          />
          <button type="submit" disabled={busy}>
            Save
          </button>
          <button type="button" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className={rowClass}>
      <label className="flex min-w-0 flex-1 items-center gap-4">
        <input
          type="checkbox"
          checked={task.isDone}
          disabled={busy}
          onChange={() => onUpdate({ ...task, isDone: !task.isDone })}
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
        onClick={startEditing}
      >
        Edit
      </button>
      <button
        type="button"
        aria-label={`Delete ${task.title}`}
        disabled={busy}
        onClick={() => onDelete(task.id)}
      >
        Delete
      </button>
    </li>
  );
}
