import type { CertId, EducationLevel } from "./types";

/**
 * 응시 자격 규칙 Mock: 제외된 자격증의 "응시 가능 시점" (excluded-eligibility-timing design 1).
 * 시점은 AI 문구가 아니라 운영자가 검수한 이 규칙에서만 나온다 (AI 명세 ②, KAN-42).
 * 날짜가 아니라 조건 문장으로 둔다. 날짜를 계산하려면 졸업 예정일 등 추가 정보가 필요해 P-08과 충돌한다.
 * TODO(확인 필요): KAN-39 상위 20개 종목 규칙 미정. 아래 문구는 Q-Net 기준을 단순화한 예시이며 검수 전
 */
export type EligibilityRule = {
  certId: CertId;
  /** 이 학력일 때의 규칙. "any"는 학력과 무관한 규칙(학력별 규칙이 없을 때 쓴다) */
  educationLevel: EducationLevel | "any";
  /** 응시 가능 시점(조건) */
  availableWhen: string;
  /** 운영자 승인 여부. 승인 전이면 화면에 "확인 중" */
  approved: boolean;
};

const ENGINEER_RULES = (certId: CertId): EligibilityRule[] => [
  { certId, educationLevel: "대학교 재학", availableWhen: "4년제 대학 마지막 학년부터", approved: true },
  {
    certId,
    educationLevel: "고등학교 졸업",
    availableWhen: "같은 분야 실무 경력 4년 이상이 되면",
    approved: true,
  },
  { certId, educationLevel: "전문대 졸업(예정)", availableWhen: "졸업 후 같은 분야 실무 경력 2년(3년제는 1년) 이상이 되면", approved: true },
  // "기타"는 규칙이 없다 → "확인 중" (규칙 없는 조합 재현)
];

/** 관련 학과여야 학력으로 응시할 수 있는 기사 (Q-Net 응시자격 안내) */
const MAJOR_ENGINEER_RULES = (certId: CertId): EligibilityRule[] => [
  { certId, educationLevel: "대학교 재학", availableWhen: "관련 학과라면 마지막 학년부터", approved: true },
  { certId, educationLevel: "고등학교 졸업", availableWhen: "같은 분야 실무 경력 4년 이상이 되면", approved: true },
  { certId, educationLevel: "전문대 졸업(예정)", availableWhen: "관련 학과라면 졸업 후 같은 분야 실무 경력 2년(3년제는 1년) 이상이 되면", approved: true },
];

export const eligibilityRules: EligibilityRule[] = [
  ...MAJOR_ENGINEER_RULES("architecture-engineer"),
  ...MAJOR_ENGINEER_RULES("interior-architecture-engineer"),
  ...ENGINEER_RULES("info-processing-engineer"),
  // 빅데이터분석기사는 직무 분야를 따지지 않는 직장 경력이다 (데이터자격검정 응시자격)
  { certId: "bigdata-analysis-engineer", educationLevel: "대학교 재학", availableWhen: "4년제 대학 마지막 학년부터", approved: true },
  { certId: "bigdata-analysis-engineer", educationLevel: "고등학교 졸업", availableWhen: "직장 경력 4년 이상이 되면", approved: true },
  {
    certId: "bigdata-analysis-engineer",
    educationLevel: "전문대 졸업(예정)",
    availableWhen: "졸업 후 직장 경력 2년(3년제는 1년) 이상이 되면",
    approved: true,
  },
  // 정보보안기사는 학과와 직무 분야를 구분하지 않는다. 학력·경력 조건은 그대로 있다 (한국방송통신전파진흥원 응시자격 안내)
  { certId: "info-security-engineer", educationLevel: "대학교 재학", availableWhen: "4년제 대학 마지막 학년부터", approved: true },
  { certId: "info-security-engineer", educationLevel: "고등학교 졸업", availableWhen: "실무 경력 4년 이상이 되면", approved: true },
  {
    certId: "info-security-engineer",
    educationLevel: "전문대 졸업(예정)",
    availableWhen: "졸업 후 실무 경력 2년(3년제는 1년) 이상이 되면",
    approved: true,
  },
  // 서비스·경험디자인기사는 관련 학과여야 학력으로 응시할 수 있다 (한국디자인진흥원 응시자격 안내)
  { certId: "service-experience-design-engineer", educationLevel: "대학교 재학", availableWhen: "관련 학과라면 4년제 대학 마지막 학년부터", approved: true },
  { certId: "service-experience-design-engineer", educationLevel: "고등학교 졸업", availableWhen: "같은 분야 실무 경력 4년 이상이 되면", approved: true },
  {
    certId: "service-experience-design-engineer",
    educationLevel: "전문대 졸업(예정)",
    availableWhen: "관련 학과라면 졸업 후 같은 분야 실무 경력 2년(3년제는 1년) 이상이 되면",
    approved: true,
  },
  { certId: "info-management-pe", educationLevel: "any", availableWhen: "기사 취득 후 같은 분야 실무 경력 4년 이상이 되면", approved: true },
  { certId: "adp", educationLevel: "any", availableWhen: "ADsP를 취득하거나, 학사 취득 후 실무 경력 3년 이상이 되면", approved: true },
  // 컴퓨터활용능력 1급, SQLD, ADsP, 경영정보시각화능력, 사회조사분석사 2급과 GTQ, GTQi, 리눅스마스터 2급, 네트워크관리사 2급은 응시 제한이 없어 제외되지 않는다
];
