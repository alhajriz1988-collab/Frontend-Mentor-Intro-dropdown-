import type { Metadata } from "next";
import Link from "next/link";
import LoadError from "../../../components/layout/LoadError";
import Board from "../../../components/tasks/Board";
import { loadProjectTasks } from "../../../lib/projectTasks";

export const metadata: Metadata = { title: "Project | Snap" };

// المجلد [id] يعني جزءًا متغيرًا من العنوان: في /projects/5 قيمة id هي "5"
export default async function ProjectPage({
  params,
}: PageProps<"/projects/[id]">) {
  const data = await loadProjectTasks((await params).id);
  if (!data) {
    return <LoadError />;
  }

  const { project, tasks } = data;

  return (
    <>
      <Link href="/projects" className="text-base text-gray-500 underline">
        All projects
      </Link>
      <div className="mt-3 mb-8 flex flex-wrap items-baseline justify-between gap-4">
        <h1 dir="auto" className="min-w-0 text-4xl font-bold wrap-anywhere">
          {project.name}
        </h1>
        <nav aria-label="Project" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href={`/projects/${project.id}/calendar`} className="underline">
            Calendar
          </Link>
          <Link href={`/projects/${project.id}/dashboard`} className="underline">
            Dashboard
          </Link>
          <Link href={`/projects/${project.id}/members`} className="underline">
            Members
          </Link>
        </nav>
      </div>
      <Board
        projectId={project.id}
        initialTasks={tasks}
        canEdit={project.role !== "Viewer"}
      />
    </>
  );
}
