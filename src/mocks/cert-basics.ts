import type { CertId } from "./types";

/**
 * 시작 전에 알면 좋은 것 한 줄 (more-recommendations). 강사 설문 의견, 문구는 2026-12-31 사용자가 승인했다.
 * 응시 자격이 아니라 시험 과목을 보고 자격핏이 정리한 참고용이다. 정리하지 않은 자격증에는 칸을 보여 주지 않는다
 */
export const BASICS_TITLE = "시작 전에 알면 좋은 것";
export const BASICS_NOTE = "필수는 아니에요. 시험 과목을 보고 정리한 참고용이에요.";

export const certBasics: Partial<Record<CertId, string>> = {
  sqld: "코딩 몰라도 OK, 엑셀 표를 다뤄 봤다면 더 쉬워요",
  adsp: "평균, 확률 같은 기초 통계",
  "info-processing-engineer": "프로그래밍 기초 문법, 데이터베이스 개념",
  gtq: "처음이어도 OK, 레이어와 선택 도구부터",
  "social-survey-analyst-level-2": "평균, 확률 같은 기초 통계",
  "bigdata-analysis-engineer": "기초 통계, 파이썬(또는 R) 기초",
  "business-info-visualization": "엑셀 차트, 매출·이익 같은 경영 용어",
};
