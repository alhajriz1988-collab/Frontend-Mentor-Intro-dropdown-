"use client";

import { useSyncExternalStore } from "react";

function format(value: string, timeZone?: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(value));
}

const subscribe = () => () => {}; // الوقت المعروض لا يتغير، فلا شيء نراقبه

// الـ API يحفظ الوقت بتوقيت UTC، وكل مستخدم يراه بتوقيت جهازه.
// الخادم لا يعرف توقيت المستخدم، فيعرض UTC أولًا ثم يصححه المتصفح.
export default function LocalTime({ value }: { value: string }) {
  const text = useSyncExternalStore(
    subscribe,
    () => format(value), // في المتصفح
    () => `${format(value, "UTC")} UTC`, // على الخادم
  );

  return <time dateTime={value}>{text}</time>;
}
