import Link from "next/link";
import { TopTabs } from "@/components/top-tabs";
import { LANDING_URL, SERVICE_NAME, SERVICE_NAME_EN } from "@/lib/brand";

/**
 * 화면 위 머리말 (app-shell, desktop-web). 휴대폰·태블릿에서는 상단 탭만 보이고,
 * PC(lg)에서는 서비스명 · 탭 · [서비스 소개 보기]가 한 줄로 보인다. 이때 D0 안의 같은 줄은 숨긴다.
 */
export function AppHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-[440px] items-center md:max-w-[640px] lg:max-w-[1040px] lg:gap-8 lg:px-8">
        <Link
          href="/"
          className="hidden rounded-lg text-lg font-bold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring lg:block"
        >
          {SERVICE_NAME}{" "}
          <span className="ml-1 text-xs font-medium tracking-wide text-muted-foreground">{SERVICE_NAME_EN}</span>
        </Link>
        <TopTabs />
        <a
          href={LANDING_URL}
          className="hidden min-h-11 items-center rounded-lg text-sm font-medium text-link underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
        >
          서비스 소개 보기
        </a>
      </div>
    </header>
  );
}
