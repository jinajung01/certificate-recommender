import type { Cert, CertId } from "./types";

/**
 * 자격증 10개: 소프트 런칭 7개(2026-12-22) + 서비스·경험디자인기사(2026-12-27, 디자인·예술 전공 수강생용) + 제외 예시 2개(정보관리기술사, 정보보안기사).
 * 7개의 응시자격·시험·합격 기준은 source에 적은 자료에서 옮겼고, 제외 예시 2개는 예시 문구다.
 * TODO(확인 필요): SQLD는 시행처 원문과 대조하지 못했다. 정보처리기사 필기 과목 수는 2027년 개편 원문 확인 전이라 적지 않았다
 */
const BASE_DATE = "2026-12-10";
const CHECKED_DATE = "2026-12-22";
const SOURCE = "Q-Net 종목 안내 (예시 데이터)";

export const certs: Cert[] = [
  {
    id: "info-processing-engineer",
    name: "정보처리기사",
    certType: "국가기술자격",
    grade: "기사",
    organizer: "한국산업인력공단",
    eligibility: "대학 졸업(예정)자(모든 학과) 또는 동일 직무 실무 경력 4년 이상 등",
    examType: "필기(객관식) · 실기(필답형)",
    passRule: "필기 과목당 40점 이상·평균 60점 이상, 실기 60점 이상",
    jobs: ["백엔드 개발자", "웹 개발자", "데이터 엔지니어"],
    baseDate: CHECKED_DATE,
    source: "Q-Net 종목 안내",
  },
  {
    id: "bigdata-analysis-engineer",
    name: "빅데이터분석기사",
    certType: "국가기술자격",
    grade: "기사",
    organizer: "한국데이터산업진흥원",
    eligibility: "대학 졸업(예정)자(전공 무관) 또는 직장 경력 4년 이상 등",
    examType: "필기(객관식 4과목) · 실기",
    passRule: "필기 과목당 40점 이상·평균 60점 이상, 실기 60점 이상",
    jobs: ["데이터 분석가", "데이터 사이언티스트", "AI·데이터 PM"],
    baseDate: CHECKED_DATE,
    source: "데이터자격검정 종목 안내",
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
    baseDate: CHECKED_DATE,
    source: "대한상공회의소 자격평가사업단 종목 안내",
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
  {
    id: "sqld",
    name: "SQLD",
    certType: "국가공인 민간자격",
    grade: "SQL 개발자",
    organizer: "한국데이터산업진흥원",
    eligibility: "제한 없음",
    examType: "필기(객관식 2과목). 실기 없음",
    passRule: "총점 60점 이상, 과목별 40% 이상",
    jobs: ["서비스 기획자", "데이터 분석가", "백엔드 개발자"],
    baseDate: CHECKED_DATE,
    source: "데이터자격검정 안내를 옮긴 민간 자료 (시행처 원문 대조 전)",
  },
  {
    id: "adsp",
    name: "ADsP",
    certType: "국가공인 민간자격",
    grade: "데이터분석 준전문가",
    organizer: "한국데이터산업진흥원",
    eligibility: "제한 없음",
    examType: "필기(객관식 3과목). 실기 없음",
    passRule: "총점 60점 이상, 과목별 40% 이상",
    jobs: ["서비스 기획자", "데이터 분석가"],
    baseDate: CHECKED_DATE,
    source: "데이터자격검정 종목 안내",
  },
  {
    id: "business-info-visualization",
    name: "경영정보시각화능력",
    certType: "국가기술자격",
    grade: "단일 등급",
    organizer: "대한상공회의소",
    eligibility: "제한 없음",
    examType: "필기(객관식 3과목) · 실기(컴퓨터 작업형)",
    passRule: "필기 과목당 40점 이상·평균 60점 이상, 실기 70점 이상",
    jobs: ["서비스 기획자", "PM", "데이터 분석가"],
    baseDate: CHECKED_DATE,
    source: "대한상공회의소 자격평가사업단 종목 안내",
  },
  {
    id: "social-survey-analyst-level-2",
    name: "사회조사분석사 2급",
    certType: "국가기술자격",
    grade: "2급",
    organizer: "한국산업인력공단",
    eligibility: "제한 없음",
    examType: "필기(객관식 3과목) · 실기(필답형·작업형)",
    passRule: "필기 과목당 40점 이상·평균 60점 이상, 실기 60점 이상",
    jobs: ["사용자 조사", "서비스 기획자", "시장 조사"],
    baseDate: CHECKED_DATE,
    source: "Q-Net 종목 안내, 국가데이터처 검정자격기준",
  },
  {
    id: "service-experience-design-engineer",
    name: "서비스·경험디자인기사",
    certType: "국가기술자격",
    grade: "기사",
    organizer: "한국디자인진흥원",
    eligibility: "관련 학과 대학 졸업(예정)자 또는 동일·유사 분야 실무 경력 4년 이상 등",
    examType: "필기(객관식 4과목) · 실기(필답형)",
    passRule: "필기 과목당 40점 이상·평균 60점 이상, 실기 60점 이상",
    jobs: ["서비스 기획자", "UX 디자이너", "사용자 조사"],
    baseDate: "2026-12-27",
    source: "Q-Net 종목 안내, 한국디자인진흥원 응시자격 안내",
  },
];

const certById = new Map<string, Cert>(certs.map((c) => [c.id, c]));

export function getCert(id: string): Cert | undefined {
  return certById.get(id);
}

export function isKnownCertId(id: string): id is CertId {
  return certById.has(id);
}
