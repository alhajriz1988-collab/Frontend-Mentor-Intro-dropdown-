// يعرضه Next.js تلقائيًا إلى أن تجلب page.tsx بياناتها
export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-2xl">
      <span className="sr-only">Loading...</span>
      <div className="flex animate-pulse flex-col gap-3" aria-hidden="true">
        <div className="mb-5 h-10 w-48 rounded-[10px] bg-gray-500/15" />
        <div className="mb-5 h-12 rounded-[10px] bg-gray-500/15" />
        <div className="h-[59px] rounded-[10px] bg-gray-500/15" />
        <div className="h-[59px] rounded-[10px] bg-gray-500/15" />
        <div className="h-[59px] rounded-[10px] bg-gray-500/15" />
      </div>
    </div>
  );
}
