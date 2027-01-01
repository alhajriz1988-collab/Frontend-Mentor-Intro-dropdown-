// أشكال تتكرر في كل الصفحات. نغيّرها هنا مرة واحدة.

export const panelClass = "rounded-2xl border border-line bg-white";

export const fieldClass =
  "rounded-xl border border-gray-500 bg-white aria-invalid:border-red-700";

// الزر الأساسي: واحد في كل نموذج
export const primaryButton =
  "inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-brand px-6 text-base font-bold text-white hover:bg-brand-dark disabled:opacity-60";

export const smallPrimaryButton =
  "inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-brand px-4 text-base font-bold text-white hover:bg-brand-dark disabled:opacity-60";

// زر ثانوي بجانب الأساسي أو داخل بطاقة
export const quietButton =
  "inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-line bg-white px-4 text-base hover:bg-brand-soft disabled:opacity-60";

// زر أيقونة بلا نص، ويحتاج aria-label دائمًا
export const iconButton =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:bg-brand-soft hover:text-gray-950 disabled:opacity-60";
