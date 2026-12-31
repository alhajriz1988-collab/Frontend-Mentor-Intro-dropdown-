import type { Metadata } from "next";
import { redirect } from "next/navigation";
import TaskList from "../../components/tasks/TaskList";
import { serverGet } from "../../lib/serverApi";
import type { Task } from "../../types/task";

export const metadata: Metadata = { title: "Tasks | Snap" };

// Server Component: يعمل على الخادم ويجلب المهام قبل إرسال الصفحة
export default async function TasksPage() {
  const response = await serverGet("/api/tasks");

  // الـ API هو من يقرر: إن رفض الطلب ننتقل إلى صفحة الدخول
  if (response?.status === 401) {
    redirect("/login");
  }

  if (!response?.ok) {
    return (
      <p role="alert">
        Could not load your tasks. Make sure the API is running, then refresh
        the page.
      </p>
    );
  }

  const tasks: Task[] = await response.json();

  return <TaskList initialTasks={tasks} />;
}
