import { cookies } from "next/headers";
import type { User } from "../types/user";
import { apiUrl } from "./apiUrl";

// طلب من خادم Next.js إلى الـ API. يستخدم في Server Components فقط.
// الـ cookie وصل من المتصفح إلى Next.js، فنمرره بأنفسنا ليعرف الـ API المستخدم.
// ترجع null إن تعذر الوصول إلى الـ API.
export async function serverGet(path: string): Promise<Response | null> {
  const cookieHeader = (await cookies()).toString();
  try {
    // no-store: اطلب أحدث البيانات في كل زيارة
    return await fetch(`${apiUrl}${path}`, {
      cache: "no-store",
      headers: { Cookie: cookieHeader },
    });
  } catch {
    return null;
  }
}

// هل يطلب الخادم رمزًا لإنشاء حساب؟
export async function isSignupCodeRequired(): Promise<boolean> {
  const response = await serverGet("/api/auth/signup");
  return response?.ok ? (await response.json()).codeRequired : false;
}

// المستخدم الحالي، أو null إن لم يسجل الدخول
export async function getUser(): Promise<User | null> {
  const response = await serverGet("/api/auth/me");
  return response?.ok ? response.json() : null;
}
