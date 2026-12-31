import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import LoadError from "../../../components/layout/LoadError";
import Board from "../../../components/tasks/Board";
import { serverGet } from "../../../lib/serverApi";
import type { Project } from "../../../types/project";
import type { Task } from "../../../types/task";

export const metadata: Metadata = { title: "Project | Snap" };

// المجلد [id] يعني جزءًا متغيرًا من العنوان: في /projects/5 قيمة id هي "5"
export default async function ProjectPage({
  params,
}: PageProps<"/projects/[id]">) {
  const { id } = await params;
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

  // غير موجود، أو يملكه مستخدم آخر
  if (projectResponse?.status === 404) {
    notFound();
  }

  if (!projectResponse?.ok || !tasksResponse?.ok) {
    return <LoadError />;
  }

  const project: Project = await projectResponse.json();
  const tasks: Task[] = await tasksResponse.json();

  return (
    <>
      <Link href="/projects" className="text-base text-gray-500 underline">
        All projects
      </Link>
      <div className="mt-3 mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <h1 dir="auto" className="min-w-0 text-4xl font-bold wrap-anywhere">
          {project.name}
        </h1>
        <Link href={`/projects/${project.id}/members`} className="underline">
          Members
        </Link>
      </div>
      <Board
        projectId={project.id}
        initialTasks={tasks}
        canEdit={project.role !== "Viewer"}
      />
    </>
  );
}
