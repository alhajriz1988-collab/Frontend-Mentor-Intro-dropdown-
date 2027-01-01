// الحرف الأول من البريد. البريد نفسه مكتوب بجانبه، فلا يقرأه قارئ الشاشة مرتين.
export default function Avatar({ email }: { email: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-base font-bold text-brand-dark uppercase"
    >
      {email.charAt(0)}
    </span>
  );
}
