import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { AskCard } from "@/components/home/ask-card";
import { ExampleResult } from "@/components/home/example-result";
import { StepsRoad } from "@/components/home/steps-road";
import { LogoMark, LogoName } from "@/components/logo-mark";
import { buttonVariants } from "@/components/ui/button";
import { LANDING_URL, SERVICE_NAME_EN } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * D0 · 홈 대시보드 (Day 10 D0, app-shell, home-refresh).
 * 정책: P-01 로그인 없음 / P-02 국가기술자격과 국가공인 민간자격 (2026-12-22, 12-27 소프트 런칭 변경)
 */

/** 휴대폰의 서비스명 줄. PC에서는 머리말(AppHeader)이 대신한다 */
function MobileBrandRow() {
  return (
    <div className="flex items-center justify-between gap-3 lg:hidden">
      <p className="flex items-center gap-1.5 text-sm font-bold text-foreground" data-testid="service-name">
        <LogoMark className="h-5 w-auto shrink-0" />
        <LogoName />{" "}
        <span className="text-xs font-medium tracking-wide text-muted-foreground">{SERVICE_NAME_EN}</span>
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
    <div className="flex flex-1 flex-col gap-4 lg:flex-none lg:gap-6">
      <MobileBrandRow />

      {/* 상세의 공부 계획 카드와 같은 남색. 주 버튼은 이 카드 하나에만 둔다 */}
      <section
        aria-labelledby="home-title"
        className="flex flex-col gap-7 rounded-3xl bg-foreground p-6 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:gap-14 lg:p-12"
      >
        <div className="flex flex-col">
          <h1 id="home-title" className="text-[28px] leading-snug font-bold break-keep text-background lg:text-[44px] lg:leading-tight">
            내 조건으로 딸 수 있는 자격증 찾기
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed break-keep text-slate-300 lg:mt-4 lg:text-[17px] lg:leading-relaxed">
            안녕하세요! 전공과 목표 직무만 알려 주세요. 지금 응시할 수 있는 자격증을 골라 드리고, 일정·응시료·공부법까지 함께 안내해 드려요.
          </p>
          <p className="mt-3 text-sm font-medium break-keep text-sky-200">국가기술자격과 국가공인 민간자격을 다뤄요</p>
          {/* 다루지 않는 범위와 이유 (2026-12-31 사용자 요청, more-recommendations) */}
          <p className="mt-1 text-[13px] leading-relaxed break-keep text-slate-300">
            토익, 오픽 같은 외국어 시험은 다루지 않아요. 직무보다 지원하는 회사에 따라 필요한 시험과 점수가 달라서예요.
          </p>
          <Link href="/chat" className={cn(buttonVariants(), appButtonClass.primary, "mt-6 h-14 text-[17px] font-bold lg:mt-8 lg:w-80")}>
            나에게 맞는 자격증 추천받기
            <ArrowRight aria-hidden className="size-5" />
          </Link>
        </div>
        <StepsRoad />
      </section>

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-6">
        <ExampleResult wide />
        <AskCard />
      </div>
    </div>
  );
}
