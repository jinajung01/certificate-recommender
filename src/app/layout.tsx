import type { Metadata, Viewport } from "next";
import { TopTabs } from "@/components/top-tabs";
import { SERVICE_NAME, SERVICE_NAME_EN, SERVICE_TAGLINE } from "@/lib/brand";
import "./globals.css";

export const metadata: Metadata = {
  title: `${SERVICE_NAME} - ${SERVICE_TAGLINE}`,
  applicationName: `${SERVICE_NAME} (${SERVICE_NAME_EN})`,
  description:
    "전공과 목표 직무를 알려 주면 지금 응시할 수 있는 국가기술자격을 골라 드려요.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8fafc",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        {/* Pretendard (CLAUDE.md 3). 불러오지 못하면 globals.css의 시스템 글꼴로 보인다 */}
        <link
          rel="stylesheet"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-full bg-background text-foreground">
        {/* 모바일 퍼스트: 최대 너비 440px, 가운데 정렬 (app-shell) */}
        <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col bg-background">
          <TopTabs />
          <main className="flex flex-1 flex-col px-5 pt-6 pb-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
