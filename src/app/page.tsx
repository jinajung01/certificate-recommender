import Link from "next/link";
import { appButtonClass } from "@/components/button-styles";
import { LogoMark, LogoName } from "@/components/logo-mark";
import { DirectAsk } from "@/components/home/direct-ask";
import { buttonVariants } from "@/components/ui/button";
import { LANDING_URL, SERVICE_NAME_EN } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * D0 · 홈 대시보드 (Day 10 D0, app-shell).
 * 구성: 상단 탭(레이아웃) → 서비스명 → 제목 → AI 안내 문구 → 범위 칩 → 주 버튼 → 보조 버튼 → 하단 채팅칸
 * 정책: P-01 로그인 없음 / P-02 국가기술자격과 국가공인 민간자격 (2026-12-22, 12-27 소프트 런칭 변경)
 */

// TODO(확인 필요): [정한 자격증 정보 보기]로 열 자격증을 고르는 방법 미정. 임시로 정보처리기사(Day 07 시나리오 C)
const DECIDED_CERT_ID = "info-processing-engineer";

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col lg:grid lg:flex-none lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:pt-16">
      {/* 서비스명 (2026-12-14 사용자 결정). Day 10 D0에 없던 요소. 로고는 2026-12-29에 더함 */}
      <div className="mb-1 flex items-center justify-between gap-3 lg:hidden">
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
      <div className="flex flex-col">
      <h1 className="text-2xl leading-snug font-bold text-foreground lg:max-w-[11.5em] lg:text-4xl lg:break-keep lg:leading-snug">
        내 조건으로 딸 수 있는 자격증 찾기
      </h1>

      <p className="mt-5 rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground lg:p-5 lg:text-base lg:leading-relaxed">
        안녕하세요! 전공과 목표 직무만 알려 주세요. 지금 응시할 수 있는 자격증을 골라 드리고,
        일정·응시료·공부법까지 함께 안내해 드려요.
      </p>

      <p className="mt-3 self-start rounded-full border border-border bg-card px-3 py-1 text-sm text-muted-foreground">
        국가기술자격과 국가공인 민간자격을 다뤄요
      </p>
      </div>

      {/* PC에서는 오른쪽 카드. 휴대폰에서는 채팅칸이 화면 아래에 붙도록 남은 높이를 채운다 */}
      <div className="flex flex-1 flex-col lg:rounded-2xl lg:border lg:border-border lg:bg-card lg:p-6">
      <div className="mt-8 flex flex-col gap-3 lg:mt-0">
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

      {/* 하단 채팅칸: 자격증 이름으로 바로 묻기 (US-03, KAN-6, cert-direct-ask) */}
      <DirectAsk />
      </div>
    </div>
  );
}
