import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { AskCard } from "@/components/home/ask-card";
import { ExampleResult } from "@/components/home/example-result";
import { HOME_STEPS } from "@/components/home/steps";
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
    <div className="flex flex-1 flex-col gap-4 lg:flex-none lg:gap-6">
      <MobileBrandRow />

      {/* 상세의 공부 계획 카드와 같은 남색. 주 버튼은 이 카드 하나에만 둔다 */}
      <section
        aria-labelledby="home-title"
        className="flex flex-col gap-7 rounded-3xl bg-foreground p-6 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:gap-14 lg:p-12"
      >
        <div className="flex flex-col">
          <h1 id="home-title" className="text-[28px] leading-snug font-bold break-keep text-background lg:text-[44px] lg:leading-tight">
            내 전공과 직무에{" "}
            <br />
            딱 맞는 자격증
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed break-keep text-slate-300 lg:mt-4 lg:text-[17px] lg:leading-relaxed">
            안녕하세요! 전공과 목표 직무만 알려 주세요. 지금 응시할 수 있는 자격증을 골라 드리고, 일정·응시료·공부법까지 함께 안내해 드려요.
          </p>
          <p className="mt-3 text-sm font-medium break-keep text-sky-200">국가기술자격과 국가공인 민간자격을 다뤄요</p>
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

/** 추천에서 교재까지 이어지는 길. 공부 계획 카드의 점선 길과 별을 세로로 놓은 모양이다 */
function StepsRoad() {
  return (
    <ol aria-label="추천받은 뒤 이어지는 순서" className="flex flex-col">
      {HOME_STEPS.map((step, i) => {
        const last = i === HOME_STEPS.length - 1;
        return (
          <li key={step.title} className={cn("relative flex gap-4", !last && "pb-5 lg:pb-6")}>
            {last ? null : (
              <span aria-hidden className="absolute top-3 bottom-[-12px] left-3 -translate-x-1/2 border-l-[3px] border-dotted border-primary" />
            )}
            {last ? (
              <svg aria-hidden viewBox="0 0 32 32" className="relative size-6 shrink-0 scale-125 bg-foreground">
                <path d="M16 1c2 10 5 13 15 15-10 2-13 5-15 15-2-10-5-13-15-15 10-2 13-5 15-15Z" fill="#38bdf8" />
              </svg>
            ) : (
              <span aria-hidden className="relative size-6 shrink-0 rounded-full border-[5px] border-primary bg-foreground" />
            )}
            <div>
              <h2 className="text-base leading-6 font-bold text-background lg:text-lg lg:leading-6">{step.title}</h2>
              <p className="mt-1 text-sm leading-relaxed break-keep text-slate-300">{step.desc}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
