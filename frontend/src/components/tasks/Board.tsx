"use client";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { ApiError } from "../../lib/api";
import { columns, columnTasks, placeTask } from "../../lib/board";
import { errorMessage } from "../../lib/errorMessage";
import {
  createTask,
  deleteTask,
  moveTask,
  renameTask,
} from "../../lib/tasks";
import type { Task, TaskStatus } from "../../types/task";
import AddForm from "../forms/AddForm";
import BoardColumn from "./BoardColumn";
import { cardClass } from "./TaskCard";

interface BoardProps {
  projectId: number;
  initialTasks: Task[];
  canEdit: boolean;
}

// بالفأرة: ما تحت المؤشر. بلوحة المفاتيح لا يوجد مؤشر، فنأخذ الأقرب.
const detectCollision: CollisionDetection = (args) => {
  const underPointer = pointerWithin(args);
  return underPointer.length > 0 ? underPointer : closestCorners(args);
};

// canEdit يخفي الأدوات فقط. المنع الفعلي في الـ API.
export default function Board({
  projectId,
  initialTasks,
  canEdit,
}: BoardProps) {
  const router = useRouter();
  const dndId = useId();
  const [tasks, setTasks] = useState(initialTasks);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [beforeDrag, setBeforeDrag] = useState(initialTasks);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // router.refresh() يأتي بقائمة جديدة من الخادم، فننسخها إلى اللوحة.
  // أثناء السحب ننتظر حتى لا تتحرك البطاقات تحت يد المستخدم، وأثناء الحفظ
  // نتجاهلها لأنها قد تسبق النقلة، وبعد الحفظ تأتي قائمة أحدث.
  const [seenTasks, setSeenTasks] = useState(initialTasks);
  if (initialTasks !== seenTasks && activeId === null) {
    setSeenTasks(initialTasks);
    if (!saving) setTasks(initialTasks);
  }

  const sensors = useSensors(
    // المسافة والمهلة تميّزان السحب عن النقر وعن تمرير الصفحة
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const activeTask = tasks.find((task) => task.id === activeId);

  // ما تحت البطاقة المسحوبة إما عمود (نص) أو مهمة (رقم). نحوّله إلى عمود ومكان.
  function findTarget(overId: UniqueIdentifier) {
    const column = columns.find(({ status }) => status === overId);
    if (column) {
      return {
        status: column.status,
        index: columnTasks(tasks, column.status).length,
      };
    }

    const overTask = tasks.find((task) => task.id === overId);
    if (!overTask) return null;

    return {
      status: overTask.status,
      index: columnTasks(tasks, overTask.status).indexOf(overTask),
    };
  }

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(Number(active.id));
    setBeforeDrag(tasks); // نسخة نرجع إليها إن أُلغي السحب أو فشل الحفظ
    setError("");
  }

  // أثناء السحب: ننقل البطاقة إلى العمود الجديد ليظهر مكانها
  function handleDragOver({ active, over }: DragOverEvent) {
    const target = over && findTarget(over.id);
    const task = tasks.find(({ id }) => id === active.id);
    if (!target || !task || target.status === task.status) return;

    setTasks(placeTask(tasks, task.id, target.status, target.index));
  }

  // عند الإفلات: نثبّت المكان النهائي ثم نحفظه
  async function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    const target = over && findTarget(over.id);
    if (!target) {
      setTasks(beforeDrag);
      return;
    }

    const id = Number(active.id);
    const moved = placeTask(tasks, id, target.status, target.index);
    const index = columnTasks(moved, target.status).findIndex(
      (task) => task.id === id,
    );

    const old = beforeDrag.find((task) => task.id === id);
    if (!old) return;
    const oldIndex = columnTasks(beforeDrag, old.status).indexOf(old);
    if (old.status === target.status && oldIndex === index) {
      setTasks(beforeDrag);
      return;
    }

    setTasks(moved); // نعرض النتيجة فورًا دون انتظار الخادم
    setSaving(true);
    try {
      await moveTask(id, target.status, index);
      router.refresh();
    } catch (error) {
      // نعيد هذه المهمة وحدها، فقد تكون أُضيفت مهام أثناء الحفظ
      setTasks((current) => placeTask(current, id, old.status, oldIndex));
      setError(errorMessage(error));
      refreshIfOutdated(error);
    } finally {
      setSaving(false);
    }
  }

  // لا نحدّث بعد كل فشل: إن كان الخادم متوقفًا فستختفي اللوحة وما كتبه المستخدم
  function refreshIfOutdated(error: unknown) {
    if (error instanceof ApiError && error.outdated) {
      router.refresh();
    }
  }

  function handleDragCancel() {
    setActiveId(null);
    setTasks(beforeDrag);
  }

  // بعد كل تغيير نستدعي router.refresh() ليمسح المتصفح نسخه القديمة من الصفحات،
  // وإلا عرضت صفحة المشاريع عددًا قديمًا عند الرجوع إليها.
  async function handleAdd(title: string) {
    const task = await createTask(projectId, title);
    // قد يصل التحديث المباشر قبل رد الإضافة، فلا نضيف المهمة مرتين
    setTasks((current) =>
      current.some(({ id }) => id === task.id) ? current : [...current, task],
    );
    router.refresh();
  }

  async function handleRename(task: Task, title: string) {
    try {
      await renameTask(task.id, title, task.title);
      setTasks((current) =>
        current.map((other) =>
          other.id === task.id ? { ...other, title } : other,
        ),
      );
      router.refresh();
    } catch (error) {
      refreshIfOutdated(error); // إن غيّره شخص آخر، نجلب عنوانه الجديد
      throw error; // البطاقة تعرض الرسالة
    }
  }

  // من القائمة ⋯: تنتقل المهمة إلى آخر العمود، دون سحب عبر الشاشة على الجوال
  async function handleMove(task: Task, status: TaskStatus) {
    const index = columnTasks(tasks, status).length;
    try {
      await moveTask(task.id, status, index);
      setTasks((current) => placeTask(current, task.id, status, index));
      router.refresh();
    } catch (error) {
      refreshIfOutdated(error);
      throw error; // البطاقة تعرض الرسالة
    }
  }

  async function handleDelete(id: number) {
    await deleteTask(id);
    setTasks((current) => current.filter((task) => task.id !== id));
    router.refresh();
  }

  // ما يسمعه مستخدم قارئ الشاشة أثناء النقل
  function describe(id: UniqueIdentifier) {
    return tasks.find((task) => task.id === id)?.title ?? "task";
  }

  function describeTarget(overId: UniqueIdentifier | undefined) {
    const target = overId === undefined ? null : findTarget(overId);
    const column = columns.find(({ status }) => status === target?.status);
    return target && column
      ? `${column.label}, position ${target.index + 1}`
      : "no column";
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${describe(active.id)}.`,
    onDragOver: ({ active, over }) =>
      `${describe(active.id)} is over ${describeTarget(over?.id)}.`,
    onDragEnd: ({ active, over }) =>
      `${describe(active.id)} was dropped in ${describeTarget(over?.id)}.`,
    onDragCancel: ({ active }) =>
      `Move cancelled. ${describe(active.id)} was returned.`,
  };

  return (
    <>
      {canEdit ? (
        <div className="max-w-2xl">
          <AddForm
            label="New task title"
            placeholder="Write a task"
            button="Add task"
            onAdd={handleAdd}
          />
        </div>
      ) : (
        <p className="text-gray-500">You can view this project only.</p>
      )}

      {error ? (
        <p role="alert" className="mt-4 text-base text-red-700">
          The task was not moved. {error}
        </p>
      ) : null}

      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={detectCollision}
        accessibility={{ announcements }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="mt-6 grid items-start gap-4 min-[904px]:grid-cols-3">
          {columns.map(({ status }) => (
            <BoardColumn
              key={status}
              projectId={projectId}
              status={status}
              tasks={columnTasks(tasks, status)}
              canEdit={canEdit}
              locked={saving}
              onRename={handleRename}
              onMove={handleMove}
              onDelete={handleDelete}
            />
          ))}
        </div>
        {/* النسخة التي تتبع المؤشر أثناء السحب */}
        <DragOverlay>
          {activeTask ? (
            <div dir="auto" className={`${cardClass} cursor-grabbing`}>
              {activeTask.title}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </>
  );
}
