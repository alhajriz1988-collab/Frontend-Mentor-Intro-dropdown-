"use client";

import { useId, useState, type FormEvent } from "react";
import { errorMessage } from "../../lib/errorMessage";

interface AddFormProps {
  label: string;
  placeholder: string;
  onAdd: (value: string) => Promise<void>;
}

// حقل وزر إضافة، تستخدمه المشاريع والمهام
export default function AddForm({ label, placeholder, onAdd }: AddFormProps) {
  const [value, setValue] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const errorId = useId();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // يمنع إعادة تحميل الصفحة
    setAdding(true);
    setError("");
    try {
      await onAdd(value);
      setValue("");
    } catch (error) {
      setError(errorMessage(error)); // النص يبقى في الحقل ليصححه المستخدم
    } finally {
      setAdding(false); // ينفذ في النجاح والفشل
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setError("");
          }}
          aria-label={label}
          aria-invalid={error !== ""}
          aria-describedby={error ? errorId : undefined}
          placeholder={placeholder}
          dir="auto"
          readOnly={adding}
          className="h-12 min-w-0 flex-1 rounded-[10px] border border-gray-500 bg-white px-4 aria-invalid:border-red-700"
        />
        <button
          type="submit"
          disabled={adding}
          className="learn-more h-12 rounded-[10px] px-6 font-bold disabled:opacity-60"
        >
          {adding ? "Adding..." : "Add"}
        </button>
      </form>
      {error ? (
        <p id={errorId} role="alert" className="mt-3 text-base text-red-700">
          {error}
        </p>
      ) : null}
    </>
  );
}
