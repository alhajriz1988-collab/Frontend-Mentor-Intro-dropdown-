"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { addComment } from "../../lib/comments";
import { useAction } from "../../lib/useAction";
import { fieldClass, primaryButton } from "../ui/styles";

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
        className={`${fieldClass} block w-full px-4 py-3`}
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={busy}
        className={`${primaryButton} mt-3`}
      >
        {busy ? "Sending..." : "Comment"}
      </button>
    </form>
  );
}
