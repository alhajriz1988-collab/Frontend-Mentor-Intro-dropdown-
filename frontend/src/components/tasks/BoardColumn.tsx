import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useId } from "react";
import type { Task, TaskStatus } from "../../types/task";
import StatusLabel, { statusBackground } from "./StatusLabel";
import TaskCard from "./TaskCard";

interface BoardColumnProps {
  projectId: number;
  status: TaskStatus;
  tasks: Task[];
  canEdit: boolean;
  locked: boolean;
  onRename: (task: Task, title: string) => Promise<void>;
  onMove: (task: Task, status: TaskStatus) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export default function BoardColumn({
  projectId,
  status,
  tasks,
  canEdit,
  locked,
  onRename,
  onMove,
  onDelete,
}: BoardColumnProps) {
  const headingId = useId();
  // يجعل العمود نفسه مكانًا للإفلات، حتى وهو فارغ
  const { setNodeRef } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className={`rounded-2xl p-3 min-[904px]:p-4 ${statusBackground[status]}`}
    >
      <h2
        id={headingId}
        className="mb-3 flex items-center justify-between px-1 text-base font-bold"
      >
        <StatusLabel status={status} />{" "}
        <span className="rounded-full bg-white px-2.5 font-medium">
          {tasks.length}
        </span>
      </h2>
      <SortableContext items={tasks} strategy={verticalListSortingStrategy}>
        <ul className="flex min-h-24 flex-col gap-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              projectId={projectId}
              task={task}
              canEdit={canEdit}
              locked={locked}
              onRename={onRename}
              onMove={onMove}
              onDelete={onDelete}
            />
          ))}
        </ul>
        {/* خارج القائمة، فلا يُحسب بندًا فيها */}
        {tasks.length === 0 ? (
          <p className="-mt-16 mb-8 text-center text-base text-gray-500">
            No tasks here
          </p>
        ) : null}
      </SortableContext>
    </section>
  );
}
