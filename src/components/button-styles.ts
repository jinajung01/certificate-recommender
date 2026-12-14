/**
 * 앱 공통 버튼 모양 (CLAUDE.md 3). 서버·클라이언트 컴포넌트가 함께 쓰므로 "use client" 파일에 두지 않는다.
 * primary = 주 버튼(하늘색 #38BDF8 + 진한 글자 #0F172A), secondary = 보조 버튼(#F1F5F9 + 테두리 #CBD5E1)
 */
export const appButtonClass = {
  primary:
    "h-12 w-full rounded-xl text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/85",
  secondary:
    "h-12 w-full rounded-xl text-base font-medium bg-secondary text-secondary-foreground border-border hover:bg-slate-200",
} as const;
