const paths = {
  calendar: "M2.5 4.5h11v9h-11zM2.5 7.5h11M5.5 2.5v3M10.5 2.5v3",
  comment: "M2.5 3h11v7.5H7L4 13v-2.5H2.5z",
  more: "M3.5 8h.01M8 8h.01M12.5 8h.01",
  grip: "M6 4h.01M10 4h.01M6 8h.01M10 8h.01M6 12h.01M10 12h.01",
  trash: "M3 4.5h10M6.5 4.5v-2h3v2M4.5 4.5l.5 9h6l.5-9M7 7.5v3M9 7.5v3",
  previous: "M10 3.5 5.5 8l4.5 4.5",
  next: "M6 3.5 10.5 8 6 12.5",
} as const;

// النقاط أوضح بخط أعرض
const dots = new Set<string>(["more", "grip"]);

// زخرفة فقط. المعنى دائمًا في نص أو aria-label بجانبها.
export default function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={dots.has(name) ? 2.2 : 1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[1.125rem] shrink-0"
    >
      <path d={paths[name]} />
    </svg>
  );
}
