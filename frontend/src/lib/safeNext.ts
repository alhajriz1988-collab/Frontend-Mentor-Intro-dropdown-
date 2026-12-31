export const defaultPage = "/projects";

// إلى أين نذهب بعد تسجيل الدخول؟
// القيمة تأتي من عنوان الصفحة، فقد يكتبها أي شخص: ‎/login?next=https://evil.com
// لذلك نقبل روابط الدعوات فقط، وأي شيء آخر يذهب إلى المشاريع.
export function safeNext(next: string | string[] | undefined) {
  return typeof next === "string" && /^\/invite\/[\w-]+$/.test(next)
    ? next
    : defaultPage;
}
