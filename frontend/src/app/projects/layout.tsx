import { Suspense } from "react";
import AccountMenu from "../../components/auth/AccountMenu";
import LogoLink from "../../components/layout/LogoLink";

// الجزء الثابت حول صفحات المشاريع، ويبقى ظاهرًا أثناء التحميل
export default function ProjectsLayout({ children }: LayoutProps<"/projects">) {
  return (
    <>
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-4 py-4 min-[904px]:px-8">
        <LogoLink />
        {/* Suspense: لا تؤخر الصفحة إلى أن نعرف المستخدم */}
        <Suspense fallback={null}>
          <AccountMenu />
        </Suspense>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 pb-16 min-[904px]:px-8">
        {children}
      </main>
    </>
  );
}
