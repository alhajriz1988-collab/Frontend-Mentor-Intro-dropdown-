import type { Metadata } from "next";
import LoadError from "../../../components/layout/LoadError";
import ProjectHeader from "../../../components/projects/ProjectHeader";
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
      <ProjectHeader id={project.id} name={project.name} current="board" />
      <Board
        projectId={project.id}
        initialTasks={tasks}
        canEdit={project.role !== "Viewer"}
      />
    </>
  );
}
