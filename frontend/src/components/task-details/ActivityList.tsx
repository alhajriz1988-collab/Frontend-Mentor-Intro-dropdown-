import { statusLabel } from "../../lib/board";
import { formatDate } from "../../lib/dates";
import type { Activity } from "../../types/taskDetails";
import LocalTime from "./LocalTime";

export default function ActivityList({ activity }: { activity: Activity[] }) {
  // المهام القديمة أُنشئت قبل وجود السجل
  if (activity.length === 0) {
    return <p className="text-gray-500">Nothing recorded yet.</p>;
  }

  return (
    <ul className="flex flex-col gap-3 text-base">
      {activity.map((item) => (
        <li key={item.id} className="wrap-anywhere">
          <span className="font-bold">{item.actor}</span> {describe(item)}{" "}
          <span className="text-gray-500">
            <LocalTime value={item.createdAt} />
          </span>
        </li>
      ))}
    </ul>
  );
}

// الـ API يحفظ ما حدث، والواجهة تختار الكلمات
function describe(item: Activity) {
  switch (item.type) {
    case "Created":
      return "created this task";
    case "Renamed":
      return (
        <>
          renamed it from “<bdi>{item.oldValue}</bdi>” to “
          <bdi>{item.newValue}</bdi>”
        </>
      );
    case "Moved":
      return `moved it from ${statusLabel(item.oldValue)} to ${statusLabel(item.newValue)}`;
    case "DueDateChanged":
      if (!item.newValue) return "removed the due date";
      return item.oldValue
        ? `changed the due date from ${formatDate(item.oldValue)} to ${formatDate(item.newValue)}`
        : `set the due date to ${formatDate(item.newValue)}`;
  }
}
