/**
 * Mock 데이터 타입 (app-foundation design 3).
 * 일정·응시료·공고 값은 예시다. 화면에는 기준일·출처와 함께만 보여 준다 (P-05, CLAUDE.md 4).
 */

/** 자격증 목록 (상세 정보가 있는 27개 + 간단 정보만 있는 국가공인 민간자격 9개 + 제외 예시 2개). 이 목록 밖 자격증은 화면에 만들지 않는다 (AI 명세 ②, P-02) */
export const CERT_IDS = [
  "info-processing-engineer",
  "bigdata-analysis-engineer",
  "computer-specialist-level-1",
  "info-management-pe",
  "info-security-engineer",
  "sqld",
  "adsp",
  "business-info-visualization",
  "social-survey-analyst-level-2",
  "service-experience-design-engineer",
  "gtq",
  "gtqi",
  "linux-master-level-2",
  "network-administrator-level-2",
  "sqlp",
  "adp",
  "aice-associate",
  "web-design-craftsman",
  "computer-graphics-craftsman",
  "programming-craftsman",
  "info-processing-industrial-engineer",
  "visual-design-engineer",
  "visual-design-industrial-engineer",
  "colorist-engineer",
  "multimedia-content-expert",
  "game-planning-expert",
  "elearning-manager",
  "computer-specialist-level-2",
  "ecommerce-manager-level-2",
  "itq",
  "kbs-korean",
  "tesat",
  "architecture-engineer",
  "architecture-industrial-engineer",
  "interior-architecture-engineer",
  "interior-architecture-industrial-engineer",
  "interior-architecture-craftsman",
  "architectural-cad-craftsman",
  "quality-management-engineer",
  "human-factors-engineer",
  "embedded-engineer",
  "vocational-counselor-level-2",
] as const;
// TODO(확인 필요): Day 10 AI 명세에 cert_id 표기 규칙이 없음. 실제 cert_catalog ID 형식과 맞춘다

export type CertId = (typeof CERT_IDS)[number];

/** 출처·기준일을 함께 가진 값. 승인 전(approved=false)이거나 출처·기준일이 비면 "확인 중" (P-05) */
export type Sourced<T> = {
  value: T;
  /** 기준일 YYYY-MM-DD */
  baseDate: string;
  source: string;
  approved: boolean;
};

/** D3 요약 카드 정보 (Day 10 D3 노출 문구의 변수) */
export type Cert = {
  id: CertId;
  name: string;
  certType: string;
  grade: string;
  organizer: string;
  eligibility: string;
  examType: string;
  passRule: string;
  jobs: string[];
  /** 요약 정보의 기준일 YYYY-MM-DD */
  baseDate: string;
  source: string;
  /** 시행처 공식 사이트. 일정·비용·공부법(D4)이 아직 없는 자격증에만 둔다. D3에서 D4 버튼 대신 이 링크를 보여 준다 */
  officialUrl?: string;
  /** 응시료. 일정 데이터(D4)가 없는 자격증에만 적는다. 기준일·출처는 요약 카드의 것을 함께 보여 준다 (P-05) */
  fee?: string;
  /** 다음 정기시험 한 회차. fee와 같은 조건으로만 쓴다 */
  nextExam?: { round: string; apply: Period; examDate: string };
};

/** D3 우대 공고 (P-06). 2026-12-28부터 실제 공고만 넣는다 */
export type Posting = {
  id: string;
  certId: CertId;
  job: string;
  company: string;
  career: string;
  /** 마감일 YYYY-MM-DD */
  deadline: string;
  /** 마감 시각 HH:MM (한국 시간). 없으면 그날 끝까지 */
  deadlineTime?: string;
  /** 이 공고에서 자격증이 어떻게 쓰이는지. 공고문에 적힌 내용만 쓴다 */
  benefit?: string;
  url: string;
  /** 출처가 없는 공고는 화면에서 숨긴다 (P-06) */
  source: string;
  /** 이 공고와 이어지는 희망 직무 계열. 다른 직무를 고른 사람에게는 보여 주지 않는다 (more-recommendations) */
  families?: readonly JobFamily[];
};

/** 희망 직무 계열. 분류 규칙은 recommend-rules.ts의 jobFamily */
export type JobFamily = "planning" | "office" | "dev" | "it" | "security" | "data" | "research" | "design" | "media" | "infra" | "architecture" | "qa" | "quality" | "ai" | "operations" | "business" | "hr" | "undecided" | "other";

export type Period = { start: string; end: string };

export type StudyGuide = { title: string; desc: string };

/** 이미 끝난 회차. 남은 날을 세거나 다음 날짜를 추정하는 데 쓰지 않는다 */
export type PreviousRound = { year: number; round: string; apply: Period; examDate?: string };

/** D4 일정·비용·공부법. 칸마다 승인 여부를 따로 가진다 (D4 / D4P / D4N) */
export type Schedule = {
  certId: CertId;
  /** 화면 위쪽 "기준일 {baseDate}" */
  baseDate: string;
  applyUrl: Sourced<string>;
  /** 상시시험 안내. 있으면 정해진 접수일·시험일이 없어 아래 날짜 칸 대신 보여 준다 */
  alwaysOpen?: Sourced<string>;
  /** 상시 접수지만 시험 날짜는 시행처가 정하는 시험(경영정보시각화능력)의 안내. 없으면 "정해진 시험일이 없어요" */
  alwaysOpenExam?: Sourced<string>;
  /** 실기가 없는 시험 (SQLD, ADsP). 실기 칸을 만들지 않는다 */
  writtenOnly?: boolean;
  /** 필기·실기가 아니라 1차·2차로 나뉘는 시험(리눅스마스터)의 칸 이름. 없으면 필기·실기 */
  stageLabels?: { written: string; practical: string };
  writtenApply?: Sourced<Period>;
  practicalApply?: Sourced<Period>;
  /** 하루면 날짜, CBT처럼 여러 날이면 기간 */
  writtenExamDate?: Sourced<string | Period>;
  /** 실기(2차) 시험일·응시료는 Day 10 D4에 없는 칸이라, 원문 값을 넣은 시험에만 보인다 */
  practicalExamDate?: Sourced<string | Period>;
  /** 다음 일정이 공지되기 전에 참고로 보여 줄 지난 회차 (past-schedule). 시행처에서 확인한 값만 넣고, 확인하지 못한 칸은 비운다 */
  previousRound?: Sourced<PreviousRound>;
  writtenFee: Sourced<number>;
  practicalFee?: Sourced<number>;
  writtenStudy: Sourced<StudyGuide>;
  practicalStudy?: Sourced<StudyGuide>;
};

/* ---------- AI 응답 (Day 10 AI 명세 ③ Output) ---------- */

export type AiStatus = "need_more_info" | "recommended" | "out_of_scope";

export type NextQuestion = {
  field: "major" | "target_job" | "education_level";
  text: string;
  /** 0~5개 */
  options: string[];
};

export type CertReason = { cert_id: string; reason: string };

export type AiResponse = {
  status: AiStatus;
  next_question?: NextQuestion;
  /** 0~3개 */
  recommendations: CertReason[];
  /** 0개 이상 */
  excluded: CertReason[];
};

/** P-04 학력 선택지 5개 (Day 10 D1-1 노출 문구) */
export const EDUCATION_LEVELS = [
  "고등학교 졸업",
  "전문대 졸업(예정)",
  "대학교 졸업(예정)",
  "대학교 재학",
  "기타",
] as const;

export type EducationLevel = (typeof EDUCATION_LEVELS)[number];

/** 응시 자격이 갈리는 학력의 세부 (2026-12-29). 문장에 적었을 때만 읽고 따로 묻지 않는다 (P-04, P-08) */
export type EducationDetail = "마지막 학년" | "저학년" | "2년제" | "3년제";

/** AI에 보내는 입력. 전공·학력·경력·희망 직무 외 개인정보는 받지 않는다 (P-04, P-08) */
export type RecommendationInput = {
  user_message: string;
  major?: string;
  target_job?: string;
  education_level?: EducationLevel;
  education_detail?: EducationDetail;
  career?: string;
};
