import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import LoadError from "../../../../components/layout/LoadError";
import InviteSection from "../../../../components/members/InviteSection";
import MemberList from "../../../../components/members/MemberList";
import ProjectHeader from "../../../../components/projects/ProjectHeader";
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
    <>
      <ProjectHeader id={project.id} name={project.name} current="members" />
      <div className="grid items-start gap-8 min-[904px]:grid-cols-[3fr_2fr]">
        <section>
          <h2 className="mb-4 text-2xl font-bold">People</h2>
          <MemberList
            projectId={project.id}
            members={members}
            isOwner={isOwner}
          />
        </section>
        {isOwner ? (
          <InviteSection projectId={project.id} invitations={invitations} />
        ) : null}
      </div>
    </>
  );
}
