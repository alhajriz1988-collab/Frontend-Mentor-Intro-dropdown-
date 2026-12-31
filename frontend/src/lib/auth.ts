import { send } from "./api";

export async function register(
  email: string,
  password: string,
  signupCode: string,
) {
  await send("/api/auth/register", "POST", { email, password, signupCode });
}

export async function login(email: string, password: string) {
  await send("/api/auth/login", "POST", { email, password });
}

export async function logout() {
  await send("/api/auth/logout", "POST");
}
