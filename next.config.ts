import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // 일정·비용·공부법 화면(D4)은 공부 계획 화면이 되었다. 예전 주소로 들어와도 공부 계획이 열린다 (plan-page)
  redirects: async () => [{ source: "/certs/:certId/schedule", destination: "/certs/:certId/plan", permanent: false }],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
