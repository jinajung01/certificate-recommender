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
