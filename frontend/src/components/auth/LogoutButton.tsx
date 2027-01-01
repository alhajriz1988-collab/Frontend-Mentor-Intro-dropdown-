"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { logout } from "../../lib/auth";
import { quietButton } from "../ui/styles";

export default function LogoutButton() {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "busy" | "failed">("idle");

  async function handleLogout() {
    setStatus("busy");
    try {
      await logout();
      router.replace("/login");
      router.refresh(); // يمسح الصفحات المحفوظة في المتصفح، ففيها بيانات المستخدم
    } catch {
      setStatus("failed");
    }
  }

  return (
    <button
      type="button"
      className={quietButton}
      disabled={status === "busy"}
      onClick={handleLogout}
    >
      {status === "failed" ? "Log out failed. Retry" : "Log out"}
    </button>
  );
}
