import type { AiResponse, CertReason, RecommendationInput } from "./types";

/**
 * AI 응답 Mock (Day 10 AI 명세 ③ Output 형식 그대로).
 * 응시 가능 여부는 입력한 학력으로 설명되게 만들었다. 추천·제외 이유 문구는 예시다.
 * TODO(확인 필요): Day 10에 제외 이유 문구가 없음. Figma 프로토타입 문구와 대조한다
 * 제외 이유에는 시점을 쓰지 않는다. 응시 가능 시점은 검수 규칙(eligibility-rules.ts)에서만 나온다 (excluded-eligibility-timing)
 */

/** 시나리오 A: 응시 가능 3개 → D2 */
export const recommendedThree: AiResponse = {
  status: "recommended",
  recommendations: [
    {
      cert_id: "bigdata-analysis-engineer",
      reason: "데이터 분석 직무 공고에서 자주 우대하고, 대학 졸업(예정)으로 응시할 수 있어요.",
    },
    {
      cert_id: "info-processing-engineer",
      reason: "컴퓨터공학 전공과 바로 이어지고, 데이터를 다루는 개발 직무에서도 우대해요.",
    },
    {
      cert_id: "computer-specialist-level-1",
      reason: "응시 제한이 없고, 데이터 정리·분석 업무의 기본기를 보여 줄 수 있어요.",
    },
  ],
  excluded: [
    {
      cert_id: "info-management-pe",
      reason: "기사를 먼저 취득하고 같은 분야 실무 경력을 쌓아야 해서 지금은 응시할 수 없어요.",
    },
  ],
};

/** 시나리오 B: 응시 가능 1개 → D2P */
export const recommendedOne: AiResponse = {
  status: "recommended",
  recommendations: [
    {
      cert_id: "computer-specialist-level-1",
      reason: "응시 제한이 없고, 사무·데이터 관리 직무 공고에서 자주 우대해요.",
    },
  ],
  excluded: [
    {
      cert_id: "info-processing-engineer",
      reason: "고등학교 졸업이면 같은 분야 실무 경력이 있어야 응시할 수 있어요.",
    },
    {
      cert_id: "info-security-engineer",
      reason: "고등학교 졸업이면 같은 분야 실무 경력이 있어야 응시할 수 있어요.",
    },
  ],
};

/** 시나리오 C: 응시 가능 0개 → D2N */
export const recommendedNone: AiResponse = {
  status: "recommended",
  recommendations: [],
  excluded: [
    {
      cert_id: "info-security-engineer",
      reason: "대학교 재학 중에는 아직 응시할 수 없어요.",
    },
    {
      cert_id: "info-processing-engineer",
      reason: "대학교 재학 중에는 아직 응시할 수 없어요.",
    },
    {
      cert_id: "info-management-pe",
      reason: "기사를 먼저 취득하고 같은 분야 실무 경력을 쌓아야 해요.",
    },
  ],
};

/** 희망 직무가 PM·기획 계열인지. 소프트 런칭 테스트 대상(AI PM 수강생)용 */
export function isPlanningJob(targetJob: string): boolean {
  return /(^|[^a-z])(pm|po)([^a-z]|$)|기획|프로덕트/i.test(targetJob);
}

const PM_REASONS = {
  sqld: "서비스 지표를 직접 뽑아 볼 때 쓰는 SQL을 익힐 수 있고, 응시 제한이 없어요.",
  adsp: "데이터 분석의 기본 개념을 필기시험 한 번으로 보여 줄 수 있고, 응시 제한이 없어요.",
  "business-info-visualization": "지표를 대시보드로 만들고 읽는 연습이 되고, 응시 제한이 없어요.",
  "social-survey-analyst-level-2": "설문 설계와 통계를 다뤄 사용자 조사에 도움이 되고, 응시 제한이 없어요.",
  "bigdata-analysis-engineer": "AI·데이터 제품을 이해하는 근거가 되고, 대학 졸업(예정)이면 전공과 관계없이 응시할 수 있어요.",
  "info-processing-engineer": "개발자와 협업할 때 필요한 기본 지식을 보여 주고, 대학 졸업(예정)으로 응시할 수 있어요.",
} as const;

type PmCertId = keyof typeof PM_REASONS;

/**
 * PM·기획 직무 Mock 추천. 전공·학력으로 정해진 순서에서 고른다 (AI가 아니라 규칙).
 * 순서는 "AI PM 수강생용 자격증 7개" 문서의 조합 결과를 따른다. 실제 수강생 결과가 나오면 바꾼다.
 * TODO(확인 필요): 실제 AI 연동(KAN-16) 때 없앤다
 */
export function planningResponse(input: RecommendationInput): AiResponse {
  const major = input.major ?? "";
  const graduate = input.education_level === "대학교 졸업(예정)";
  const noCareer = !input.career || input.career === "없음";

  let picks: PmCertId[] = ["sqld", "adsp", "business-info-visualization"];
  if (graduate && /컴퓨터|소프트웨어|정보통신|전산/.test(major)) {
    picks = ["info-processing-engineer", "sqld", "bigdata-analysis-engineer"];
  } else if (graduate && /통계|수학/.test(major)) {
    picks = ["bigdata-analysis-engineer", "sqld", "social-survey-analyst-level-2"];
  } else if (/심리|사회/.test(major)) {
    picks = ["social-survey-analyst-level-2", "adsp", "business-info-visualization"];
  }

  // 경력이 있으면 기사 응시 자격이 생길 수 있어 제외로 단정하지 않는다
  const excluded: CertReason[] = graduate
    ? [{ cert_id: "info-management-pe", reason: "기사를 먼저 취득하고 같은 분야 실무 경력을 쌓아야 해서 지금은 응시할 수 없어요." }]
    : noCareer && input.education_level !== "기타"
      ? (["bigdata-analysis-engineer", "info-processing-engineer"] as const).map((cert_id) => ({
          cert_id,
          reason: "기사 시험은 대학 졸업(예정)이나 정해진 경력이 있어야 응시할 수 있어요.",
        }))
      : [];

  return {
    status: "recommended",
    recommendations: picks.map((cert_id) => ({ cert_id, reason: PM_REASONS[cert_id] })),
    excluded,
  };
}

/** 전공이 빠짐 → D1-1 전공 질문. 버튼 없이 입력칸으로 답한다 */
export const needMajor: AiResponse = {
  status: "need_more_info",
  next_question: {
    field: "major",
    // TODO(확인 필요): Day 10에 전공 질문 문구가 없음 (D1-1에는 직무·학력 문구만 있음)
    text: "전공을 알려 주세요.",
    options: [],
  },
  recommendations: [],
  excluded: [],
};

/** 목표 직무가 빠짐 → D1-1 직무 질문 (Day 10 D1-1 문구) */
export const needTargetJob: AiResponse = {
  status: "need_more_info",
  next_question: {
    field: "target_job",
    text: "목표 직무도 알려 주세요. 아래에서 골라 주세요.",
    options: ["데이터 분석가", "백엔드 개발자", "아직 모르겠어요"],
  },
  recommendations: [],
  excluded: [],
};
// TODO(확인 필요): 직무 버튼이 전공에 따라 바뀌는지 미정 (Day 10 D1-1)

/** 학력 요건 자격증이 후보에 있는데 학력이 없음 → D1-1 학력 질문 (P-04) */
export const needEducation: AiResponse = {
  status: "need_more_info",
  next_question: {
    field: "education_level",
    text: "최종 학력을 골라 주세요.",
    options: ["고등학교 졸업", "전문대 졸업(예정)", "대학교 졸업(예정)", "대학교 재학", "기타"],
  },
  recommendations: [],
  excluded: [],
};

/** 범위 밖 질문 (P-02) */
export const outOfScope: AiResponse = {
  status: "out_of_scope",
  recommendations: [],
  excluded: [],
};

/** 형식이 깨진 응답 (AI 명세 ⑤ 파싱 실패 재현용) */
export const malformedResponse: unknown = { status: "recommended", recommendations: "정보처리기사" };

/** 목록 밖 cert_id가 섞인 응답 (AI 명세 ⑤ 해당 항목만 제거 재현용) */
export const withUnknownCert: AiResponse = {
  status: "recommended",
  recommendations: [
    { cert_id: "info-processing-engineer", reason: "전공과 바로 이어져요." },
    { cert_id: "toeic", reason: "목록 밖 항목 (화면에서 빠져야 함)" },
  ],
  excluded: [{ cert_id: "unknown-cert", reason: "목록 밖 항목 (화면에서 빠져야 함)" }],
};

/**
 * 시연·테스트 시나리오: 입력(전공·학력·경력·희망 직무만, P-08)과 기대 응답을 짝지었다.
 * demo-controls의 [예시 데이터 채우기]가 이 입력을 쓴다.
 */
export type MockScenario = {
  id: "three" | "one" | "none";
  /** 기대 화면 */
  screen: "D2" | "D2P" | "D2N";
  input: Required<Pick<RecommendationInput, "major" | "target_job" | "education_level">> &
    Pick<RecommendationInput, "career">;
  response: AiResponse;
};

export const scenarios: MockScenario[] = [
  {
    id: "three",
    screen: "D2",
    input: {
      major: "컴퓨터공학",
      education_level: "대학교 졸업(예정)",
      career: "없음",
      target_job: "데이터 분석가",
    },
    response: recommendedThree,
  },
  {
    id: "one",
    screen: "D2P",
    input: {
      major: "경영",
      education_level: "고등학교 졸업",
      career: "없음",
      target_job: "사무 행정",
    },
    response: recommendedOne,
  },
  {
    id: "none",
    screen: "D2N",
    input: {
      major: "정보보호학",
      education_level: "대학교 재학",
      career: "없음",
      target_job: "정보보호 담당자",
    },
    response: recommendedNone,
  },
];
