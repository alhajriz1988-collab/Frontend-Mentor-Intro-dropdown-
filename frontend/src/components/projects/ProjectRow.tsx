import Link from "next/link";
import { useState } from "react";
import { errorMessage } from "../../lib/errorMessage";
import type { Project } from "../../types/project";

interface ProjectRowProps {
  project: Project;
  onDelete: (id: number) => Promise<void>;
}

export default function ProjectRow({ project, onDelete }: ProjectRowProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    // حذف المشروع يحذف مهامه ولا يمكن التراجع عنه، لذلك نسأل أولًا
    if (!window.confirm(`Delete "${project.name}" and all its tasks?`)) return;

    setBusy(true);
    setError("");
    try {
      await onDelete(project.id);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-[10px] bg-white p-4 shadow-[0_2px_8px_rgb(20_20_20/0.08)]">
      <div className={`flex items-center gap-4 ${busy ? "opacity-60" : ""}`}>
        <Link
          href={`/projects/${project.id}`}
          dir="auto"
          className="min-w-0 flex-1 font-bold wrap-anywhere hover:underline"
        >
          {project.name}
        </Link>
        <span className="shrink-0 text-base text-gray-500">
          {project.taskCount === 0
            ? "No tasks"
            : `${project.doneCount} of ${project.taskCount} done`}
        </span>
        {project.role === "Owner" ? (
          <button
            type="button"
            aria-label={`Delete ${project.name}`}
            disabled={busy}
            onClick={handleDelete}
          >
            Delete
          </button>
        ) : (
          <span className="shrink-0 text-base text-gray-500">
            {project.role}
          </span>
        )}
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
    </li>
  );
}
