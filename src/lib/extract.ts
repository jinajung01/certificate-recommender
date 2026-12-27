import { NO_MAJOR } from "@/mocks/recommend-rules";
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
  [/대학교?[을를]?\s*졸업|대졸|졸업\s*예정/, "대학교 졸업(예정)"],
];

function clean(value: string) {
  return value
    // "분석가"·"전문가"처럼 끝 글자가 조사와 같은 직무가 있어 이·가는 떼지 않는다
    .replace(/(을|를|은|는)$/u, "")
    // 추천 이유에 그대로 쓰이므로 "저는 방송 쪽 전공"의 "저는"과 "쪽"은 뺀다
    .replace(/^(?:저는|나는|전|난|제)\s+/u, "")
    .replace(/\s*(?:쪽|계열)$/u, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** 소프트웨어 개발 일을 가리키는 말. "사업 개발"처럼 다른 개발은 뺀다 */
const DEV = String.raw`(?<!(?:사업|제품|상품|교육|신약|인재|부동산)\s?)(?:개발자?|프로그래머|백엔드|프론트엔드|(?:소프트웨어|데이터|서버)\s?엔지니어)`;
/** 개발 일을 해 본 적이 있다는 표현. "개발자 희망", "개발자가 되고"는 경력이 아니다 */
const DEV_CAREER = [
  new RegExp(String.raw`${DEV}(?:(?!희망|싶|되고|취업)[가-힣\s])*?(?:출신|였|이었|일했|일하|일한|근무|경력|에서|\d+\s*년)`, "u"),
  new RegExp(String.raw`(?:전직|현직|전)\s*${DEV}`, "u"),
  new RegExp(String.raw`\d+\s*년\s*차?\s*${DEV}(?!\s*(?:직무|직군|희망|가\s*되|로\s*취업))`, "u"),
];
const YEARS = /(?<!\d)(\d{1,2})\s*년/u;

/** "개발자 출신 AI PM", "개발자에서 PM"에서 희망 직무만 남긴다 */
function cleanJob(value: string) {
  return clean(value.replace(/^.*(?:출신|에서)\s+/u, ""));
}

export function extractConditions(text: string, askingField?: NextQuestion["field"]): Conditions {
  const found: Conditions = {};
  const segments = text.split(/[,.\n·]|(?:이고|이며|하고|였고|했고|는데|지만|다가)\s/u).map((s) => s.trim()).filter(Boolean);

  let devCareer = false;
  let years: string | undefined;

  if (/비\s*전공/u.test(text)) found.major = NO_MAJOR;

  for (const seg of segments) {
    const major = seg.match(/^(.+?)\s*(?:전공|학과)/u);
    if (major && !found.major) found.major = clean(major[1]);

    const job =
      // "AI PM이 되고 싶어요"
      seg.match(/^(.+?)(?:이|가|\s)\s*되고\s*싶/u) ??
      // "마케팅 쪽으로 취업하고 싶어요" — 위에서 "하고 "로 문장이 나뉜 뒤다
      seg.match(/^(.+?)(?:\s*(?:쪽|분야))?(?:으로|에)\s*(?:취업|이직|전향|전환)/u) ??
      seg.match(/^(.+?)\s*(?:직무|직군|희망|하고\s*싶)/u);
    if (job && !found.target_job && !/전공/.test(job[1])) found.target_job = cleanJob(job[1]);

    if (/신입|경력[은이]?\s*없/u.test(seg)) {
      found.career = "없음";
      continue;
    }
    const isDev = DEV_CAREER.some((pattern) => pattern.test(seg));
    if (isDev) devCareer = true;
    if (isDev || /경력/u.test(seg)) years = seg.match(YEARS)?.[1] ?? years;
  }
  if (devCareer) found.career = years ? `개발 ${years}년` : "개발";
  else if (years) found.career = `${years}년`;

  const education =
    (EDUCATION_LEVELS as readonly string[]).find((level) => text.includes(level)) ??
    EDUCATION_PATTERNS.find(([pattern]) => pattern.test(text))?.[1];
  if (education) found.education_level = education as EducationLevel;

  // 추가 질문(D1-1)에 입력칸으로 답하면, 문장 전체를 그 항목의 답으로 본다
  if (askingField && askingField !== "education_level" && !found[askingField]) {
    const whole = clean(text.replace(/(이에요|예요|입니다|요)\.?$/u, ""));
    // 전공을 물었는데 없거나 모른다고 답하면 문장을 전공 이름으로 쓰지 않는다
    if (askingField === "major" && /없|모르|몰라/u.test(whole)) found.major = NO_MAJOR;
    else if (whole) found[askingField] = askingField === "target_job" ? cleanJob(whole) : whole;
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
