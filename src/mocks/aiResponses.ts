import { recommendByRules } from "./recommend-rules";
import type { AiResponse, RecommendationInput } from "./types";

/**
 * AI 응답 Mock (Day 10 AI 명세 ③ Output 형식 그대로).
 * 추천 결과는 입력한 전공·직무·학력으로 만든다 (recommend-rules.ts). 추천·제외 이유 문구는 예시다.
 * TODO(확인 필요): Day 10에 제외 이유 문구가 없음. Figma 프로토타입 문구와 대조한다
 * 제외 이유에는 시점을 쓰지 않는다. 응시 가능 시점은 검수 규칙(eligibility-rules.ts)에서만 나온다 (excluded-eligibility-timing)
 */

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

/** 목표 직무가 빠짐 → D1-1 직무 질문. 문구와 버튼은 2026-12-30 소프트 런칭 변경 (job-question) */
export const needTargetJob: AiResponse = {
  status: "need_more_info",
  next_question: {
    field: "target_job",
    text: "어떤 일을 하고 싶으세요?\n버튼에 없으면 직접 써 주세요. 예: 마케팅, 서비스 운영, 인사, 영상 편집",
    options: ["PM·기획", "데이터 분석가", "엔지니어", "디자인", "아직 모르겠어요"],
  },
  recommendations: [],
  excluded: [],
};
// 선택지는 [아직 모르겠어요]를 포함해 5개 이하다 (AI 명세). 버튼에 없는 직무는 입력칸에 직접 쓴다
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

const scenarioInputs: Omit<MockScenario, "response">[] = [
  {
    id: "three",
    screen: "D2",
    input: {
      major: "컴퓨터공학",
      education_level: "대학교 졸업(예정)",
      career: "없음",
      target_job: "데이터 분석가",
    },
  },
  {
    id: "one",
    screen: "D2P",
    input: {
      major: "경영",
      education_level: "고등학교 졸업",
      career: "없음",
      target_job: "프론트엔드 개발자",
    },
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
  },
];

export const scenarios: MockScenario[] = scenarioInputs.map((s) => ({
  ...s,
  response: recommendByRules({ user_message: "", ...s.input }),
}));

/** 시나리오별 응답: 응시 가능 3개(D2) / 2개(D2P) / 0개(D2N) */
export const [recommendedThree, recommendedOne, recommendedNone] = scenarios.map((s) => s.response);
