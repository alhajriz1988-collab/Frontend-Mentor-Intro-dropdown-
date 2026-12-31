import type { Task } from "../types/task";

// هذه الدوال تعمل في المتصفح. العنوان /api يحوّله next.config.ts إلى الـ API.
async function send(path: string, method: string, body?: unknown) {
  const response = await fetch(`/api/tasks${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  // fetch لا يعدّ 404 أو 500 خطأ، لذلك نفحص الحالة بأنفسنا.
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response;
}

export async function createTask(title: string): Promise<Task> {
  const response = await send("", "POST", { title });
  return response.json();
}

export async function updateTask({ id, title, isDone }: Task) {
  await send(`/${id}`, "PUT", { title, isDone });
}

export async function deleteTask(id: number) {
  await send(`/${id}`, "DELETE");
}
