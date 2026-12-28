import type { Metadata, Viewport } from "next";
import { AppHeader } from "@/components/app-header";
import { SERVICE_NAME, SERVICE_NAME_EN, SERVICE_TAGLINE } from "@/lib/brand";
import "./globals.css";

/** Google 태그 관리자 컨테이너 ID (2026-12-17 사용자 결정. 공개되는 값이라 비밀 키가 아니다) */
const GTM_ID = "GTM-P7HC4K27";

export const metadata: Metadata = {
  title: `${SERVICE_NAME} - ${SERVICE_TAGLINE}`,
  applicationName: `${SERVICE_NAME} (${SERVICE_NAME_EN})`,
  description:
    "전공과 목표 직무를 알려 주면 지금 응시할 수 있는 자격증을 골라 드려요.",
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
        {/* Google 태그 관리자 설치 코드. 페이지마다 한 번만 넣는다 */}
        <script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
        {/* Pretendard (CLAUDE.md 3). 불러오지 못하면 globals.css의 시스템 글꼴로 보인다 */}
        <link
          rel="stylesheet"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-full bg-background text-foreground">
        {/* 모바일 퍼스트: 휴대폰 440px, 태블릿 640px, PC(1024px부터) 1040px. 가운데 정렬 (desktop-web) */}
        <div className="flex min-h-dvh w-full flex-col">
          <AppHeader />
          <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col px-5 pt-6 pb-8 md:max-w-[640px] lg:max-w-[1040px] lg:px-8 lg:pt-10 lg:pb-12">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
