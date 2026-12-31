"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createProject, deleteProject } from "../../lib/projects";
import type { Project } from "../../types/project";
import AddForm from "../forms/AddForm";
import ProjectRow from "./ProjectRow";

export default function ProjectList({
  initialProjects,
}: {
  initialProjects: Project[];
}) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);

  async function handleAdd(name: string) {
    const project = await createProject(name);
    setProjects((current) => [...current, project]);
    router.refresh();
  }

  async function handleDelete(id: number) {
    await deleteProject(id);
    setProjects((current) => current.filter((project) => project.id !== id));
    router.refresh();
  }

  return (
    <>
      <AddForm
        label="New project name"
        placeholder="Name your project"
        onAdd={handleAdd}
      />
      {projects.length === 0 ? (
        <p className="mt-8 text-gray-500">
          No projects yet. Add one to start planning tasks.
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {projects.map((project) => (
            <ProjectRow
              key={project.id}
              project={project}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </>
  );
}
