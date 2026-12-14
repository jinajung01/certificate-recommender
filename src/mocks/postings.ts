import type { CertId, Posting } from "./types";

/**
 * 자격증별 우대 공고 예시 (P-06). 회사 이름은 지어낸 예시이고, 링크는 공공 채용 사이트 첫 화면이다.
 * 개수로 D3 상태를 재현한다: 정보처리기사 4개(최대 개수 확인) / 빅데이터분석기사 2개 /
 * 컴퓨터활용능력 1급 1개(D3P) / 정보관리기술사 0개(D3N) / 정보보안기사 1개 + 출처 없는 공고 1개(숨김 확인).
 * TODO(확인 필요): Figma 프로토타입 값과 대조. 마감 지난 공고 처리는 미정이라 넣지 않았다 (P-06)
 */
const WORK24 = "https://www.work24.go.kr/";
const SOURCE = "고용24 채용정보 (예시 데이터)";

export const postings: Posting[] = [
  { id: "p-ip-1", certId: "info-processing-engineer", job: "백엔드 개발자", company: "가람소프트", career: "신입", deadline: "2027-02-28", url: WORK24, source: SOURCE },
  { id: "p-ip-2", certId: "info-processing-engineer", job: "웹 개발자", company: "누리시스템", career: "신입·경력 1년", deadline: "2027-03-15", url: WORK24, source: SOURCE },
  { id: "p-ip-3", certId: "info-processing-engineer", job: "데이터 엔지니어", company: "다온데이터", career: "경력 2년 이상", deadline: "2027-03-31", url: WORK24, source: SOURCE },
  { id: "p-ip-4", certId: "info-processing-engineer", job: "SI 개발자", company: "라온아이티", career: "신입", deadline: "2027-04-10", url: WORK24, source: SOURCE },
  { id: "p-bd-1", certId: "bigdata-analysis-engineer", job: "데이터 분석가", company: "마루애널리틱스", career: "신입", deadline: "2027-02-20", url: WORK24, source: SOURCE },
  { id: "p-bd-2", certId: "bigdata-analysis-engineer", job: "데이터 사이언티스트", company: "바다랩", career: "경력 1년 이상", deadline: "2027-03-20", url: WORK24, source: SOURCE },
  { id: "p-cs-1", certId: "computer-specialist-level-1", job: "사무 행정", company: "새봄물류", career: "신입", deadline: "2027-02-14", url: WORK24, source: SOURCE },
  { id: "p-is-1", certId: "info-security-engineer", job: "보안 관제", company: "아라시큐리티", career: "신입", deadline: "2027-03-05", url: WORK24, source: SOURCE },
  { id: "p-is-2", certId: "info-security-engineer", job: "정보보호 담당자", company: "자람정보", career: "경력 3년 이상", deadline: "2027-03-25", url: WORK24, source: "" },
];

export function getPostings(certId: CertId): Posting[] {
  return postings.filter((p) => p.certId === certId);
}
