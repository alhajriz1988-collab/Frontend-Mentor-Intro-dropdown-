import { notFound, redirect } from "next/navigation";
import type { Project } from "../types/project";
import type { Task } from "../types/task";
import { serverGet } from "./serverApi";

// المشروع ومهامه، لصفحات اللوحة والتقويم والمتابعة. ترجع null إن تعذر التحميل.
export async function loadProjectTasks(
  id: string,
): Promise<{ project: Project; tasks: Task[] } | null> {
  if (!/^\d+$/.test(id)) {
    notFound();
  }

  // الطلبان معًا أسرع من طلب بعد الآخر
  const [projectResponse, tasksResponse] = await Promise.all([
    serverGet(`/api/projects/${id}`),
    serverGet(`/api/projects/${id}/tasks`),
  ]);

  if (projectResponse?.status === 401) {
    redirect("/login");
  }

  // غير موجود، أو لست عضوًا فيه
  if (projectResponse?.status === 404) {
    notFound();
  }

  if (!projectResponse?.ok || !tasksResponse?.ok) {
    return null;
  }

  return {
    project: await projectResponse.json(),
    tasks: await tasksResponse.json(),
  };
}
