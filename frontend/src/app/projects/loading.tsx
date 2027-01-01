// يعرضه Next.js تلقائيًا إلى أن تجلب page.tsx بياناتها
export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Loading...</span>
      <div className="animate-pulse" aria-hidden="true">
        <div className="mb-8 h-[9.5rem] rounded-2xl bg-brand-soft" />
        <div className="grid gap-5 min-[904px]:grid-cols-3">
          <div className="h-32 rounded-2xl bg-gray-500/10" />
          <div className="h-32 rounded-2xl bg-gray-500/10" />
          <div className="h-32 rounded-2xl bg-gray-500/10" />
        </div>
      </div>
    </div>
  );
}
