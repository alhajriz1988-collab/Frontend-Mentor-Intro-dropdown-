"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createInvitation, revokeInvitation } from "../../lib/members";
import { useAction } from "../../lib/useAction";
import type { Invitation } from "../../types/member";
import type { InvitedRole } from "../../types/project";
import {
  fieldClass,
  panelClass,
  quietButton,
  smallPrimaryButton,
} from "../ui/styles";
import RoleSelect from "./RoleSelect";

interface InviteSectionProps {
  projectId: number;
  invitations: Invitation[];
}

// en-GB مع UTC ليتطابق النص على الخادم وفي المتصفح
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export default function InviteSection({
  projectId,
  invitations,
}: InviteSectionProps) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const [role, setRole] = useState<InvitedRole>("Member");
  const [created, setCreated] = useState<{ id: number; link: string } | null>(
    null,
  );
  const [copied, setCopied] = useState(false);

  function handleCreate() {
    return run(async () => {
      const { id, token } = await createInvitation(projectId, role);
      setCreated({ id, link: `${window.location.origin}/invite/${token}` });
      setCopied(false);
      router.refresh();
    });
  }

  function handleCopy(link: string) {
    return run(async () => {
      try {
        await navigator.clipboard.writeText(link);
      } catch {
        throw new Error("Could not copy. Select the link and copy it yourself.");
      }
      setCopied(true);
    });
  }

  function handleRevoke(id: number) {
    return run(async () => {
      await revokeInvitation(projectId, id);
      setCreated((current) => (current?.id === id ? null : current));
      router.refresh();
    });
  }

  return (
    <section className={`${panelClass} p-5 min-[904px]:p-6`}>
      <h2 className="mb-2 text-2xl font-bold">Invite someone</h2>
      <p className="mb-5 text-base text-gray-500">
        Members can change tasks. Viewers can only look. Each link works for
        one person and expires after 7 days.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <RoleSelect
          label="Role for the new person"
          value={role}
          disabled={busy}
          onChange={setRole}
        />
        <button
          type="button"
          disabled={busy}
          onClick={handleCreate}
          className={smallPrimaryButton}
        >
          Create link
        </button>
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}

      {created ? (
        <div className="mt-5">
          <p className="mb-2 text-base">
            Copy this link now. It is not shown again.
          </p>
          <div className="flex gap-3">
            <input
              readOnly
              value={created.link}
              aria-label="Invitation link"
              onFocus={(event) => event.target.select()}
              className={`${fieldClass} h-10 min-w-0 flex-1 px-3 text-base`}
            />
            <button
              type="button"
              onClick={() => handleCopy(created.link)}
              className={quietButton}
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      ) : null}

      {invitations.length > 0 ? (
        <>
          <h3 className="mt-8 mb-3 text-base font-bold">Unused links</h3>
          <ul className="divide-y divide-line">
            {invitations.map((invitation) => (
              <li
                key={invitation.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-base last:pb-0"
              >
                <span>{invitation.role}</span>
                <span className="flex-1 text-gray-500">
                  Expires {dateFormat.format(new Date(invitation.expiresAt))}
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRevoke(invitation.id)}
                  className={quietButton}
                >
                  Cancel link
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
