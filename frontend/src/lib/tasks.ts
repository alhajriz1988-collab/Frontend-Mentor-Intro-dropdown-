import type { Task, TaskStatus } from "../types/task";
import { send } from "./api";

export async function createTask(
  projectId: number,
  title: string,
): Promise<Task> {
  const response = await send(`/api/projects/${projectId}/tasks`, "POST", {
    title,
  });
  return response.json();
}

export async function renameTask(id: number, title: string) {
  await send(`/api/tasks/${id}`, "PUT", { title });
}

export async function moveTask(id: number, status: TaskStatus, index: number) {
  await send(`/api/tasks/${id}/position`, "PUT", { status, index });
}

export async function deleteTask(id: number) {
  await send(`/api/tasks/${id}`, "DELETE");
}
