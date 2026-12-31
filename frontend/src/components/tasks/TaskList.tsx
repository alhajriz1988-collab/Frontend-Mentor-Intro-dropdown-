"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createTask, deleteTask, updateTask } from "../../lib/tasks";
import type { Task } from "../../types/task";
import AddForm from "../forms/AddForm";
import TaskRow from "./TaskRow";

interface TaskListProps {
  projectId: number;
  initialTasks: Task[];
}

// Client Component: يعمل في المتصفح لأنه يستجيب للنقر والكتابة.
// إن فشل الطلب فلن تتغير القائمة، ويعرض AddForm أو TaskRow الخطأ في مكانه.
export default function TaskList({ projectId, initialTasks }: TaskListProps) {
  const router = useRouter();
  const [tasks, setTasks] = useState(initialTasks);

  // بعد كل تغيير نستدعي router.refresh() ليمسح المتصفح نسخه القديمة من الصفحات،
  // وإلا عرضت صفحة المشاريع عددًا قديمًا عند الرجوع إليها.
  async function handleAdd(title: string) {
    const task = await createTask(projectId, title);
    setTasks((current) => [...current, task]);
    router.refresh();
  }

  async function handleUpdate(changed: Task) {
    await updateTask(changed);
    setTasks((current) =>
      current.map((task) => (task.id === changed.id ? changed : task)),
    );
    router.refresh();
  }

  async function handleDelete(id: number) {
    await deleteTask(id);
    setTasks((current) => current.filter((task) => task.id !== id));
    router.refresh();
  }

  return (
    <>
      <AddForm
        label="New task title"
        placeholder="What needs to be done?"
        onAdd={handleAdd}
      />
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
