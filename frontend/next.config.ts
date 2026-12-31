import type { NextConfig } from "next";
import { apiUrl } from "./src/lib/apiUrl";

const nextConfig: NextConfig = {
  // The dev server is opened at 127.0.0.1 while Next advertises localhost.
  allowedDevOrigins: ["127.0.0.1"],

  // standalone: نسخة صغيرة للنشر فيها ما يلزم فقط. يفعّلها Dockerfile.
  output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,

  // أي طلب من المتصفح إلى /api يُمرَّر إلى الـ API في .NET
  rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
