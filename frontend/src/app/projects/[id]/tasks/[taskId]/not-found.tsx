import Link from "next/link";

// أقرب not-found.tsx هو الذي يظهر، فلصفحة المهمة رسالتها
export default function TaskNotFound() {
  return (
    <>
      <h1 className="mb-4 text-4xl font-bold">Task not found</h1>
      <p className="text-gray-500">
        It may have been deleted.{" "}
        <Link href="/projects" className="text-gray-950 underline">
          Go to your projects
        </Link>
      </p>
    </>
  );
}
