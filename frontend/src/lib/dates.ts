// الموعد يوم بلا ساعة، ونمثله نصًا مثل "2027-01-05".
// هذا الشكل يُقارن بـ < مباشرة، لأن السنة أولًا ثم الشهر ثم اليوم.
// نحسب دائمًا بتوقيت UTC، حتى لا يغيّر توقيت الجهاز اليوم.

const day = 24 * 60 * 60 * 1000;

function toDate(value: string) {
  return new Date(`${value}T00:00:00Z`);
}

function toText(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(value: string, days: number) {
  return toText(new Date(toDate(value).getTime() + days * day));
}

export function addMonths(month: string, months: number) {
  const date = toDate(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return toText(date).slice(0, 7);
}

// كل أيام الأسابيع التي يمر بها الشهر، من الأحد إلى السبت
export function monthDays(month: string) {
  const first = `${month}-01`;
  const last = addDays(`${addMonths(month, 1)}-01`, -1);
  const start = addDays(first, -toDate(first).getUTCDay());
  const end = addDays(last, 6 - toDate(last).getUTCDay());

  const days = [];
  for (let current = start; current <= end; current = addDays(current, 1)) {
    days.push(current);
  }
  return days;
}

export function formatDate(
  value: string,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  },
) {
  return new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: "UTC",
  }).format(toDate(value));
}
