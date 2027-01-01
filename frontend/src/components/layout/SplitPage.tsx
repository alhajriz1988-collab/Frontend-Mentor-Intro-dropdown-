import type { ReactNode } from "react";
import { PosterShapes } from "../ui/Shapes";
import LogoLink from "./LogoLink";

// صفحات الدخول والتسجيل والدعوة: المحتوى في جهة، والرسمة في الأخرى
export default function SplitPage({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh min-[904px]:grid-cols-2">
      <div className="flex flex-col">
        <header className="px-4 py-6 min-[904px]:px-10">
          <LogoLink />
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-6 pb-16 min-[904px]:justify-center">
          {children}
        </main>
      </div>
      <PosterShapes className="sticky top-0 hidden h-dvh w-full min-[904px]:block" />
    </div>
  );
}
