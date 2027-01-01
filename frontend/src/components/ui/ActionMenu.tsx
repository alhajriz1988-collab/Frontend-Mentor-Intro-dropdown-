"use client";

import { useEffect, useId, useRef, useState } from "react";
import Icon from "./Icon";
import { iconButton } from "./styles";

export interface MenuAction {
  label: string;
  onSelect: () => void;
  danger?: boolean;
}

interface ActionMenuProps {
  label: string; // مثل "Actions for Write the brief"
  actions: MenuAction[];
  disabled: boolean;
}

// زر ⋯ يجمع الأفعال الثانوية، فلا تزاحم المحتوى.
// الأزرار داخله عادية، فيصل إليها Tab مثل أي زر، ويغلقها Escape.
export default function ActionMenu({
  label,
  actions,
  disabled,
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  // النقر في أي مكان آخر يغلق القائمة. نستمع إلى الصفحة كلها ما دامت مفتوحة فقط.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          buttonRef.current?.focus(); // لا يضيع مكان مستخدم لوحة المفاتيح
        }
      }}
      onBlur={(event) => {
        // خرج التركيز من القائمة كلها بـ Tab
        const next = event.relatedTarget;
        if (next && !rootRef.current?.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={iconButton}
      >
        <Icon name="more" />
      </button>
      {open ? (
        <ul
          id={listId}
          className="absolute top-full right-0 z-10 mt-1 w-60 rounded-xl border border-line bg-white p-1.5 shadow-[0_12px_28px_rgb(20_20_20/0.16)]"
        >
          {actions.map(({ label, onSelect, danger }) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSelect();
                }}
                className={`w-full rounded-lg px-3 py-2.5 text-left text-base hover:bg-brand-soft ${danger ? "text-red-700" : ""}`}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
