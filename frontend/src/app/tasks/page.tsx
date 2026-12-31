import type { Metadata } from "next";
import TaskList from "../../components/tasks/TaskList";
import { apiUrl } from "../../lib/apiUrl";
import type { Task } from "../../types/task";

export const metadata: Metadata = { title: "Tasks | Snap" };

// ترجع null إن تعذر الوصول إلى الـ API
async function getTasks(): Promise<Task[] | null> {
  try {
    // no-store: اطلب أحدث البيانات في كل زيارة
    const response = await fetch(`${apiUrl}/api/tasks`, { cache: "no-store" });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

// Server Component: يعمل على الخادم ويجلب المهام قبل إرسال الصفحة
export default async function TasksPage() {
  const tasks = await getTasks();

  if (!tasks) {
    return (
      <p role="alert">
        Could not load your tasks. Make sure the API is running, then refresh
        the page.
      </p>
    );
  }

  return <TaskList initialTasks={tasks} />;
}
