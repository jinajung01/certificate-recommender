import { SERVICE_NAME } from "@/lib/brand";

/**
 * 자격핏 로고 그림: 남색 타일 + 흰 체크 + 하늘색 점 (2026-12-29 사용자 선택, 시안 2번).
 * 늘 서비스명 글자와 함께 쓰므로 화면 낭독기에서는 건너뛴다. 같은 그림: src/app/icon.svg, apple-icon.png, favicon.ico
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="8 8 84 84" aria-hidden="true" focusable="false" className={className}>
      <rect x="8" y="8" width="84" height="84" rx="22" fill="#0F172A" />
      <path
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M27 51 43 67 73 34"
      />
      <circle cx="29" cy="30" r="7" fill="#38BDF8" />
    </svg>
  );
}

/** 로고 글자: "핏"만 진한 파랑 (#0369A1 = color.link) */
export function LogoName() {
  return (
    <span>
      {SERVICE_NAME.slice(0, -1)}
      <span className="text-link">{SERVICE_NAME.slice(-1)}</span>
    </span>
  );
}
