import type { Metadata } from "next";
import Link from "next/link";
import MonthCalendar from "../../../../components/calendar/MonthCalendar";
import LoadError from "../../../../components/layout/LoadError";
import { loadProjectTasks } from "../../../../lib/projectTasks";

export const metadata: Metadata = { title: "Calendar | Snap" };

// الشهر في العنوان: /projects/5/calendar?month=2027-01
// فيعمل زر الرجوع، ويمكن إرسال رابط الشهر إلى زميل.
export default async function CalendarPage({
  params,
  searchParams,
}: PageProps<"/projects/[id]/calendar">) {
  const data = await loadProjectTasks((await params).id);
  if (!data) {
    return <LoadError />;
  }

  const { project, tasks } = data;
  const { month } = await searchParams;
  const validMonth =
    typeof month === "string" && /^(20\d\d|2100)-(0[1-9]|1[0-2])$/.test(month)
      ? month
      : undefined;

  return (
    <>
      <Link
        href={`/projects/${project.id}`}
        dir="auto"
        className="text-base text-gray-500 underline wrap-anywhere"
      >
        {project.name}
      </Link>
      <h1 className="mt-3 mb-8 text-4xl font-bold">Calendar</h1>
      <MonthCalendar projectId={project.id} tasks={tasks} month={validMonth} />
    </>
  );
}
