"use client";

import {
  HubConnectionBuilder,
  LogLevel,
  type HubConnection,
} from "@microsoft/signalr";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// محاولة بعد ثانية، ثم 2، ثم 4... وبحد أقصى 30 ثانية
function retryDelay(attempt: number) {
  return Math.min(1000 * 2 ** attempt, 30_000);
}

// يبقي اتصالًا مفتوحًا مع الـ API، ويحدّث الصفحة كلما تغيّر المشروع عند أي شخص.
export default function LiveUpdates({ projectId }: { projectId: number }) {
  const router = useRouter();
  const [paused, setPaused] = useState(false);

  // useEffect: للعمل مع شيء خارج React، مثل اتصال نفتحه ونغلقه
  useEffect(() => {
    let stopped = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const connection: HubConnection = new HubConnectionBuilder()
      .withUrl("/api/hub")
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: ({ previousRetryCount }) =>
          retryDelay(previousRetryCount),
      })
      .configureLogging(LogLevel.None) // نعرض الحالة للمستخدم بأنفسنا
      .build();

    async function join() {
      await connection.invoke("JoinProject", projectId);
      if (stopped) return;
      setPaused(false);
      router.refresh(); // ربما فاتنا تغيير قبل الانضمام أو أثناء الانقطاع
    }

    // إعادة الاتصال التلقائية لا تشمل أول محاولة، فنكررها بأنفسنا
    async function start(attempt: number) {
      try {
        await connection.start();
      } catch {
        if (stopped) return;
        setPaused(true);
        retryTimer = setTimeout(() => start(attempt + 1), retryDelay(attempt));
        return;
      }
      await join().catch(() => {}); // يُرفض من ليس عضوًا، والصفحة تعرض ذلك
    }

    connection.on("ProjectChanged", () => router.refresh());
    connection.onreconnecting(() => setPaused(true));
    connection.onreconnected(() => join().catch(() => {}));
    start(0);

    // React ينفذ هذه عند مغادرة المشروع، فلا تبقى اتصالات مفتوحة
    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      connection.stop();
    };
  }, [projectId, router]);

  return (
    <p role="status" className="text-base text-gray-500 not-empty:mb-4">
      {paused ? "Live updates are paused. Reconnecting..." : null}
    </p>
  );
}
