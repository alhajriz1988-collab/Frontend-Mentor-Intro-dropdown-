import Link from "next/link";
import { useState } from "react";
import { errorMessage } from "../../lib/errorMessage";
import type { Project } from "../../types/project";
import Icon from "../ui/Icon";
import ProgressBar from "../ui/ProgressBar";
import { iconButton, panelClass } from "../ui/styles";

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
    <li className={`${panelClass} relative flex flex-col p-5 hover:border-brand`}>
      <div className={`flex flex-1 flex-col ${busy ? "opacity-60" : ""}`}>
        <div className="mb-6 flex items-start gap-3">
          {/* after يمد الرابط على البطاقة كلها، فيكبر مكان الضغط */}
          <Link
            href={`/projects/${project.id}`}
            dir="auto"
            className="min-w-0 flex-1 text-xl leading-snug font-bold wrap-anywhere after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-3 focus-visible:after:outline-gray-950"
          >
            {project.name}
          </Link>
          {project.role === "Owner" ? (
            <button
              type="button"
              aria-label={`Delete ${project.name}`}
              disabled={busy}
              onClick={handleDelete}
              className={`${iconButton} relative -mt-1 -mr-2`}
            >
              <Icon name="trash" />
            </button>
          ) : (
            <span className="shrink-0 rounded-full bg-brand-soft px-3 py-0.5 text-base">
              {project.role}
            </span>
          )}
        </div>
        <div className="mt-auto">
          <p className="mb-2 text-base text-gray-500">
            {project.taskCount === 0
              ? "No tasks"
              : `${project.doneCount} of ${project.taskCount} done`}
          </p>
          <ProgressBar
            label={`Tasks done in ${project.name}`}
            done={project.doneCount}
            total={project.taskCount}
          />
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
    </li>
  );
}
