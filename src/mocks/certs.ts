import type { Cert, CertId } from "./types";

/**
 * 자격증 5개 (CLAUDE.md 4 프로토타입 예시).
 * 응시 가능 예시: 정보처리기사, 빅데이터분석기사, 컴퓨터활용능력 1급 / 제외 예시: 정보관리기술사, 정보보안기사.
 * 응시자격·시험·합격 기준은 요약한 예시 문구다.
 * TODO(확인 필요): Figma 프로토타입 값과 대조하고, 실제 서비스 전 시행처 공고로 검수한다 (P-05)
 */
const BASE_DATE = "2026-12-10";
const SOURCE = "Q-Net 종목 안내 (예시 데이터)";

export const certs: Cert[] = [
  {
    id: "info-processing-engineer",
    name: "정보처리기사",
    certType: "국가기술자격",
    grade: "기사",
    organizer: "한국산업인력공단",
    eligibility: "관련 학과 대학 졸업(예정)자 또는 동일 직무 실무 경력 4년 이상 등",
    examType: "필기(객관식 5과목) · 실기(필답형)",
    passRule: "필기 과목당 40점 이상·평균 60점 이상, 실기 60점 이상",
    jobs: ["백엔드 개발자", "웹 개발자", "데이터 엔지니어"],
    baseDate: BASE_DATE,
    source: SOURCE,
  },
  {
    id: "bigdata-analysis-engineer",
    name: "빅데이터분석기사",
    certType: "국가기술자격",
    grade: "기사",
    organizer: "한국데이터산업진흥원",
    eligibility: "대학 졸업(예정)자 또는 동일 직무 실무 경력 4년 이상 등",
    examType: "필기(객관식 4과목) · 실기(작업형)",
    passRule: "필기 과목당 40점 이상·평균 60점 이상, 실기 60점 이상",
    jobs: ["데이터 분석가", "데이터 사이언티스트"],
    baseDate: BASE_DATE,
    source: "데이터자격검정 종목 안내 (예시 데이터)",
  },
  {
    id: "computer-specialist-level-1",
    name: "컴퓨터활용능력 1급",
    certType: "국가기술자격",
    grade: "1급",
    organizer: "대한상공회의소",
    eligibility: "제한 없음",
    examType: "필기(객관식 3과목) · 실기(컴퓨터 작업형)",
    passRule: "필기 과목당 40점 이상·평균 60점 이상, 실기 과목별 70점 이상",
    jobs: ["사무 행정", "데이터 입력·관리", "데이터 분석가"],
    baseDate: BASE_DATE,
    source: "대한상공회의소 자격평가사업단 종목 안내 (예시 데이터)",
  },
  {
    id: "info-management-pe",
    name: "정보관리기술사",
    certType: "국가기술자격",
    grade: "기술사",
    organizer: "한국산업인력공단",
    eligibility: "기사 취득 후 동일 직무 실무 경력 4년 이상 등",
    examType: "필기(단답형·주관식 논술형) · 면접",
    passRule: "필기 60점 이상, 면접 60점 이상",
    jobs: ["IT 컨설턴트", "정보시스템 감리"],
    baseDate: BASE_DATE,
    source: SOURCE,
  },
  {
    id: "info-security-engineer",
    name: "정보보안기사",
    certType: "국가기술자격",
    grade: "기사",
    organizer: "한국인터넷진흥원",
    eligibility: "관련 학과 대학 졸업(예정)자 또는 동일 직무 실무 경력 4년 이상 등",
    examType: "필기(객관식 5과목) · 실기(필답형)",
    passRule: "필기 과목당 40점 이상·평균 60점 이상, 실기 60점 이상",
    jobs: ["보안 관제", "정보보호 담당자"],
    baseDate: BASE_DATE,
    source: "한국인터넷진흥원 종목 안내 (예시 데이터)",
  },
];

const certById = new Map<string, Cert>(certs.map((c) => [c.id, c]));

export function getCert(id: string): Cert | undefined {
  return certById.get(id);
}

export function isKnownCertId(id: string): id is CertId {
  return certById.has(id);
}
