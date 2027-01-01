import { formatDate } from "../../lib/dates";
import type { CompletedWeek } from "../../types/completedWeek";
import { panelClass } from "../ui/styles";

const chartHeight = 160; // بالبكسل، لأعلى عمود

// رسم أعمدة بـ HTML فقط، دون مكتبة. الرقم فوق كل عمود يغني عن المحور.
export default function CompletedChart({ weeks }: { weeks: CompletedWeek[] }) {
  // 1 على الأقل حتى لا نقسم على صفر
  const max = Math.max(1, ...weeks.map((week) => week.count));

  return (
    <section className={`${panelClass} p-5 min-[904px]:p-6`}>
      <h2 className="mb-1 text-2xl font-bold">Tasks finished each week</h2>
      <p className="mb-6 text-base text-gray-500">
        Last 8 weeks, by the Sunday each week starts on.
      </p>
      <ol className="flex items-end">
        {weeks.map(({ weekStart, count }) => (
          <li
            key={weekStart}
            className="flex min-w-0 flex-1 flex-col items-center text-base"
          >
            <span className="mb-1 font-bold">
              {count}
              <span className="sr-only"> finished, week of </span>
            </span>
            <div
              className="w-4/5 max-w-10 rounded-t-[4px] bg-brand"
              style={{ height: (count / max) * chartHeight }}
            />
            <time
              dateTime={weekStart}
              className="w-full border-t border-gray-500/40 pt-2 text-center text-sm text-gray-500"
            >
              {/* على الجوال سطران دائمًا، فتبقى الأعمدة على خط واحد */}
              {formatDate(weekStart, { day: "numeric" })}{" "}
              <span className="max-[903px]:block">
                {formatDate(weekStart, { month: "short" })}
              </span>
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
}
