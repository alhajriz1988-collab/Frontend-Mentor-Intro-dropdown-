import { Suspense } from "react";
import AccountMenu from "../../components/auth/AccountMenu";
import LogoLink from "../../components/layout/LogoLink";

// الجزء الثابت حول الصفحة، ويبقى ظاهرًا أثناء تحميل المهام
export default function TasksLayout({ children }: LayoutProps<"/tasks">) {
  return (
    <>
      <header className="flex items-center justify-between gap-6 px-4 py-6 min-[904px]:px-10">
        <LogoLink />
        {/* Suspense: لا تؤخر الصفحة إلى أن نعرف المستخدم */}
        <Suspense fallback={null}>
          <AccountMenu />
        </Suspense>
      </header>
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <h1 className="mb-8 text-4xl font-bold">Tasks</h1>
        {children}
      </main>
    </>
  );
}
