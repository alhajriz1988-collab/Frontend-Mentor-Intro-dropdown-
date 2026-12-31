// يعرضه Next.js تلقائيًا إلى أن تنتهي page.tsx من جلب المهام
export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Loading tasks...</span>
      <div className="flex animate-pulse flex-col gap-3" aria-hidden="true">
        <div className="mb-5 h-12 rounded-[10px] bg-gray-500/15" />
        <div className="h-[59px] rounded-[10px] bg-gray-500/15" />
        <div className="h-[59px] rounded-[10px] bg-gray-500/15" />
        <div className="h-[59px] rounded-[10px] bg-gray-500/15" />
      </div>
    </div>
  );
}
