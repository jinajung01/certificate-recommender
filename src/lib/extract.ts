import { NO_MAJOR } from "@/mocks/recommend-rules";
import { EDUCATION_LEVELS, type EducationDetail, type EducationLevel, type NextQuestion, type RecommendationInput } from "@/mocks/types";

/**
 * 사용자 문장에서 전공·학력·경력·희망 직무만 뽑는다 (AI 명세 ① 조건 추출의 Mock).
 * 이 네 항목 외에는 뽑지 않는다 (P-04, P-08). 실제 AI 연동 때는 AI가 이 일을 한다.
 * TODO(확인 필요): Mock은 정해진 표현만 알아듣는다. 실제 추출은 AI 연동(KAN-16)에서 처리
 */
export type Conditions = Pick<RecommendationInput, "major" | "target_job" | "education_level" | "education_detail" | "career">;

const EDUCATION_PATTERNS: [RegExp, EducationLevel][] = [
  [/재학/, "대학교 재학"],
  [/전문대|[23]년제/, "전문대 졸업(예정)"],
  [/고등학교|고졸/, "고등학교 졸업"],
  [/대학교?[을를]?\s*졸업(?!반)|대졸|졸업\s*예정/, "대학교 졸업(예정)"],
  // "컴퓨터공학과 4학년이에요"처럼 재학이라고 적지 않은 경우
  [/[1-6]\s*학년|졸업반|막\s*학기/, "대학교 재학"],
];

const FINAL_YEAR = /(?:마지막|최종)\s*(?:학년|학기)|막\s*(?:학년|학기)|졸업반/u;

/**
 * 학력과 그 세부(학년, 2·3년제). 필기시험일에 마지막 학년에 재학 중이면 졸업예정자다 (Q-Net 응시자격 안내).
 * 대학교는 따로 적지 않으면 4년제로 본다. 전문대는 몇 년제인지 모르면 3학년만 마지막 학년으로 본다
 */
function extractEducation(text: string): Pick<Conditions, "education_level" | "education_detail"> {
  const level =
    (EDUCATION_LEVELS as readonly string[]).find((value) => text.includes(value)) ??
    EDUCATION_PATTERNS.find(([pattern]) => pattern.test(text))?.[1];
  if (!level) return {};

  const course = Number(text.match(/([2-6])\s*년제/u)?.[1]) || undefined;
  const juniorCollege = /전문대/u.test(text) || course === 2 || course === 3;
  const courseDetail: EducationDetail | undefined = !juniorCollege ? undefined : course === 2 ? "2년제" : course === 3 ? "3년제" : undefined;

  if (level === "대학교 재학" && !/고등학교/u.test(text)) {
    const year = Number(text.match(/([1-6])\s*학년/u)?.[1]) || undefined;
    const final = FINAL_YEAR.test(text) || (year !== undefined && year >= (course ?? (juniorCollege ? 3 : 4)));
    if (juniorCollege && final) return { education_level: "전문대 졸업(예정)", ...(courseDetail && { education_detail: courseDetail }) };
    if (final) return { education_level: level, education_detail: "마지막 학년" };
    // 전문대 재학생에게 4년제 기준의 안내를 하지 않도록 저학년으로 둔다
    if (year !== undefined || juniorCollege) return { education_level: level, education_detail: "저학년" };
  }
  if (level === "전문대 졸업(예정)" && courseDetail) return { education_level: level, education_detail: courseDetail };
  return { education_level: level as EducationLevel };
}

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
// "3년제 전문대"의 3년은 경력이 아니다
const YEARS = /(?<!\d)(\d{1,2})\s*년(?!제)/u;

/** "개발자 출신 AI PM", "개발자에서 PM", "마케팅 일"에서 희망 직무만 남긴다 */
function cleanJob(value: string) {
  return clean(clean(value.replace(/^.*(?:출신|에서)\s+/u, "")).replace(/\s+(?:일|업무|취업)$/u, ""));
}

/** 문장 끝의 "이에요"·"희망" 등을 뗀다. "직무는 마케팅이에요"처럼 항목 이름을 앞에 쓴 답에 쓴다 */
function cleanEnding(value: string) {
  return value
    .replace(/(?:이에요|예요|이요|입니다|이고|요)$/u, "")
    .replace(/\s*(?:희망|목표)$/u, "")
    .trim();
}

/** "직무는 마케팅", "희망 직무 마케팅"처럼 항목 이름을 앞에 쓴 직무 */
const LABELED_JOB =
  /^(?:제\s*)?(?:(?:희망(?:하는)?|목표|원하는)\s*직무\s*(?:는|은|:)?|(?:직무|목표)\s*(?:는|은|:))\s*(.+?)(?=\s+전공|$)/u;
/** "전공은 시각디자인" */
const LABELED_MAJOR =
  /(?:^|\s)전공\s*(?:은|:)\s*(?!.*(?:없|아니|모르|몰라))(.+?)(?=\s+(?:희망|목표|원하는|직무)|$)/u;
/** 전공 뒤에 붙는 말. 직무를 읽기 전에 뺀다 */
const AFTER_MAJOR = new RegExp(
  "^(?:" +
    [
      "전공(?:자|생)?(?:이고|이며|인데|으로|을|은|이|과|와)?(?=\\s|$)",
      "(?:을\\s*)?살려서?",
      "(?:무관한|상관없이|다른)",
      "(?:을|를)?\\s*(?:나와서|나온|졸업(?:\\s*예정)?(?:자|생)?(?:이고|하고|한)?|재학(?:\\s*중)?(?:이고|인)?)(?=\\s|$)",
      "(?:대학교?|전문대)(?=\\s)",
      "\\d\\s*학년",
      "(?:신입|경력)(?:으로)?(?=\\s)",
      "\\d+\\s*년\\s*차?(?=\\s)",
    ].join("|") +
    ")\\s*",
  "u",
);

/** 쉼표 없이 이어 쓴 문장에서 전공 부분을 떼고 직무가 있을 부분만 남긴다 */
function withoutMajor(segment: string) {
  const labeled = segment.match(LABELED_MAJOR);
  let rest = labeled
    ? segment.slice(labeled.index! + labeled[0].length).trim()
    : segment.replace(/^.+?(?:학과|(?=전공))\s*/u, "");
  while (AFTER_MAJOR.test(rest)) rest = rest.replace(AFTER_MAJOR, "");
  return rest;
}

/** "마케팅 직무를 희망하는 시각디자인"처럼 직무를 먼저 쓴 문장에서 전공만 남긴다 */
function withoutJob(value: string) {
  return value.replace(/^.*(?:직무|직군|희망|목표|원하|싶)\S*\s+/u, "");
}

function findJob(segment: string): string | undefined {
  const labeled = segment.match(LABELED_JOB);
  if (labeled) {
    const value = cleanEnding(labeled[1]);
    if (value) return value;
  }
  return (
    // "AI PM이 되고 싶어요"
    segment.match(/^(.+?)(?:이|가|\s)\s*되고\s*싶/u) ??
    // "마케팅 쪽으로 취업하고 싶어요"
    segment.match(/^(.+?)(?:\s*(?:쪽|분야))?(?:으로|에)\s*(?:취업|이직|전향|전환)/u) ??
    segment.match(/^(.+?)\s*(?:직무|직군|희망|목표|하고\s*싶)/u)
  )?.[1];
}

export function extractConditions(text: string, askingField?: NextQuestion["field"]): Conditions {
  const found: Conditions = {};
  const segments = text.split(/[,.\n·]|(?:이고|이며|하고(?!\s*싶)|였고|했고|는데|지만|다가)\s/u).map((s) => s.trim()).filter(Boolean);

  let devCareer = false;
  let years: string | undefined;

  if (/비\s*전공/u.test(text)) found.major = NO_MAJOR;

  for (const seg of segments) {
    const labeledMajor = seg.match(LABELED_MAJOR);
    const major = labeledMajor ?? seg.match(/^(.+?)\s*(?:전공|학과)/u);
    if (major && !found.major) found.major = clean(labeledMajor ? cleanEnding(major[1]) : withoutJob(major[1]));

    if (!found.target_job) {
      // 직무를 먼저 쓴 문장은 앞부분에서, 전공을 먼저 쓴 문장은 전공을 뺀 나머지에서 찾는다
      const first = findJob(seg);
      const job = first && !/전공|학과/u.test(first) ? first : major && findJob(withoutMajor(seg));
      if (job) found.target_job = cleanJob(job) || undefined;
    }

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

  Object.assign(found, extractEducation(text));

  // 추가 질문(D1-1)에 입력칸으로 답하면, 문장 전체를 그 항목의 답으로 본다
  if (askingField && askingField !== "education_level" && !found[askingField]) {
    const whole = clean(text.replace(/(이에요|예요|이요|입니다|요)\.?$/u, ""));
    // 전공을 물었는데 없거나 모른다고 답하면 문장을 전공 이름으로 쓰지 않는다
    if (askingField === "major" && /없|모르|몰라/u.test(whole)) found.major = NO_MAJOR;
    else if (whole) found[askingField] = askingField === "target_job" ? cleanJob(whole) : whole;
  }

  return found;
}

/** 이전 대화에서 모은 조건에 새 조건을 덮어쓴다. 빈 값은 덮어쓰지 않는다 */
export function mergeConditions(prev: Conditions, next: Conditions): Conditions {
  const merged: Conditions = { ...prev };
  // 학력을 새로 답하면 예전 학력의 세부(학년, 2·3년제)는 버린다
  if (next.education_level) delete merged.education_detail;
  for (const [key, value] of Object.entries(next) as [keyof Conditions, string | undefined][]) {
    if (value) (merged as Record<string, string>)[key] = value;
  }
  return merged;
}
