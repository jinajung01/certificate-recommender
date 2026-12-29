/** 이유가 시행처 확인을 안내하면(관련 학과·경력 인정) 판정이 확정된 것이 아니다. D2와 홈 예시가 함께 쓴다 */
export function needsCheck(row: { reason: string }): boolean {
  return row.reason.includes("시행처에서");
}
