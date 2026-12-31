import type { Metadata } from "next";
import Link from "next/link";
import CompletedChart from "../../../../components/dashboard/CompletedChart";
import DueTasks from "../../../../components/dashboard/DueTasks";
import LoadError from "../../../../components/layout/LoadError";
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
  const percent =
    tasks.length === 0 ? 0 : Math.floor((done / tasks.length) * 100);

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href={`/projects/${project.id}`}
        dir="auto"
        className="text-base text-gray-500 underline wrap-anywhere"
      >
        {project.name}
      </Link>
      <h1 className="mt-3 mb-8 text-4xl font-bold">Dashboard</h1>

      {tasks.length === 0 ? (
        <p className="text-gray-500">
          No tasks yet. Add some on the board to see progress here.
        </p>
      ) : (
        <div className="flex flex-col gap-12">
          <section>
            <h2 className="mb-4 text-2xl font-bold">
              {done} of {tasks.length} done
            </h2>
            <div
              role="progressbar"
              aria-label="Tasks done"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-3 overflow-hidden rounded-full bg-gray-500/20"
            >
              <div
                className="h-full rounded-full bg-gray-950"
                style={{ width: `${percent}%` }}
              />
            </div>
            <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-base">
              {columns.map(({ status, label }) => (
                <div key={status} className="flex gap-2">
                  <dt className="text-gray-500">{label}</dt>
                  <dd className="font-bold">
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
    </div>
  );
}
