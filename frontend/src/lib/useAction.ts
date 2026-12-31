import { useState } from "react";
import { errorMessage } from "./errorMessage";

// Hook خاص بنا: يجمع نمط «عطّل الزر، جرّب، اعرض الخطأ» الذي يتكرر في كل زر
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, run };
}
