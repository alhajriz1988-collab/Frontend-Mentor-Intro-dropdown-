"use client";

import { useRouter } from "next/navigation";
import { acceptInvitation } from "../../lib/members";
import { useAction } from "../../lib/useAction";

export default function JoinButton({ token }: { token: string }) {
  const router = useRouter();
  const { busy, error, run } = useAction();

  function handleJoin() {
    return run(async () => {
      const { projectId } = await acceptInvitation(token);
      router.replace(`/projects/${projectId}`);
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={handleJoin}
        className="learn-more h-12 rounded-[10px] px-6 disabled:opacity-60"
      >
        {busy ? "Joining..." : "Join project"}
      </button>
      {error ? (
        <p role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
    </>
  );
}
