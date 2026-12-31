import { getUser } from "../../lib/serverApi";
import LogoutButton from "./LogoutButton";

export default async function AccountMenu() {
  const user = await getUser();
  if (!user) return null;

  return (
    <div className="flex min-w-0 items-center gap-4 text-base">
      <span className="truncate text-gray-500">{user.email}</span>
      <LogoutButton />
    </div>
  );
}
