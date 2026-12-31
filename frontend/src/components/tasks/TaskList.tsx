"use client";

import { useState, type FormEvent } from "react";
import { errorMessage } from "../../lib/errorMessage";
import { createTask, deleteTask, updateTask } from "../../lib/tasks";
import type { Task } from "../../types/task";
import TaskRow from "./TaskRow";

// Client Component: يعمل في المتصفح لأنه يستجيب للنقر والكتابة
export default function TaskList({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [newTitle, setNewTitle] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  async function handleAdd(event: FormEvent) {
    event.preventDefault(); // يمنع إعادة تحميل الصفحة
    setAdding(true);
    setError("");
    try {
      const task = await createTask(newTitle);
      setTasks((current) => [...current, task]);
      setNewTitle("");
    } catch (error) {
      setError(errorMessage(error)); // النص يبقى في الحقل ليصححه المستخدم
    } finally {
      setAdding(false); // ينفذ في النجاح والفشل
    }
  }

  // إن فشل الطلب فلن تتغير القائمة، ويعرض TaskRow الخطأ في مكانه
  async function handleUpdate(changed: Task) {
    await updateTask(changed);
    setTasks((current) =>
      current.map((task) => (task.id === changed.id ? changed : task)),
    );
  }

  async function handleDelete(id: number) {
    await deleteTask(id);
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  return (
    <>
      <form onSubmit={handleAdd} className="flex gap-3">
        <input
          value={newTitle}
          onChange={(event) => {
            setNewTitle(event.target.value);
            setError("");
          }}
          aria-label="New task title"
          aria-invalid={error !== ""}
          aria-describedby={error ? "new-task-error" : undefined}
          placeholder="What needs to be done?"
          dir="auto"
          readOnly={adding}
          className="h-12 min-w-0 flex-1 rounded-[10px] border border-gray-500 bg-white px-4 aria-invalid:border-red-700"
        />
        <button
          type="submit"
          disabled={adding}
          className="learn-more h-12 rounded-[10px] px-6 font-bold disabled:opacity-60"
        >
          {adding ? "Adding..." : "Add"}
        </button>
      </form>

      {error ? (
        <p
          id="new-task-error"
          role="alert"
          className="mt-3 text-base text-red-700"
        >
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
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </>
  );
}
