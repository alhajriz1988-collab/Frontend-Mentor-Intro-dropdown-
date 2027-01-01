import { useId } from "react";
import { fieldClass } from "../ui/styles";

interface TextFieldProps {
  label: string;
  type: "email" | "password" | "text";
  name: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
}

// حقل مع عنوانه، وتحته الخطأ أو التلميح
export default function TextField({
  label,
  onChange,
  error,
  hint,
  ...input
}: TextFieldProps) {
  const id = useId();
  const note = error ?? hint;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base font-bold">
        {label}
      </label>
      <input
        {...input}
        id={id}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error !== undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`${fieldClass} h-12 px-4`}
      />
      {note ? (
        <p
          id={`${id}-note`}
          role={error ? "alert" : undefined}
          className={`text-base ${error ? "text-red-700" : "text-gray-500"}`}
        >
          {note}
        </p>
      ) : null}
    </div>
  );
}
