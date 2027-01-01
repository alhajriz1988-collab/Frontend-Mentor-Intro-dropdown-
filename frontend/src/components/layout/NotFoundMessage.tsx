import Link from "next/link";
import { panelClass, primaryButton } from "../ui/styles";

export default function NotFoundMessage({ heading }: { heading: string }) {
  return (
    <div className={`${panelClass} mx-auto max-w-xl p-8 text-center`}>
      <h1 className="mb-3 text-3xl font-bold">{heading}</h1>
      <p className="text-gray-500">It may have been deleted.</p>
      <Link href="/projects" className={`${primaryButton} mt-6`}>
        Go to your projects
      </Link>
    </div>
  );
}
