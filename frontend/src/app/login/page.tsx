import type { Metadata } from "next";
import AuthPage from "../../components/auth/AuthPage";

export const metadata: Metadata = { title: "Log in | Snap" };

export default function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  return (
    <AuthPage
      heading="Log in"
      mode="login"
      searchParams={searchParams}
    />
  );
}
