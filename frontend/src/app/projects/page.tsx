import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoadError from "../../components/layout/LoadError";
import ProjectList from "../../components/projects/ProjectList";
import Banner, { bannerTitle } from "../../components/ui/Banner";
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
    <>
      <Banner>
        <h1 className={`${bannerTitle} py-8 min-[904px]:py-14`}>Projects</h1>
      </Banner>
      <ProjectList initialProjects={projects} />
    </>
  );
}
