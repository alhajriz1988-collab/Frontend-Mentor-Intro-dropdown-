import Link from "next/link";
import Banner, { bannerTitle } from "../ui/Banner";

const tabs = [
  { key: "board", label: "Board", path: "" },
  { key: "calendar", label: "Calendar", path: "/calendar" },
  { key: "dashboard", label: "Dashboard", path: "/dashboard" },
  { key: "members", label: "Members", path: "/members" },
] as const;

interface ProjectHeaderProps {
  id: number;
  name: string;
  current?: (typeof tabs)[number]["key"]; // صفحة المهمة ليست تبويبًا
}

// رأس واحد لكل صفحات المشروع، فينتقل المستخدم بينها بضغطة دون رجوع
export default function ProjectHeader({
  id,
  name,
  current,
}: ProjectHeaderProps) {
  // في صفحة المهمة العنوان الرئيسي هو اسم المهمة، لا المشروع
  const Name = current ? "h1" : "p";

  return (
    <Banner>
      <div className="pt-5">
        <Link
          href="/projects"
          className="text-base underline underline-offset-4 focus-visible:outline-white"
        >
          All projects
        </Link>
        <Name dir="auto" className={`${bannerTitle} mt-2`}>
          {name}
        </Name>
        <nav
          aria-label="Project"
          className="-mx-2 mt-5 flex overflow-x-auto min-[904px]:mt-7 min-[904px]:gap-1"
        >
          {tabs.map(({ key, label, path }) => (
            <Link
              key={key}
              href={`/projects/${id}${path}`}
              aria-current={key === current ? "page" : undefined}
              className={`flex-1 rounded-t-xl px-2 py-2.5 text-center text-sm font-bold -outline-offset-4 min-[904px]:flex-none min-[904px]:px-5 min-[904px]:text-base ${
                key === current
                  ? "bg-gray-50 text-gray-950"
                  : "hover:bg-brand-dark focus-visible:outline-white"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </Banner>
  );
}
