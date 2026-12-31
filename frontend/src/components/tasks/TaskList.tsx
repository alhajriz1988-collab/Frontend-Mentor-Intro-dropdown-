"use client";

import { useState, type FormEvent } from "react";
import { createTask, deleteTask, updateTask } from "../../lib/tasks";
import type { Task } from "../../types/task";
import TaskRow from "./TaskRow";

// Client Component: يعمل في المتصفح لأنه يستجيب للنقر والكتابة
export default function TaskList({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [newTitle, setNewTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // ينفذ الطلب ويعرض رسالة إن فشل. يرجع true عند النجاح.
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch {
      setError("Something went wrong. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleAdd(event: FormEvent) {
    event.preventDefault(); // يمنع إعادة تحميل الصفحة
    const title = newTitle.trim();
    if (!title) return;

    await run(async () => {
      const task = await createTask(title);
      setTasks((current) => [...current, task]);
      setNewTitle("");
    });
  }

  function handleUpdate(changed: Task) {
    return run(async () => {
      await updateTask(changed);
      setTasks((current) =>
        current.map((task) => (task.id === changed.id ? changed : task)),
      );
    });
  }

  function handleDelete(id: number) {
    return run(async () => {
      await deleteTask(id);
      setTasks((current) => current.filter((task) => task.id !== id));
    });
  }

  return (
    <>
      <form onSubmit={handleAdd} className="flex gap-3">
        <input
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          aria-label="New task title"
          placeholder="What needs to be done?"
          dir="auto"
          maxLength={200}
          required
          className="h-12 min-w-0 flex-1 rounded-[10px] border border-gray-500 bg-white px-4"
        />
        <button
          type="submit"
          disabled={busy}
          className="learn-more h-12 rounded-[10px] px-6 font-bold"
        >
          Add
        </button>
      </form>

      {error ? (
        <p role="alert" className="mt-4 text-red-700">
          {error}
        </p>
      ) : null}

      {tasks.length === 0 ? (
        <p className="mt-8 text-gray-500">No tasks yet. Add your first one.</p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              busy={busy}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </>
  );
}
