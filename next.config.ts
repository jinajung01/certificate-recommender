import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // 일정·비용·공부법 화면(D4)은 자격증 상세(D3)에 합쳤다. 예전 주소로 들어와도 상세가 열린다 (pc-layout)
  redirects: async () => [{ source: "/certs/:certId/schedule", destination: "/certs/:certId", permanent: false }],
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
