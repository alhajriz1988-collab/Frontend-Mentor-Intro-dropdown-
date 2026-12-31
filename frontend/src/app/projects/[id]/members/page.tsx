import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import LoadError from "../../../../components/layout/LoadError";
import InviteSection from "../../../../components/members/InviteSection";
import MemberList from "../../../../components/members/MemberList";
import { serverGet } from "../../../../lib/serverApi";
import type { Invitation, Member } from "../../../../types/member";
import type { Project } from "../../../../types/project";

export const metadata: Metadata = { title: "Members | Snap" };

export default async function MembersPage({
  params,
}: PageProps<"/projects/[id]/members">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const [projectResponse, membersResponse] = await Promise.all([
    serverGet(`/api/projects/${id}`),
    serverGet(`/api/projects/${id}/members`),
  ]);

  if (projectResponse?.status === 401) {
    redirect("/login");
  }

  if (projectResponse?.status === 404) {
    notFound();
  }

  if (!projectResponse?.ok || !membersResponse?.ok) {
    return <LoadError />;
  }

  const project: Project = await projectResponse.json();
  const members: Member[] = await membersResponse.json();
  const isOwner = project.role === "Owner";

  // الدعوات للمالك فقط، والـ API يرفض طلب غيره
  let invitations: Invitation[] = [];
  if (isOwner) {
    const response = await serverGet(`/api/projects/${id}/invitations`);
    if (!response?.ok) {
      return <LoadError />;
    }
    invitations = await response.json();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href={`/projects/${project.id}`}
        dir="auto"
        className="text-base text-gray-500 underline wrap-anywhere"
      >
        {project.name}
      </Link>
      <h1 className="mt-3 mb-8 text-4xl font-bold">Members</h1>
      <MemberList projectId={project.id} members={members} isOwner={isOwner} />
      {isOwner ? (
        <InviteSection projectId={project.id} invitations={invitations} />
      ) : null}
    </div>
  );
}
