import { EDUCATION_LEVELS, type EducationLevel, type NextQuestion, type RecommendationInput } from "@/mocks/types";

/**
 * 사용자 문장에서 전공·학력·경력·희망 직무만 뽑는다 (AI 명세 ① 조건 추출의 Mock).
 * 이 네 항목 외에는 뽑지 않는다 (P-04, P-08). 실제 AI 연동 때는 AI가 이 일을 한다.
 * TODO(확인 필요): Mock은 정해진 표현만 알아듣는다. 실제 추출은 AI 연동(KAN-16)에서 처리
 */
export type Conditions = Pick<RecommendationInput, "major" | "target_job" | "education_level" | "career">;

const EDUCATION_PATTERNS: [RegExp, EducationLevel][] = [
  [/재학/, "대학교 재학"],
  [/전문대/, "전문대 졸업(예정)"],
  [/고등학교|고졸/, "고등학교 졸업"],
  [/대학교?\s*졸업|대졸|졸업\s*예정/, "대학교 졸업(예정)"],
];

function clean(value: string) {
  return value
    // "분석가"·"전문가"처럼 끝 글자가 조사와 같은 직무가 있어 이·가는 떼지 않는다
    .replace(/(을|를|은|는)$/u, "")
    // 추천 이유에 그대로 쓰이므로 "저는 경영학 전공"의 "저는"은 뺀다
    .replace(/^(?:저는|전|제)\s+/u, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractConditions(text: string, askingField?: NextQuestion["field"]): Conditions {
  const found: Conditions = {};
  const segments = text.split(/[,.\n·]|(?:이고|이며|하고)\s/u).map((s) => s.trim()).filter(Boolean);

  for (const seg of segments) {
    const major = seg.match(/^(.+?)\s*(?:전공|학과)/u);
    if (major && !found.major) found.major = clean(major[1]);

    const job =
      // "AI PM이 되고 싶어요"
      seg.match(/^(.+?)(?:이|가|\s)\s*되고\s*싶/u) ??
      // "마케팅 쪽으로 취업하고 싶어요" — 위에서 "하고 "로 문장이 나뉜 뒤다
      seg.match(/^(.+?)(?:\s*(?:쪽|분야))?(?:으로|에)\s*취업/u) ??
      seg.match(/^(.+?)\s*(?:직무|직군|희망|하고\s*싶)/u);
    if (job && !found.target_job && !/전공/.test(job[1])) found.target_job = clean(job[1]);

    const career = seg.match(/경력\s*(\d+\s*년|없음)/u);
    if (career) found.career = career[1].replace(/\s+/g, "");
    else if (/신입|경력\s*없/u.test(seg)) found.career = "없음";
  }

  const education =
    (EDUCATION_LEVELS as readonly string[]).find((level) => text.includes(level)) ??
    EDUCATION_PATTERNS.find(([pattern]) => pattern.test(text))?.[1];
  if (education) found.education_level = education as EducationLevel;

  // 추가 질문(D1-1)에 입력칸으로 답하면, 문장 전체를 그 항목의 답으로 본다
  if (askingField && askingField !== "education_level" && !found[askingField]) {
    const whole = clean(text.replace(/(이에요|예요|입니다|요)\.?$/u, ""));
    if (whole) found[askingField] = whole;
  }

  return found;
}

/** 이전 대화에서 모은 조건에 새 조건을 덮어쓴다. 빈 값은 덮어쓰지 않는다 */
export function mergeConditions(prev: Conditions, next: Conditions): Conditions {
  const merged: Conditions = { ...prev };
  for (const [key, value] of Object.entries(next) as [keyof Conditions, string | undefined][]) {
    if (value) (merged as Record<string, string>)[key] = value;
  }
  return merged;
}
