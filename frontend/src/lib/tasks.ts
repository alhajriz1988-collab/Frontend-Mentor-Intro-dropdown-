import type { Task } from "../types/task";

// يحوّل رد الخطأ إلى رسالة يفهمها المستخدم
async function readError(response: Response) {
  if (response.status === 404) {
    return "This task no longer exists. Refresh the page.";
  }

  if (response.status === 400) {
    // شكل رد التحقق: { errors: { Title: ["Enter a title."] } }
    const problem: { errors?: Record<string, string[]> } | null = await response
      .json()
      .catch(() => null);
    const message = Object.values(problem?.errors ?? {}).flat()[0];
    if (message) return message;
  }

  return "Something went wrong. Please try again.";
}

// هذه الدوال تعمل في المتصفح. العنوان /api يحوّله next.config.ts إلى الـ API.
async function send(path: string, method: string, body?: unknown) {
  let response: Response;
  try {
    response = await fetch(`/api/tasks${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // لم يصل الطلب أصلًا، مثل انقطاع الإنترنت
    throw new Error("Could not reach the server. Check your connection.");
  }

  // fetch لا يعدّ 404 أو 500 خطأ، لذلك نفحص الحالة بأنفسنا.
  if (!response.ok) {
    throw new Error(await readError(response));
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
