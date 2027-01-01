import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import LoadError from "../../../components/layout/LoadError";
import SplitPage from "../../../components/layout/SplitPage";
import JoinButton from "../../../components/members/JoinButton";
import { serverGet } from "../../../lib/serverApi";
import type { InvitedRole } from "../../../types/project";

export const metadata: Metadata = {
  title: "Invitation | Snap",
  referrer: "no-referrer", // الرابط سري، فلا نرسله إلى مواقع أخرى
};

export default async function InvitePage({
  params,
}: PageProps<"/invite/[token]">) {
  const { token } = await params;

  return (
    <SplitPage>
      <Invitation token={token} />
    </SplitPage>
  );
}

async function Invitation({ token }: { token: string }) {
  const response = /^[\w-]+$/.test(token)
    ? await serverGet(`/api/invitations/${token}`)
    : new Response(null, { status: 404 });

  // يسجل الدخول أو ينشئ حسابًا، ثم يعود إلى هذه الدعوة
  if (response?.status === 401) {
    redirect(`/register?next=/invite/${token}`);
  }

  if (response?.status === 404) {
    return (
      <>
        <h1 className="mb-4 text-4xl font-bold">This link does not work</h1>
        <p className="text-gray-500">
          It may have been used, cancelled or expired. Ask for a new one, or{" "}
          <Link href="/projects" className="font-bold text-brand underline underline-offset-4">
            go to your projects
          </Link>
          .
        </p>
      </>
    );
  }

  if (!response?.ok) {
    return <LoadError />;
  }

  const invitation: { projectName: string; role: InvitedRole } =
    await response.json();

  return (
    <>
      <h1 className="mb-4 text-4xl font-bold wrap-anywhere">
        Join <bdi>{invitation.projectName}</bdi>
      </h1>
      <p className="mb-8 text-gray-500">
        {invitation.role === "Viewer"
          ? "You will be able to view its tasks."
          : "You will be able to view and change its tasks."}
      </p>
      <JoinButton token={token} />
    </>
  );
}
