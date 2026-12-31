import Image from "next/image";
import Link from "next/link";

// الجزء الثابت حول الصفحة، ويبقى ظاهرًا أثناء تحميل المهام
export default function TasksLayout({ children }: LayoutProps<"/tasks">) {
  return (
    <>
      <header className="px-4 py-6 min-[904px]:px-10">
        <Link href="/" className="inline-block">
          <Image src="/images/logo-snap.png" alt="snap" width={84} height={27} />
        </Link>
      </header>
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <h1 className="mb-8 text-4xl font-bold">Tasks</h1>
        {children}
      </main>
    </>
  );
}
