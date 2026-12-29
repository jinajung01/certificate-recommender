import type { CertId } from "./types";

/**
 * D5 교재·강의 (study-materials design 1, materials-entry).
 * 순서는 운영자가 정한 `order`만 쓴다. 수수료 값은 데이터에 두지 않는다 (P-10, NFR-04).
 * 2026-12-29에 예스24(책)와 인프런·커넥츠(강의) 상품 페이지에서 이름과 판매 중임을 확인했다. 아직 제휴 가입 전이라 모두 일반 링크다.
 * 항목이 있는 자격증만 상세 화면에 [추천 교재·강의 보기]가 생긴다.
 * TODO(확인 필요): KAN-34 제휴처·수수료 조건, KAN-35 자격증별 고르는 기준 미정
 */
export type MaterialKind = "book" | "course";

export type Material = {
  id: string;
  certId: CertId;
  kind: MaterialKind;
  title: string;
  /** 판매처 상품 페이지. 없으면 화면에서 뺀다 */
  url: string;
  /** 제휴 링크 여부. 순서에는 쓰지 않는다 (P-10) */
  affiliate: boolean;
  /** 운영자 지정 순서 (작을수록 먼저) */
  order: number;
  /** 운영자 승인 여부. 승인 전이면 화면에서 뺀다 */
  approved: boolean;
};

/** 상품 페이지를 확인한 날 */
export const MATERIALS_CHECKED_ON = "2026-12-29";

const YES24 = "https://www.yes24.com/product/goods";
const INFLEARN = "https://www.inflearn.com/course";

export const materials: Material[] = [
  { id: "sqld-book-1", certId: "sqld", kind: "book", title: "2027 이기적 SQLD SQL 개발자 이론+기출문제", url: `${YES24}/196521682`, affiliate: false, order: 1, approved: true },
  { id: "sqld-course-1", certId: "sqld", kind: "course", title: "[2027] SQLD 문제가 어려운 당신을 위한 노랭이 176 문제 풀이", url: `${INFLEARN}/2025-sqld-올인원`, affiliate: false, order: 1, approved: true },
  { id: "adsp-book-1", certId: "adsp", kind: "book", title: "2027 이기적 ADsP 데이터분석 준전문가 이론+기출문제", url: `${YES24}/194648339`, affiliate: false, order: 1, approved: true },
  { id: "adsp-course-1", certId: "adsp", kind: "course", title: "[2026 신규] 데이터분석 준전문가(ADsP) 자격증", url: `${INFLEARN}/데이터분석-준전문가-자격증`, affiliate: false, order: 1, approved: true },
  { id: "bda-book-1", certId: "bigdata-analysis-engineer", kind: "book", title: "2027 빠르게 따는 빅데이터분석기사 필기", url: `${YES24}/193350992`, affiliate: false, order: 1, approved: true },
  { id: "bda-book-2", certId: "bigdata-analysis-engineer", kind: "book", title: "2027 빠르게 따는 빅데이터분석기사 실기(Python)", url: `${YES24}/196106713`, affiliate: false, order: 2, approved: true },
  { id: "bda-course-1", certId: "bigdata-analysis-engineer", kind: "course", title: "[퇴근후딴짓] 빅데이터 분석기사 실기 (작업형1,2,3)", url: `${INFLEARN}/빅데이터-분석기사-실기`, affiliate: false, order: 1, approved: true },
  { id: "biv-book-1", certId: "business-info-visualization", kind: "book", title: "2026 최적합 경영정보시각화능력 필기", url: `${YES24}/177298836`, affiliate: false, order: 1, approved: true },
  { id: "biv-book-2", certId: "business-info-visualization", kind: "book", title: "2026 시나공 경영정보시각화능력 실기 파워BI", url: `${YES24}/147562292`, affiliate: false, order: 2, approved: true },
  { id: "ssa-book-1", certId: "social-survey-analyst-level-2", kind: "book", title: "2027 해커스 사회조사분석사 2급 필기 한권합격+무료특강", url: `${YES24}/199880813`, affiliate: false, order: 1, approved: true },
  { id: "csl1-book-1", certId: "computer-specialist-level-1", kind: "book", title: "2027 한 권으로 끝내는 시나공 컴활 1급 필기+실기", url: `${YES24}/196903957`, affiliate: false, order: 1, approved: true },
  { id: "csl1-course-1", certId: "computer-specialist-level-1", kind: "course", title: "[컴퓨터활용능력 1급] 이주희 실기 (2027 개편 시험 대비)", url: "https://pr.conects.com/saleinfo/detail/435960", affiliate: false, order: 1, approved: true },
  { id: "ipe-book-1", certId: "info-processing-engineer", kind: "book", title: "2027 수제비 정보처리기사 필기 기본서", url: `${YES24}/199254139`, affiliate: false, order: 1, approved: true },
  { id: "ipe-book-2", certId: "info-processing-engineer", kind: "book", title: "2027 이기적 정보처리기사 실기 최신문제집 2주 패스", url: `${YES24}/195827803`, affiliate: false, order: 2, approved: true },
  { id: "ipe-course-1", certId: "info-processing-engineer", kind: "course", title: "(2027 대비!) 일주일만에 합격하는 정보처리기사 실기", url: `${INFLEARN}/일주일만에-합격하는-정보처리기사-실기`, affiliate: false, order: 1, approved: true },
  { id: "gtq-book-1", certId: "gtq", kind: "book", title: "2027 이기적 GTQ 포토샵 1급 기본서(ver.CC)", url: `${YES24}/195811384`, affiliate: false, order: 1, approved: true },
  { id: "gtqi-book-1", certId: "gtqi", kind: "book", title: "2027 이기적 GTQ 일러스트 1급 기본서(ver.CC)", url: `${YES24}/192173379`, affiliate: false, order: 1, approved: true },
];
