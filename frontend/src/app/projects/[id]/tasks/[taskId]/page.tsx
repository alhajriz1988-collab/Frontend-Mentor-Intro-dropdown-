import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import LoadError from "../../../../../components/layout/LoadError";
import ProjectHeader from "../../../../../components/projects/ProjectHeader";
import ActivityList from "../../../../../components/task-details/ActivityList";
import CommentForm from "../../../../../components/task-details/CommentForm";
import CommentList from "../../../../../components/task-details/CommentList";
import DueDateForm from "../../../../../components/task-details/DueDateForm";
import DueBadge from "../../../../../components/tasks/DueBadge";
import StatusLabel, {
  statusBackground,
} from "../../../../../components/tasks/StatusLabel";
import { panelClass } from "../../../../../components/ui/styles";
import { serverGet } from "../../../../../lib/serverApi";
import type { TaskDetails } from "../../../../../types/taskDetails";

export const metadata: Metadata = { title: "Task | Snap" };

export default async function TaskPage({
  params,
}: PageProps<"/projects/[id]/tasks/[taskId]">) {
  const { id, taskId } = await params;
  if (!/^\d+$/.test(taskId)) {
    notFound();
  }

  const response = await serverGet(`/api/tasks/${taskId}`);

  if (response?.status === 401) {
    redirect("/login");
  }

  if (response?.status === 404) {
    notFound();
  }

  if (!response?.ok) {
    return <LoadError />;
  }

  const task: TaskDetails = await response.json();

  // المهمة موجودة لكن في مشروع آخر، فالعنوان خطأ
  if (String(task.projectId) !== id) {
    notFound();
  }

  return (
    <>
      <ProjectHeader id={task.projectId} name={task.projectName} />
      <div className="grid items-start gap-6 min-[904px]:grid-cols-[2fr_1fr] min-[904px]:gap-8">
        <div className="min-w-0">
          <h1
            dir="auto"
            className="text-3xl leading-tight font-bold wrap-anywhere min-[904px]:text-4xl"
          >
            {task.title}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-gray-500">
            <span
              className={`rounded-full px-3 py-1 font-bold text-gray-950 ${statusBackground[task.status]}`}
            >
              <StatusLabel status={task.status} />
            </span>
            {task.dueDate ? (
              <DueBadge dueDate={task.dueDate} status={task.status} />
            ) : null}
          </p>

          <section className="mt-8">
            <h2 className="mb-4 text-2xl font-bold">Comments</h2>
            <CommentList taskId={task.id} comments={task.comments} />
            {task.canEdit ? <CommentForm taskId={task.id} /> : null}
          </section>
        </div>

        <div className="grid min-w-0 gap-5">
          {/* تغيير key يبدأ النموذج من جديد، فيظهر الموعد الذي حفظه شخص آخر */}
          {task.canEdit ? (
            <DueDateForm
              key={task.dueDate}
              taskId={task.id}
              dueDate={task.dueDate}
            />
          ) : null}
          <section className={`${panelClass} p-5`}>
            <h2 className="mb-4 text-xl font-bold">Activity</h2>
            <ActivityList activity={task.activity} />
          </section>
        </div>
      </div>
    </>
  );
}
