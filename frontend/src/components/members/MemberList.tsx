"use client";

import { useRouter } from "next/navigation";
import { changeRole, removeMember } from "../../lib/members";
import { useAction } from "../../lib/useAction";
import type { Member } from "../../types/member";
import type { InvitedRole } from "../../types/project";
import Avatar from "../ui/Avatar";
import { panelClass, quietButton } from "../ui/styles";
import RoleSelect from "./RoleSelect";

interface MemberListProps {
  projectId: number;
  members: Member[];
  isOwner: boolean;
}

export default function MemberList({
  projectId,
  members,
  isOwner,
}: MemberListProps) {
  return (
    <ul className={`${panelClass} divide-y divide-line`}>
      {members.map((member) => (
        <MemberRow
          key={member.userId}
          projectId={projectId}
          member={member}
          isOwner={isOwner}
        />
      ))}
    </ul>
  );
}

function MemberRow({
  projectId,
  member,
  isOwner,
}: {
  projectId: number;
  member: Member;
  isOwner: boolean;
}) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const { role } = member;

  // لا نحفظ القائمة في useState هنا. router.refresh() يطلبها من الخادم من جديد.
  function handleRole(newRole: InvitedRole) {
    return run(async () => {
      await changeRole(projectId, member.userId, newRole);
      router.refresh();
    });
  }

  function handleRemove() {
    const question = member.isYou
      ? "Leave this project? You will need a new invitation to come back."
      : `Remove ${member.email} from this project?`;
    if (!window.confirm(question)) return;

    return run(async () => {
      await removeMember(projectId, member.userId);
      if (member.isYou) {
        router.replace("/projects");
      }
      router.refresh();
    });
  }

  return (
    <li className="px-4 py-3.5 min-[904px]:px-5">
      <div
        className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${busy ? "opacity-60" : ""}`}
      >
        <span className="flex min-w-0 flex-1 basis-60 items-center gap-3">
          <Avatar email={member.email} />
          <span className="min-w-0 wrap-anywhere">
            {member.email}
            {member.isYou ? (
              <span className="text-gray-500"> (you)</span>
            ) : null}
          </span>
        </span>
        {isOwner && role !== "Owner" ? (
          <RoleSelect
            label={`Role of ${member.email}`}
            value={role}
            disabled={busy}
            onChange={handleRole}
          />
        ) : (
          <span className="text-base text-gray-500">{role}</span>
        )}
        {role !== "Owner" && (isOwner || member.isYou) ? (
          <button
            type="button"
            disabled={busy}
            aria-label={
              member.isYou ? "Leave project" : `Remove ${member.email}`
            }
            onClick={handleRemove}
            className={quietButton}
          >
            {member.isYou ? "Leave" : "Remove"}
          </button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
    </li>
  );
}
