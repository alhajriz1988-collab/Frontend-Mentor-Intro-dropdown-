"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { addComment } from "../../lib/comments";
import { useAction } from "../../lib/useAction";

export default function CommentForm({ taskId }: { taskId: number }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const [body, setBody] = useState("");
  const errorId = useId();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    return run(async () => {
      await addComment(taskId, body);
      setBody(""); // لا نصل هنا إن فشل الإرسال، فيبقى ما كتبه المستخدم
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5">
      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        aria-label="New comment"
        aria-invalid={error !== ""}
        aria-describedby={error ? errorId : undefined}
        placeholder="Write a comment"
        dir="auto"
        rows={3}
        readOnly={busy}
        className="block w-full rounded-[10px] border border-gray-500 bg-white px-4 py-3 aria-invalid:border-red-700"
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={busy}
        className="learn-more mt-3 h-12 rounded-[10px] px-6 font-bold disabled:opacity-60"
      >
        {busy ? "Sending..." : "Comment"}
      </button>
    </form>
  );
}
