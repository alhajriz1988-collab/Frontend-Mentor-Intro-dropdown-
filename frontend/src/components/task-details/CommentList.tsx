"use client";

import { useRouter } from "next/navigation";
import { deleteComment } from "../../lib/comments";
import { useAction } from "../../lib/useAction";
import type { Comment } from "../../types/taskDetails";
import Avatar from "../ui/Avatar";
import Icon from "../ui/Icon";
import { iconButton, panelClass } from "../ui/styles";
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
      className={`${panelClass} p-4 ${busy ? "opacity-60" : ""}`}
    >
      <div className="mb-2 flex items-center gap-3 text-base text-gray-500">
        <Avatar email={comment.author} />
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
            className={iconButton}
          >
            <Icon name="trash" />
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
