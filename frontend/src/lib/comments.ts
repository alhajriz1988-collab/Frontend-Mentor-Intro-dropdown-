import { send } from "./api";

export async function addComment(taskId: number, body: string) {
  await send(`/api/tasks/${taskId}/comments`, "POST", { body });
}

export async function deleteComment(taskId: number, id: number) {
  await send(`/api/tasks/${taskId}/comments/${id}`, "DELETE");
}
