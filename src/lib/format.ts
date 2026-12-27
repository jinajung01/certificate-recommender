/**
 * 표기 통일 (Day 10 D4): 금액은 "25,000원", 날짜는 "2027.04.19".
 * D4는 모든 값을 이 함수로 그린다 (exam-schedule design 3).
 */
export function formatWon(amount: number): string {
  return `${Math.round(amount).toLocaleString("ko-KR")}원`;
}

/** "2027-04-19" → "2027.04.19". 형식이 다르면 그대로 돌려준다 */
export function formatDate(isoDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  return m ? `${m[1]}.${m[2]}.${m[3]}` : isoDate;
}

/**
 * 학력을 화면에 보일 이름. "졸업(예정)"만 보면 이미 졸업한 사람이 자기 선택지인지 헷갈려서 풀어 쓴다
 * (2026-12-23 동료 피드백). 저장하는 값과 AI 명세의 값은 Day 10 그대로 둔다. 학력이 아닌 글은 그대로 돌려준다
 */
export function educationLabel(value: string): string {
  return value.replace(/^(전문대|대학교) 졸업\(예정\)$/, "$1 졸업 (예정 포함)");
}
