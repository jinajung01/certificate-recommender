import Link from "next/link";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { SERVICE_NAME, SERVICE_NAME_EN } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * D0 · 홈 대시보드 (Day 10 D0, app-shell).
 * 구성: 상단 탭(레이아웃) → 서비스명 → 제목 → AI 안내 문구 → 범위 칩 → 주 버튼 → 보조 버튼 → 하단 채팅칸
 * 정책: P-01 로그인 없음 / P-02 국가기술자격만
 */

// TODO(확인 필요): [정한 자격증 정보 보기]로 열 자격증을 고르는 방법 미정. 임시로 정보처리기사(Day 07 시나리오 C)
const DECIDED_CERT_ID = "info-processing-engineer";

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col">
      {/* 서비스명 (2026-12-14 사용자 결정). Day 10 D0에 없던 요소. 로고는 아직 없음 */}
      <p className="mb-1 text-sm font-bold text-foreground" data-testid="service-name">
        {SERVICE_NAME} <span className="ml-1 text-xs font-medium tracking-wide text-muted-foreground">{SERVICE_NAME_EN}</span>
      </p>
      <h1 className="text-2xl leading-snug font-bold text-foreground">
        내 조건으로 딸 수 있는 자격증 찾기
      </h1>

      <p className="mt-5 rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground">
        안녕하세요! 전공과 목표 직무만 알려 주세요. 지금 응시할 수 있는 자격증을 골라 드리고,
        일정·응시료·공부법까지 함께 안내해 드려요.
      </p>

      <p className="mt-3 self-start rounded-full border border-border bg-card px-3 py-1 text-sm text-muted-foreground">
        국가기술자격만 다뤄요
      </p>

      <div className="mt-8 flex flex-col gap-3">
        <Link href="/chat" className={cn(buttonVariants(), appButtonClass.primary)}>
          전공·직무로 자격증 추천받기
        </Link>
        <Link
          href={`/certs/${DECIDED_CERT_ID}?from=home`}
          className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary)}
        >
          정한 자격증 정보 보기
        </Link>
      </div>

      {/*
        하단 채팅칸: 자격증 이름으로 바로 묻기 (US-03, KAN-6, Should).
        처리 방식: "준비 중" 표시 (2026-12-14 사용자 결정). 입력은 막아 두어 오류나 이동이 없다.
        TODO(확인 필요): 안내 문구는 Day 10에 없는 임시 문구. KAN-6 구현 범위는 다음 변경 후보
      */}
      <div className="mt-auto flex flex-col gap-2 pt-10" data-slot="d0-ask">
        <p id="d0-ask-preparing" className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="rounded-full border border-border bg-card px-2 py-0.5 text-xs font-semibold">준비 중</span>
          자격증 이름으로 바로 묻는 기능은 준비 중이에요.
        </p>
        <div className="flex gap-2">
          <label htmlFor="d0-ask" className="sr-only">
            자격증 이름으로 묻기
          </label>
          <input
            id="d0-ask"
            disabled
            aria-describedby="d0-ask-preparing"
            placeholder="예: 정보처리기사 준비하려고요"
            className="h-12 min-w-0 flex-1 rounded-xl border border-dashed border-border bg-secondary px-4 text-[15px] placeholder:text-muted-foreground disabled:cursor-not-allowed"
          />
          <button
            type="button"
            disabled
            aria-describedby="d0-ask-preparing"
            className="h-12 rounded-xl border border-dashed border-border bg-secondary px-4 text-[15px] text-muted-foreground disabled:cursor-not-allowed"
          >
            전송
          </button>
        </div>
      </div>
    </div>
  );
}
