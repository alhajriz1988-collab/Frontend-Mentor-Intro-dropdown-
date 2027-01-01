import type { Metadata } from "next";
import MonthCalendar from "../../../../components/calendar/MonthCalendar";
import LoadError from "../../../../components/layout/LoadError";
import ProjectHeader from "../../../../components/projects/ProjectHeader";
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
      <ProjectHeader id={project.id} name={project.name} current="calendar" />
      <MonthCalendar projectId={project.id} tasks={tasks} month={validMonth} />
    </>
  );
}
