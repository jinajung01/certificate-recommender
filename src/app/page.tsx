import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { AskCard } from "@/components/home/ask-card";
import { ExampleResult } from "@/components/home/example-result";
import { StepsRoad } from "@/components/home/steps-road";
import { buttonVariants } from "@/components/ui/button";
import { LANDING_URL, SERVICE_NAME, SERVICE_NAME_EN } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * D0 · 홈 대시보드 (Day 10 D0, app-shell, home-refresh).
 * 정책: P-01 로그인 없음 / P-02 국가기술자격과 국가공인 민간자격 (2026-12-22, 12-27 소프트 런칭 변경)
 */

/** 휴대폰의 서비스명 줄. PC에서는 머리말(AppHeader)이 대신한다 */
function MobileBrandRow() {
  return (
    <div className="flex items-center justify-between gap-3 lg:hidden">
      <p className="text-sm font-bold text-foreground" data-testid="service-name">
        {SERVICE_NAME} <span className="ml-1 text-xs font-medium tracking-wide text-muted-foreground">{SERVICE_NAME_EN}</span>
      </p>
      {/* 랜딩에서 들어온 사용자가 돌아갈 길 (2026-12-23 동료 피드백). Day 10 D0에 없던 요소 */}
      <a
        href={LANDING_URL}
        className="-my-3 inline-flex min-h-11 items-center rounded-lg text-sm font-medium text-link underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        서비스 소개 보기
      </a>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col gap-5 lg:grid lg:flex-none lg:grid-cols-2 lg:gap-x-12 lg:gap-y-8">
      <MobileBrandRow />
      <div className="flex flex-col lg:justify-center">
        <h1 className="text-[28px] leading-snug font-bold max-w-[11.5em] break-keep text-foreground lg:text-[44px] lg:leading-tight">내 조건으로 딸 수 있는 자격증 찾기</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-pretty break-keep text-muted-foreground lg:mt-4 lg:text-lg lg:leading-relaxed">
          안녕하세요! 전공과 목표 직무만 알려 주세요. 지금 응시할 수 있는 자격증을 골라 드리고, 일정·응시료·공부법까지 함께 안내해 드려요.
        </p>
        <p className="mt-3 self-start rounded-full border border-border bg-card px-3 py-1 text-sm text-muted-foreground">국가기술자격과 국가공인 민간자격을 다뤄요</p>
        <Link href="/chat" className={cn(buttonVariants(), appButtonClass.primary, "mt-5 h-14 text-[17px] font-bold lg:mt-7 lg:w-80")}>
          나에게 맞는 자격증 추천받기
          <ArrowRight aria-hidden className="size-5" />
        </Link>
      </div>
      <ExampleResult />
      <StepsRoad />
      <AskCard className="lg:col-span-2" />
    </div>
  );
}
