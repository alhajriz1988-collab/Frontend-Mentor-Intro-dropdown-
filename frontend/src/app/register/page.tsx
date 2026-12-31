import type { Metadata } from "next";
import AuthPage from "../../components/auth/AuthPage";

export const metadata: Metadata = { title: "Create your account | Snap" };

export default function RegisterPage() {
  return <AuthPage heading="Create your account" mode="register" />;
}
