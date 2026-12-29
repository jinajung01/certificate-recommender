import type { CertId } from "./types";

/**
 * D5 교재·강의 Mock (study-materials design 1).
 * 순서는 운영자가 정한 `order`만 쓴다. 수수료 값은 데이터에 두지 않는다 (P-10, NFR-04).
 * 이름에 "(예시)"를 붙이고 링크는 예시 주소다. 실제 상품처럼 보이지 않게 한다 (CLAUDE.md 4).
 * 시나리오: 정보처리기사 = 교재 3(+초과 1) + 강의 2(+승인 전 1), 비제휴가 1번 → D5
 *          빅데이터분석기사 = 교재만 → D5P / 컴퓨터활용능력 1급 = 없음 → D5N
 * 실제 상품을 넣는 법: 예시 줄을 지우고 title(실제 이름), url(판매처 상품 페이지), affiliate(제휴 링크인지), order, approved를 채운다.
 *          항목이 있는 자격증만 상세 화면에 [추천 교재·강의 보기]가 생긴다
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

/** 아직 상품이 정해지지 않은 예시 주소. 이 주소의 항목은 외부로 보내지 않는다 (lib/materials.ts isExampleMaterial) */
export const EXAMPLE_URL = "https://example.com/study-materials";

export const materials: Material[] = [
  // 정보처리기사 (D5)
  { id: "ipe-book-1", certId: "info-processing-engineer", kind: "book", title: "정보처리기사 필기 기본서 (예시)", url: `${EXAMPLE_URL}/ipe-book-1`, affiliate: false, order: 1, approved: true },
  { id: "ipe-book-2", certId: "info-processing-engineer", kind: "book", title: "정보처리기사 필기 기출문제집 (예시)", url: `${EXAMPLE_URL}/ipe-book-2`, affiliate: true, order: 2, approved: true },
  { id: "ipe-book-3", certId: "info-processing-engineer", kind: "book", title: "정보처리기사 실기 기본서 (예시)", url: `${EXAMPLE_URL}/ipe-book-3`, affiliate: true, order: 3, approved: true },
  { id: "ipe-book-4", certId: "info-processing-engineer", kind: "book", title: "정보처리기사 실기 기출문제집 (예시)", url: `${EXAMPLE_URL}/ipe-book-4`, affiliate: true, order: 4, approved: true },
  { id: "ipe-course-1", certId: "info-processing-engineer", kind: "course", title: "정보처리기사 필기 한 번에 끝내기 강의 (예시)", url: `${EXAMPLE_URL}/ipe-course-1`, affiliate: true, order: 1, approved: true },
  { id: "ipe-course-2", certId: "info-processing-engineer", kind: "course", title: "정보처리기사 실기 코딩 문제 풀이 강의 (예시)", url: `${EXAMPLE_URL}/ipe-course-2`, affiliate: false, order: 2, approved: true },
  { id: "ipe-course-3", certId: "info-processing-engineer", kind: "course", title: "정보처리기사 요약 특강 (예시)", url: `${EXAMPLE_URL}/ipe-course-3`, affiliate: true, order: 3, approved: false },

  // 빅데이터분석기사 (D5P: 교재만)
  { id: "bda-book-1", certId: "bigdata-analysis-engineer", kind: "book", title: "빅데이터분석기사 필기 기본서 (예시)", url: `${EXAMPLE_URL}/bda-book-1`, affiliate: true, order: 1, approved: true },
  { id: "bda-book-2", certId: "bigdata-analysis-engineer", kind: "book", title: "빅데이터분석기사 실기 R·파이썬 (예시)", url: `${EXAMPLE_URL}/bda-book-2`, affiliate: false, order: 2, approved: true },

  // 정보보안기사: 교재 1 + 강의 1
  { id: "ise-book-1", certId: "info-security-engineer", kind: "book", title: "정보보안기사 필기 기본서 (예시)", url: `${EXAMPLE_URL}/ise-book-1`, affiliate: true, order: 1, approved: true },
  { id: "ise-course-1", certId: "info-security-engineer", kind: "course", title: "정보보안기사 실기 서술형 대비 강의 (예시)", url: `${EXAMPLE_URL}/ise-course-1`, affiliate: true, order: 1, approved: true },

  // 컴퓨터활용능력 1급·정보관리기술사: 없음 (D5N)
];
