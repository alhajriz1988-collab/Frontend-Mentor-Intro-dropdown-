import type { Metadata } from "next";
import CompletedChart from "../../../../components/dashboard/CompletedChart";
import DueTasks from "../../../../components/dashboard/DueTasks";
import LoadError from "../../../../components/layout/LoadError";
import ProjectHeader from "../../../../components/projects/ProjectHeader";
import StatusLabel, {
  statusBackground,
} from "../../../../components/tasks/StatusLabel";
import ProgressBar from "../../../../components/ui/ProgressBar";
import { panelClass } from "../../../../components/ui/styles";
import { columns, columnTasks } from "../../../../lib/board";
import { loadProjectTasks } from "../../../../lib/projectTasks";
import { serverGet } from "../../../../lib/serverApi";
import type { CompletedWeek } from "../../../../types/completedWeek";

export const metadata: Metadata = { title: "Dashboard | Snap" };

export default async function DashboardPage({
  params,
}: PageProps<"/projects/[id]/dashboard">) {
  const { id } = await params;
  const data = await loadProjectTasks(id);
  if (!data) {
    return <LoadError />;
  }

  const weeksResponse = await serverGet(`/api/projects/${id}/completed-by-week`);
  if (!weeksResponse?.ok) {
    return <LoadError />;
  }

  const { project, tasks } = data;
  const weeks: CompletedWeek[] = await weeksResponse.json();
  const done = columnTasks(tasks, "Done").length;

  return (
    <>
      <ProjectHeader id={project.id} name={project.name} current="dashboard" />

      {tasks.length === 0 ? (
        <p className={`${panelClass} p-8 text-center text-gray-500`}>
          No tasks yet. Add some on the board to see progress here.
        </p>
      ) : (
        <div className="grid gap-5">
          <section className={`${panelClass} p-5 min-[904px]:p-6`}>
            <h2 className="mb-4 text-2xl font-bold">
              {done} of {tasks.length} done
            </h2>
            <ProgressBar label="Tasks done" done={done} total={tasks.length} />
            <dl className="mt-5 grid gap-2 min-[640px]:grid-cols-3 min-[640px]:gap-4">
              {columns.map(({ status }) => (
                <div
                  key={status}
                  className={`flex items-center justify-between rounded-xl px-4 py-2 min-[640px]:block min-[640px]:py-3 ${statusBackground[status]}`}
                >
                  <dt className="text-base">
                    <StatusLabel status={status} />
                  </dt>
                  <dd className="text-2xl font-bold min-[640px]:mt-1 min-[640px]:text-3xl">
                    {columnTasks(tasks, status).length}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <DueTasks projectId={project.id} tasks={tasks} />
          <CompletedChart weeks={weeks} />
        </div>
      )}
    </>
  );
}
