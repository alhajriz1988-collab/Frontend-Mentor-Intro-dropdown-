"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { setDueDate } from "../../lib/tasks";
import { useAction } from "../../lib/useAction";
import { fieldClass, panelClass, quietButton } from "../ui/styles";

interface DueDateFormProps {
  taskId: number;
  dueDate: string | null;
}

export default function DueDateForm({ taskId, dueDate }: DueDateFormProps) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const [value, setValue] = useState(dueDate ?? "");
  const inputId = useId();

  function save(newDate: string | null) {
    return run(async () => {
      await setDueDate(taskId, newDate);
      router.refresh();
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    return save(value || null); // الحقل الفارغ يعني إزالة الموعد
  }

  return (
    <form onSubmit={handleSubmit} className={`${panelClass} p-5`}>
      <label htmlFor={inputId} className="mb-3 block text-xl font-bold">
        Due date
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <input
          id={inputId}
          type="date"
          min="2000-01-01"
          max="2100-12-31"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          readOnly={busy}
          className={`${fieldClass} h-10 px-3 text-base`}
        />
        {value !== (dueDate ?? "") ? (
          <button type="submit" disabled={busy} className={quietButton}>
            {busy ? "Saving..." : "Save date"}
          </button>
        ) : dueDate ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => save(null)}
            className={quietButton}
          >
            Remove date
          </button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
    </form>
  );
}
