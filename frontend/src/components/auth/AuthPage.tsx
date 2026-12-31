import { redirect } from "next/navigation";
import { getUser } from "../../lib/serverApi";
import LogoLink from "../layout/LogoLink";
import AuthForm from "./AuthForm";

interface AuthPageProps {
  heading: string;
  mode: "login" | "register";
}

export default async function AuthPage({ heading, mode }: AuthPageProps) {
  // من سجّل الدخول لا يحتاج هذه الصفحة
  if (await getUser()) {
    redirect("/projects");
  }

  return (
    <>
      <header className="px-4 py-6 min-[904px]:px-10">
        <LogoLink />
      </header>
      <main className="mx-auto w-full max-w-md px-4 py-8">
        <h1 className="mb-8 text-4xl font-bold">{heading}</h1>
        <AuthForm mode={mode} />
      </main>
    </>
  );
}
