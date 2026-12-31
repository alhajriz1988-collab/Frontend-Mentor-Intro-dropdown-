import type { Task } from "../types/task";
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

export async function updateTask({ id, title, isDone }: Task) {
  await send(`/api/tasks/${id}`, "PUT", { title, isDone });
}

export async function deleteTask(id: number) {
  await send(`/api/tasks/${id}`, "DELETE");
}
