import type { CertId, Posting } from "./types";

/**
 * 자격증별 채용 공고 (P-06). 2026-12-28부터 지어낸 예시 대신 실제 공고만 넣는다.
 * - 출처: 공공기관 채용정보시스템 잡알리오(job.alio.go.kr)의 공고 페이지와 첨부 공고문
 * - 자격증 이름이 공고나 공고문에 적힌 것만 넣고, 어떻게 쓰이는지를 benefit에 적는다
 * - 민간 채용 사이트(사람인·원티드)는 약관이 정보를 제3자에게 제공하는 것을 막아 쓰지 않는다
 * - 마감이 지난 공고는 화면에서 자동으로 사라진다 (src/lib/postings.ts)
 * families는 공고의 업무와 이어지는 희망 직무다(판단). 추천받은 직무와 다르면 상세에서 숨긴다 (2026-12-31 사용자 결정, more-recommendations)
 * 공고를 못 찾은 자격증은 비워 둔다. 비슷한 공고로 채우지 않는다
 */
export const POSTINGS_CHECKED_ON = "2026-12-28";
const SOURCE = "잡알리오(공공기관 채용정보시스템)";

type Notice = Omit<Posting, "id" | "certId" | "benefit"> & { key: string; certs: [CertId, string][] };

const alio = (idx: number) => `https://job.alio.go.kr/recruitview.do?idx=${idx}`;

/** 공고 하나가 여러 자격증에 걸리므로 공고별로 적고 아래에서 자격증별로 편다. 위에 있는 공고가 먼저 보인다 */
const notices: Notice[] = [
  {
    key: "pnuh-it-intern",
    families: ["dev", "infra", "it", "security"],
    job: "전산지원 체험형 청년인턴",
    company: "부산대학교병원",
    career: "신입",
    deadline: "2027-01-07",
    deadlineTime: "10:00",
    url: alio(308334),
    source: SOURCE,
    certs: [["info-processing-engineer", "지원하려면 꼭 있어야 해요"]],
  },
  {
    // 서류 자격증 표: 같은 표의 일반 기준. 사회조사분석사 2급의 점수 칸은 원문 표에서 확정하지 못해 점수를 적지 않는다
    key: "grac-monitoring",
    families: ["research", "operations"],
    job: "게임물 모니터링·확률형 아이템 조사 기간제",
    company: "게임물관리위원회",
    career: "신입·경력",
    deadline: "2027-01-04",
    deadlineTime: "15:00",
    url: alio(308233),
    source: SOURCE,
    certs: [
      ["social-survey-analyst-level-2", "서류 전형에서 자격증 점수로 인정해요"],
      ["computer-specialist-level-1", "서류 전형에서 자격증 점수로 인정해요"],
      ["computer-specialist-level-2", "서류 전형에서 자격증 점수로 인정해요"],
    ],
  },
  {
    key: "upa-office",
    families: ["office", "operations", "hr"],
    job: "사무행정 (육아휴직 대체 계약직)",
    company: "울산항만공사",
    career: "신입",
    deadline: "2027-01-06",
    deadlineTime: "12:00",
    url: alio(308341),
    source: SOURCE,
    certs: [
      ["computer-specialist-level-1", "서류 자격증 점수 30점 중 8점, 12월 30일 접수 시작"],
      ["computer-specialist-level-2", "서류 자격증 점수 30점 중 5점, 12월 30일 접수 시작"],
    ],
  },
  {
    key: "komount-staff",
    families: ["office", "operations"],
    job: "2027년 기간제 직원",
    company: "한국등산·트레킹지원센터",
    career: "신입·경력",
    deadline: "2027-01-07",
    deadlineTime: "16:00",
    url: alio(308312),
    source: SOURCE,
    certs: [
      ["itq", "한글·엑셀·파워포인트 자격을 우대해요"],
      ["computer-specialist-level-2", "자격증을 가진 사람을 우대해요"],
      ["computer-specialist-level-1", "자격증을 가진 사람을 우대해요"],
    ],
  },
  {
    // 공고문 붙임4. 공통(IT·국어)은 5점, ICT 직무 자격증은 10점 또는 8점. ICT 지원자는 공통 IT 가점에서 빠진다
    key: "koen-ict",
    families: ["dev", "infra", "it", "security", "data", "ai", "qa"],
    job: "2027년 신입사원 (ICT)",
    company: "한국남동발전",
    career: "신입",
    deadline: "2027-01-06",
    deadlineTime: "10:00",
    url: alio(308291),
    source: SOURCE,
    certs: [
      ["bigdata-analysis-engineer", "서류 가점 10점, 12월 29일 접수 시작"],
      ["adp", "서류 가점 10점, 12월 29일 접수 시작"],
      ["info-security-engineer", "서류 가점 10점, 12월 29일 접수 시작"],
      ["adsp", "서류 가점 8점, 12월 29일 접수 시작"],
      ["aice-associate", "서류 가점 8점, 12월 29일 접수 시작"],
      ["info-processing-engineer", "서류 가점 8점, 12월 29일 접수 시작"],
    ],
  },
  {
    key: "koen-general",
    families: ["office", "business", "hr", "quality"],
    job: "2027년 신입사원 (사무·기술)",
    company: "한국남동발전",
    career: "신입",
    deadline: "2027-01-06",
    deadlineTime: "10:00",
    url: alio(308291),
    source: SOURCE,
    certs: [
      ["info-processing-industrial-engineer", "서류 가점 5점 (ICT 직군 제외), 12월 29일 접수 시작"],
      ["computer-specialist-level-1", "서류 가점 5점 (ICT 직군 제외), 12월 29일 접수 시작"],
      ["kbs-korean", "3+급 이상이면 서류 가점 5점, 12월 29일 접수 시작"],
    ],
  },
];

export const postings: Posting[] = notices.flatMap(({ key, certs, ...notice }) =>
  certs.map(([certId, benefit]) => ({ ...notice, id: `${key}-${certId}`, certId, benefit })),
);

export function getPostings(certId: CertId): Posting[] {
  return postings.filter((p) => p.certId === certId);
}
