"use client";

import { useId, useState, type FormEvent } from "react";
import { errorMessage } from "../../lib/errorMessage";
import { fieldClass, primaryButton } from "../ui/styles";

interface AddFormProps {
  label: string;
  placeholder: string;
  button: string;
  onAdd: (value: string) => Promise<void>;
}

// حقل وزر إضافة، تستخدمه المشاريع والمهام
export default function AddForm({
  label,
  placeholder,
  button,
  onAdd,
}: AddFormProps) {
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
      <form onSubmit={handleSubmit} className="flex gap-2 min-[904px]:gap-3">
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
          className={`${fieldClass} h-12 min-w-0 flex-1 px-4`}
        />
        <button
          type="submit"
          disabled={adding}
          className={`${primaryButton} max-[903px]:px-4`}
        >
          {adding ? "Adding..." : button}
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
