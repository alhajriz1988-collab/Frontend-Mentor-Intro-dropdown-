import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// اليوم في جهاز المستخدم مثل "2027-01-05".
// في الرياض قد يكون الغد قد بدأ والخادم ما زال في اليوم السابق،
// لذلك يبدأ الخادم بتوقيت UTC ثم يصححه المتصفح، مثل LocalTime.
export function useToday() {
  return useSyncExternalStore(subscribe, localToday, () =>
    new Date().toISOString().slice(0, 10),
  );
}

function localToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
