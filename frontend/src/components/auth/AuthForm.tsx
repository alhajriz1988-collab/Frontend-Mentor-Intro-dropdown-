"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError } from "../../lib/api";
import { login, register } from "../../lib/auth";
import { errorMessage } from "../../lib/errorMessage";
import { defaultPage } from "../../lib/safeNext";
import { primaryButton } from "../ui/styles";
import TextField from "./TextField";

// الصفحتان متشابهتان، والفروق كلها هنا
const modes = {
  login: {
    submit: login,
    button: "Log in",
    busy: "Logging in...",
    autoComplete: "current-password",
    hint: undefined,
    question: "New to Snap?",
    otherHref: "/register",
    otherLabel: "Create an account",
  },
  register: {
    submit: register,
    button: "Create account",
    busy: "Creating account...",
    autoComplete: "new-password",
    hint: "At least 8 characters.",
    question: "Already have an account?",
    otherHref: "/login",
    otherLabel: "Log in",
  },
} as const;

interface AuthFormProps {
  mode: keyof typeof modes;
  next: string; // الصفحة التي نذهب إليها بعد الدخول
  askForCode: boolean; // الخادم لا يقبل حسابًا جديدًا دون رمز
}

export default function AuthForm({ mode, next, askForCode }: AuthFormProps) {
  const text = modes[mode];
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signupCode, setSignupCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await text.submit(email, password, signupCode);
      router.replace(next); // يبقى الزر معطلًا إلى أن تفتح الصفحة
    } catch (error) {
      setError(
        error instanceof ApiError ? error : new ApiError(errorMessage(error)),
      );
      setBusy(false);
    }
  }

  const emailError = error?.fieldErrors.Email?.[0];
  const passwordError = error?.fieldErrors.Password?.[0];
  const codeError = error?.fieldErrors.SignupCode?.[0];
  // خطأ لا يخص حقلًا بعينه، مثل كلمة مرور غير صحيحة
  const formError =
    error && !emailError && !passwordError && !codeError
      ? error.message
      : undefined;

  return (
    <>
      {/* noValidate: نعرض رسائل الـ API بدل رسائل المتصفح */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <TextField
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          error={emailError}
        />
        <TextField
          label="Password"
          type="password"
          name="password"
          autoComplete={text.autoComplete}
          value={password}
          onChange={setPassword}
          error={passwordError}
          hint={text.hint}
        />
        {askForCode || codeError ? (
          <TextField
            label="Sign-up code"
            type="text"
            name="signup-code"
            autoComplete="off"
            value={signupCode}
            onChange={setSignupCode}
            error={codeError}
            hint="Ask the person who shared Snap with you."
          />
        ) : null}
        {formError ? (
          <p role="alert" className="text-base text-red-700">
            {formError}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={busy}
          className={primaryButton}
        >
          {busy ? text.busy : text.button}
        </button>
      </form>
      <p className="mt-6 text-base text-gray-500">
        {text.question}{" "}
        <Link
          href={{
            pathname: text.otherHref,
            query: next === defaultPage ? {} : { next }, // لا نضيع رابط الدعوة
          }}
          className="font-bold text-brand underline underline-offset-4"
        >
          {text.otherLabel}
        </Link>
      </p>
    </>
  );
}
