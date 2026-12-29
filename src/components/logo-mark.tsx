import { SERVICE_NAME } from "@/lib/brand";

/**
 * 자격핏 로고 그림: 퍼즐 조각 + 체크 (2026-12-29 사용자가 공유한 브랜드 시안을 옮겨 그림).
 * 체크는 시안의 흰색 대신 남색이다. 하늘색 위 흰색은 2.1:1이라 작은 크기에서 흐리다 (CLAUDE.md 3, 아이콘 3:1 이상).
 * 늘 서비스명 글자와 함께 쓰므로 화면 낭독기에서는 건너뛴다. 같은 그림: src/app/icon.svg, apple-icon.png, favicon.ico
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 150 164" aria-hidden="true" focusable="false" className={className}>
      <path
        fill="#38BDF8"
        d="M30 26H49A26 26 0 0 1 101 26H120A30 30 0 0 1 150 56V134A30 30 0 0 1 120 164H30A30 30 0 0 1 0 134V117A21.5 21.5 0 0 0 0 74V56A30 30 0 0 1 30 26Z"
      />
      <path
        fill="none"
        stroke="#0F172A"
        strokeWidth="20"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M35.8 100.8 63.7 130.3 117.8 67.8"
      />
    </svg>
  );
}

/** 로고 글자: "핏"만 진한 파랑 (브랜드 시안의 딥 블루 #0369A1 = color.link) */
export function LogoName() {
  return (
    <span>
      {SERVICE_NAME.slice(0, -1)}
      <span className="text-link">{SERVICE_NAME.slice(-1)}</span>
    </span>
  );
}
