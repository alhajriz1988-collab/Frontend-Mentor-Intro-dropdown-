import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoadError from "../../components/layout/LoadError";
import ProjectList from "../../components/projects/ProjectList";
import { serverGet } from "../../lib/serverApi";
import type { Project } from "../../types/project";

export const metadata: Metadata = { title: "Projects | Snap" };

export default async function ProjectsPage() {
  const response = await serverGet("/api/projects");

  if (response?.status === 401) {
    redirect("/login");
  }

  if (!response?.ok) {
    return <LoadError />;
  }

  const projects: Project[] = await response.json();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-8 text-4xl font-bold">Projects</h1>
      <ProjectList initialProjects={projects} />
    </div>
  );
}
