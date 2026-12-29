import type { Material } from "./materials";

/** 테스트용 예시 목록. 화면에는 쓰지 않는다. 제휴·비제휴 섞임, 상한 초과, 승인 전 항목을 재현한다 */
const EXAMPLE = "https://example.com/study-materials";

export const exampleMaterials: Material[] = [
  // 정보처리기사 (D5)
  { id: "ipe-book-1", certId: "info-processing-engineer", kind: "book", title: "정보처리기사 필기 기본서 (예시)", url: `${EXAMPLE}/ipe-book-1`, affiliate: false, order: 1, approved: true },
  { id: "ipe-book-2", certId: "info-processing-engineer", kind: "book", title: "정보처리기사 필기 기출문제집 (예시)", url: `${EXAMPLE}/ipe-book-2`, affiliate: true, order: 2, approved: true },
  { id: "ipe-book-3", certId: "info-processing-engineer", kind: "book", title: "정보처리기사 실기 기본서 (예시)", url: `${EXAMPLE}/ipe-book-3`, affiliate: true, order: 3, approved: true },
  { id: "ipe-book-4", certId: "info-processing-engineer", kind: "book", title: "정보처리기사 실기 기출문제집 (예시)", url: `${EXAMPLE}/ipe-book-4`, affiliate: true, order: 4, approved: true },
  { id: "ipe-course-1", certId: "info-processing-engineer", kind: "course", title: "정보처리기사 필기 한 번에 끝내기 강의 (예시)", url: `${EXAMPLE}/ipe-course-1`, affiliate: true, order: 1, approved: true },
  { id: "ipe-course-2", certId: "info-processing-engineer", kind: "course", title: "정보처리기사 실기 코딩 문제 풀이 강의 (예시)", url: `${EXAMPLE}/ipe-course-2`, affiliate: false, order: 2, approved: true },
  { id: "ipe-course-3", certId: "info-processing-engineer", kind: "course", title: "정보처리기사 요약 특강 (예시)", url: `${EXAMPLE}/ipe-course-3`, affiliate: true, order: 3, approved: false },

  // 빅데이터분석기사 (D5P: 교재만)
  { id: "bda-book-1", certId: "bigdata-analysis-engineer", kind: "book", title: "빅데이터분석기사 필기 기본서 (예시)", url: `${EXAMPLE}/bda-book-1`, affiliate: true, order: 1, approved: true },
  { id: "bda-book-2", certId: "bigdata-analysis-engineer", kind: "book", title: "빅데이터분석기사 실기 R·파이썬 (예시)", url: `${EXAMPLE}/bda-book-2`, affiliate: false, order: 2, approved: true },

  // 정보보안기사: 교재 1 + 강의 1
  { id: "ise-book-1", certId: "info-security-engineer", kind: "book", title: "정보보안기사 필기 기본서 (예시)", url: `${EXAMPLE}/ise-book-1`, affiliate: true, order: 1, approved: true },
  { id: "ise-course-1", certId: "info-security-engineer", kind: "course", title: "정보보안기사 실기 서술형 대비 강의 (예시)", url: `${EXAMPLE}/ise-course-1`, affiliate: true, order: 1, approved: true },
];
