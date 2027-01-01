"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { panelClass, primaryButton } from "../ui/styles";

export default function LoadError() {
  const router = useRouter();
  // يبقى pending صحيحًا إلى أن تصل الصفحة الجديدة
  const [pending, startTransition] = useTransition();

  return (
    <div className={`${panelClass} mx-auto max-w-xl p-8 text-center`}>
      <p role="alert">
        Could not load this page. Check your connection, then try again.
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => router.refresh())}
        className={`${primaryButton} mt-6`}
      >
        {pending ? "Loading..." : "Try again"}
      </button>
    </div>
  );
}
