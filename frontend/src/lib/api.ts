// أساس كل طلب من المتصفح. العنوان /api يحوّله next.config.ts إلى الـ API،
// والمتصفح يرفق cookie الدخول تلقائيًا.

type FieldErrors = Record<string, string[]>;

// خطأ يحمل رسالة للمستخدم، ومعها أخطاء كل حقل إن وجدت
export class ApiError extends Error {
  constructor(
    message: string,
    readonly fieldErrors: FieldErrors = {},
    // true إن كان ما يعرضه المتصفح قديمًا، فيفيد طلب البيانات من جديد
    readonly outdated = false,
  ) {
    super(message);
  }
}

export async function send(path: string, method: string, body?: unknown) {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // لم يصل الطلب أصلًا، مثل انقطاع الإنترنت
    throw new ApiError("Could not reach the server. Check your connection.");
  }

  // fetch لا يعدّ 404 أو 500 خطأ، لذلك نفحص الحالة بأنفسنا.
  if (!response.ok) {
    throw await readError(response);
  }

  return response;
}

// يحوّل رد الخطأ إلى رسالة يفهمها المستخدم
async function readError(response: Response) {
  // شكل الرد: { detail: "..." } أو { errors: { Title: ["Enter a title."] } }
  const problem: { detail?: string; errors?: FieldErrors } | null =
    await response.json().catch(() => null);

  if (response.status === 400) {
    const fieldErrors = problem?.errors ?? {};
    const message = Object.values(fieldErrors).flat()[0];
    if (message) return new ApiError(message, fieldErrors);
  }

  if (response.status === 401) {
    return new ApiError(
      problem?.detail ?? "You are logged out. Refresh the page to log in.",
    );
  }

  // 403: دورك لا يسمح. 409: غيّرها شخص آخر قبلك.
  if (response.status === 403 || response.status === 409) {
    return new ApiError(
      problem?.detail ?? "You are not allowed to do this.",
      {},
      true,
    );
  }

  if (response.status === 404) {
    return new ApiError(
      "This item no longer exists. Refresh the page.",
      {},
      true,
    );
  }

  return new ApiError("Something went wrong. Please try again.");
}
