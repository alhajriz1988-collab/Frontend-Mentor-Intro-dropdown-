import Link from "next/link";

// يظهر عندما تستدعي الصفحة notFound()
export default function ProjectNotFound() {
  return (
    <>
      <h1 className="mb-4 text-4xl font-bold">Project not found</h1>
      <p className="text-gray-500">
        It may have been deleted.{" "}
        <Link href="/projects" className="text-gray-950 underline">
          Go to your projects
        </Link>
      </p>
    </>
  );
}
