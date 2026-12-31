"use client";

import { useRouter } from "next/navigation";
import { deleteComment } from "../../lib/comments";
import { useAction } from "../../lib/useAction";
import type { Comment } from "../../types/taskDetails";
import LocalTime from "./LocalTime";

interface CommentListProps {
  taskId: number;
  comments: Comment[];
}

export default function CommentList({ taskId, comments }: CommentListProps) {
  if (comments.length === 0) {
    return <p className="text-gray-500">No comments yet.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {comments.map((comment) => (
        <CommentItem key={comment.id} taskId={taskId} comment={comment} />
      ))}
    </ul>
  );
}

function CommentItem({
  taskId,
  comment,
}: {
  taskId: number;
  comment: Comment;
}) {
  const router = useRouter();
  const { busy, error, run } = useAction();

  function handleDelete() {
    if (!window.confirm("Delete this comment?")) return;

    return run(async () => {
      await deleteComment(taskId, comment.id);
      router.refresh();
    });
  }

  return (
    <li
      className={`rounded-[10px] bg-white p-4 shadow-[0_2px_8px_rgb(20_20_20/0.08)] ${busy ? "opacity-60" : ""}`}
    >
      <div className="mb-2 flex items-baseline gap-4 text-base text-gray-500">
        <p className="min-w-0 flex-1 wrap-anywhere">
          <span className="font-bold text-gray-950">{comment.author}</span>{" "}
          <LocalTime value={comment.createdAt} />
        </p>
        {comment.canDelete ? (
          <button
            type="button"
            disabled={busy}
            aria-label={`Delete comment by ${comment.author}`}
            onClick={handleDelete}
          >
            Delete
          </button>
        ) : null}
      </div>
      {/* React يعرض النص كنص دائمًا، فلو كتب أحدهم <script> لن يعمل.
          pre-wrap يحافظ على الأسطر الجديدة. */}
      <p dir="auto" className="whitespace-pre-wrap wrap-anywhere">
        {comment.body}
      </p>
      {error ? (
        <p role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
    </li>
  );
}
