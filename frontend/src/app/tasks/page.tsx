import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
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

  return (
    <>
      <header className="px-4 py-6 min-[904px]:px-10">
        <Link href="/" className="inline-block">
          <Image src="/images/logo-snap.png" alt="snap" width={84} height={27} />
        </Link>
      </header>
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <h1 className="mb-8 text-4xl font-bold">Tasks</h1>
        {tasks ? (
          <TaskList initialTasks={tasks} />
        ) : (
          <p role="alert">
            Could not load your tasks. Make sure the API is running, then
            refresh the page.
          </p>
        )}
      </main>
    </>
  );
}
