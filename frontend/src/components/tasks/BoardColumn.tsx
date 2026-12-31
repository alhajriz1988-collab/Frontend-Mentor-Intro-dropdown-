import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useId } from "react";
import type { Task, TaskStatus } from "../../types/task";
import TaskCard from "./TaskCard";

interface BoardColumnProps {
  projectId: number;
  status: TaskStatus;
  label: string;
  tasks: Task[];
  canEdit: boolean;
  locked: boolean;
  onRename: (task: Task, title: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export default function BoardColumn({
  projectId,
  status,
  label,
  tasks,
  canEdit,
  locked,
  onRename,
  onDelete,
}: BoardColumnProps) {
  const headingId = useId();
  // يجعل العمود نفسه مكانًا للإفلات، حتى وهو فارغ
  const { setNodeRef } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      className="rounded-[10px] bg-gray-500/10 p-4"
    >
      <h2 id={headingId} className="mb-4 text-base font-bold">
        {label}{" "}
        <span className="font-medium text-gray-500">{tasks.length}</span>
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
              onDelete={onDelete}
            />
          ))}
        </ul>
      </SortableContext>
    </section>
  );
}
