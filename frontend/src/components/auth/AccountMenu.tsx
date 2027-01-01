import { getUser } from "../../lib/serverApi";
import Avatar from "../ui/Avatar";
import LogoutButton from "./LogoutButton";

export default async function AccountMenu() {
  const user = await getUser();
  if (!user) return null;

  return (
    <div className="flex min-w-0 items-center gap-3 text-base">
      {/* على الجوال لا يتسع البريد مع الشعار، فيكفي الحرف الأول */}
      <Avatar email={user.email} />
      <span className="truncate text-gray-500 max-[599px]:sr-only">
        {user.email}
      </span>
      <LogoutButton />
    </div>
  );
}
