import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import LoadError from "../../../../../components/layout/LoadError";
import ActivityList from "../../../../../components/task-details/ActivityList";
import CommentForm from "../../../../../components/task-details/CommentForm";
import CommentList from "../../../../../components/task-details/CommentList";
import DueDateForm from "../../../../../components/task-details/DueDateForm";
import DueBadge from "../../../../../components/tasks/DueBadge";
import { statusLabel } from "../../../../../lib/board";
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
    <div className="mx-auto max-w-2xl">
      <Link
        href={`/projects/${task.projectId}`}
        dir="auto"
        className="text-base text-gray-500 underline wrap-anywhere"
      >
        {task.projectName}
      </Link>
      <h1 dir="auto" className="mt-3 text-4xl font-bold wrap-anywhere">
        {task.title}
      </h1>
      <p className="mt-2 flex flex-wrap gap-x-4 text-gray-500">
        <span>{statusLabel(task.status)}</span>
        {task.dueDate ? (
          <DueBadge dueDate={task.dueDate} status={task.status} />
        ) : null}
      </p>
      {/* تغيير key يبدأ النموذج من جديد، فيظهر الموعد الذي حفظه شخص آخر */}
      {task.canEdit ? (
        <DueDateForm
          key={task.dueDate}
          taskId={task.id}
          dueDate={task.dueDate}
        />
      ) : null}

      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-bold">Comments</h2>
        <CommentList taskId={task.id} comments={task.comments} />
        {task.canEdit ? <CommentForm taskId={task.id} /> : null}
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-bold">Activity</h2>
        <ActivityList activity={task.activity} />
      </section>
    </div>
  );
}
