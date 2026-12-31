import type { Project } from "../types/project";
import { send } from "./api";

export async function createProject(name: string): Promise<Project> {
  const response = await send("/api/projects", "POST", { name });
  return response.json();
}

export async function deleteProject(id: number) {
  await send(`/api/projects/${id}`, "DELETE");
}
