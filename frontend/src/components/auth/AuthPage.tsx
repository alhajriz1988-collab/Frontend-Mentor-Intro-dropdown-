import { redirect } from "next/navigation";
import { safeNext } from "../../lib/safeNext";
import { getUser, isSignupCodeRequired } from "../../lib/serverApi";
import SplitPage from "../layout/SplitPage";
import AuthForm from "./AuthForm";

interface AuthPageProps {
  heading: string;
  mode: "login" | "register";
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function AuthPage({
  heading,
  mode,
  searchParams,
}: AuthPageProps) {
  const next = safeNext((await searchParams).next);

  // من سجّل الدخول لا يحتاج هذه الصفحة
  if (await getUser()) {
    redirect(next);
  }

  const askForCode = mode === "register" && (await isSignupCodeRequired());

  return (
    <SplitPage>
      <h1 className="mb-8 text-4xl font-bold">{heading}</h1>
      <AuthForm mode={mode} next={next} askForCode={askForCode} />
    </SplitPage>
  );
}
