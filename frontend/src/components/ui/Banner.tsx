import type { ReactNode } from "react";
import { BannerShapes } from "./Shapes";

// الشريط الملون أعلى الصفحة، تستخدمه قائمة المشاريع وصفحات المشروع
export default function Banner({ children }: { children: ReactNode }) {
  return (
    <div className="relative mb-6 overflow-hidden rounded-2xl bg-brand text-white min-[904px]:mb-8">
      <BannerShapes className="absolute top-0 right-0 hidden h-full min-[904px]:block" />
      <div className="relative px-4 min-[904px]:pr-[26rem] min-[904px]:pl-7">
        {children}
      </div>
    </div>
  );
}

export const bannerTitle =
  "text-[1.75rem] leading-tight font-bold wrap-anywhere min-[904px]:text-4xl";
