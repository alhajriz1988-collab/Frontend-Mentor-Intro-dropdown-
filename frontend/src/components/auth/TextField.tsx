import { useId } from "react";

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
      <label htmlFor={id} className="text-base">
        {label}
      </label>
      <input
        {...input}
        id={id}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error !== undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className="h-12 rounded-[10px] border border-gray-500 bg-white px-4 aria-invalid:border-red-700"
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
