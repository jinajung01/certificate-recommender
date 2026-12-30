import { NO_MAJOR } from "@/mocks/recommend-rules";
import { EDUCATION_LEVELS, type EducationDetail, type EducationLevel, type NextQuestion, type RecommendationInput } from "@/mocks/types";
import {
  expandShortDepartment,
  knownMajorAtEnd,
  looksLikeJob,
  readAmbiguousMajor,
  readLeadingMajor,
  readOnlyAcademicMajor,
  readTrailingMajor,
} from "./extract-words";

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

/** 직무를 정하지 못했다는 답. D1-1의 [아직 모르겠어요] 버튼과 같은 값으로 둔다 */
const UNDECIDED_JOB = "아직 모르겠어요";
const UNDECIDED = /^(?:아직|잘|글쎄\S*|음+)?\s*(?:직무는\s*)?(?:아직\s*|잘\s*)?(?:모르|몰라|없|못\s*정|안\s*정|미정|고민)/u;

/** "개발자 출신 AI PM", "개발자에서 PM", "마케팅 일"에서 희망 직무만 남긴다 */
function cleanJob(value: string) {
  if (UNDECIDED.test(value.trim())) return UNDECIDED_JOB;
  const job = value
    .replace(/^.*(?:출신|에서)\s+/u, "")
    .replace(/^(?:(?:앞으로|나중에|이제|요즘|졸업\s*후에?|취업은|음+)\s+)+/u, "");
  return clean(clean(job).replace(/\s+(?:일|업무|취업|직종|분야)$/u, ""));
}

/** "마케터로 일하고 싶어요", "서비스 기획 준비 중"처럼 직무 이름이 앞에 있을 때만 직무로 보는 말 */
const SOFT_JOB =
  /^(.+?)\s*(?:(?:일하|가|들어가|해\s*보|도전하|배우)고\s*싶|준비|관심|지원\s*(?:하|할|합|예정|중)|원해|원합|할래|할게|하려고|되려고|될래|생각\s*(?:중|하|이)|꿈)/u;

function findSoftJob(segment: string): string | undefined {
  const value = segment.match(SOFT_JOB)?.[1];
  if (!value) return undefined;
  // "분석가"의 "가"를 떼지 않도록, 그대로 직무 이름이 아닐 때만 조사를 뗀다
  return [value, value.replace(/\s*(?:쪽|분야|직종)?(?:으로|로|에|을|를|이|가)?$/u, "")].map(cleanJob).find(looksLikeJob);
}

/** "컴퓨터공학과"에서 "학과"를 뗀 "컴퓨터공", "수학과"의 "수"처럼 "학"까지 있어야 하는 이름을 되돌린다 */
function departmentName(value: string) {
  return /(?:공|응용[수화]|(?:^|\s)[가-힣])$/u.test(value) ? `${value}학` : value;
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
      "(?:대졸|고졸|초대졸)(?=\\s|$)",
      "(?:나왔|졸업했)\\S*",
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
  // "마케터로 일하고 싶어요"를 "마케터로 일"로 읽지 않도록 먼저 본다
  const soft = /희망|직무|직군|직종|목표/u.test(segment) ? undefined : findSoftJob(segment);
  if (soft) return soft;
  return (
    // "AI PM이 되고 싶어요"
    segment.match(/^(.+?)(?:이|가|\s)\s*되고\s*싶/u) ??
    // "마케팅 쪽으로 취업하고 싶어요"
    segment.match(/^(.+?)(?:\s*(?:쪽|분야))?(?:으로|에)\s*(?:취업|이직|전향|전환)/u) ??
    segment.match(/^(.+?)\s*(?:직무|직군|직종|희망|지망|목표|하고\s*싶)/u)
  )?.[1];
}

/** "PM 트랙 듣고 있어요"처럼 듣는 과정을 말한 부분 */
const TRACK = /[^,.\n?!~]*?트랙[가-힣]*(?:\s*(?:듣|수강)\S*(?:\s*(?:있|중)\S*)?)?/gu;

/**
 * "엔지니어 트랙"은 희망 직무 "엔지니어"로 읽는다.
 * 듣는 과정과 하고 싶은 일이 다를 수 있어, 다른 직무를 함께 적었으면 그 직무를 쓴다 ("PM 트랙인데 마케팅 희망")
 */
export function extractConditions(message: string, askingField?: NextQuestion["field"]): Conditions {
  if (!message.includes("트랙")) return readConditions(message, askingField);
  const found = readConditions(message.replace(/\s*트랙[가-힣]*/gu, " 직무,"), askingField);
  const other = readConditions(message.replace(TRACK, "")).target_job;
  return other && looksLikeJob(other) ? { ...found, target_job: other } : found;
}

function readConditions(message: string, askingField?: NextQuestion["field"]): Conditions {
  const text = expandShortDepartment(message);
  const found: Conditions = {};
  const segments = text.split(/[,.\n?!~]|(?<![a-z])·|·(?![a-z])|(?:이고|이며|하고(?!\s*싶)|였고|했고|는데|지만|다가)\s/iu).map((s) => s.trim()).filter(Boolean);

  let devCareer = false;
  let years: string | undefined;

  if (/비\s*전공/u.test(text)) found.major = NO_MAJOR;

  /** 전공일 수도, 직무일 수도 있는 말("디자인")과 직무 이름만 쓴 말("AI PM"). 확실한 답이 없을 때만 쓴다 */
  let ambiguousMajor: string | undefined;
  let bareJob: string | undefined;

  for (const original of segments) {
    let seg = original;
    // "컴퓨터공학 AI PM"처럼 전공 이름만 쓴 문장은 "컴퓨터공학 전공 AI PM"으로 바꿔 읽는다.
    // 직무를 물은 뒤에는 "컴퓨터공학 AI PM"처럼 "학"으로 끝나는 전공과 직무를 함께 쓴 때만 바꾼다
    const read = /전공|학과/u.test(seg) ? undefined : readLeadingMajor(seg);
    const leading = askingField !== "target_job" || (read?.rest && read.major.endsWith("학")) ? read : undefined;
    if (leading) seg = `${leading.major} 전공 ${leading.rest}`.trim();
    else if (askingField !== "target_job" && !/전공|학과/u.test(seg)) {
      const trailing = readTrailingMajor(seg);
      if (trailing && (findJob(trailing.rest) || looksLikeJob(cleanJob(trailing.rest)))) {
        found.major ??= trailing.major;
        seg = trailing.rest;
      }
    }

    const labeledMajor = seg.match(LABELED_MAJOR);
    const major = labeledMajor ?? seg.match(/^(.+?)\s*(전공|학과)/u);
    if (major && !found.major) {
      const name = clean(labeledMajor ? cleanEnding(major[1]) : withoutJob(major[1]));
      found.major = knownMajorAtEnd(major[2] === "학과" ? departmentName(name) : name);
    }

    if (!found.target_job) {
      // 직무를 먼저 쓴 문장은 앞부분에서, 전공을 먼저 쓴 문장은 전공을 뺀 나머지에서 찾는다
      const first = findJob(seg);
      const job = first && !/전공|학과/u.test(first) ? first : major && findJob(withoutMajor(seg));
      if (job) found.target_job = cleanJob(job) || undefined;
    }

    const ambiguous = major ? undefined : readAmbiguousMajor(seg);
    if (ambiguous && !ambiguousMajor) ambiguousMajor = ambiguous;
    else if (!/경력|(?<!학)년(?!제)|출신$/u.test(seg)) {
      const name = cleanJob(cleanEnding(major ? withoutMajor(seg) : seg));
      if (looksLikeJob(name)) bareJob ??= name;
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

  if (askingField !== "target_job") {
    if (!found.major) found.major = ambiguousMajor;
    else if (ambiguousMajor && looksLikeJob(ambiguousMajor)) bareJob ??= ambiguousMajor;
    // 전공을 물었는데 "마케팅"이라고만 답하면 직무가 아니라 전공 이름이다
    if (!found.target_job && (askingField !== "major" || found.major)) found.target_job = bareJob;
    if (!found.major) delete found.major;
    if (!found.target_job) delete found.target_job;
  } else if (!found.target_job) {
    // 직무를 물었는데 전공을 다시 썼으면 직무로 받지 않고 한 번 더 묻는다
    const again = readOnlyAcademicMajor(text.trim());
    if (again) found.major = again;
    if (!again && found.major && bareJob) return { ...found, target_job: bareJob };
    if (again || (found.major && /(?:전공|학과)(?:이에요|예요|이요|요|입니다)?[.]?$/u.test(text.trim()))) return found;
  }

  // 추가 질문(D1-1)에 입력칸으로 답하면, 문장 전체를 그 항목의 답으로 본다
  if (askingField && askingField !== "education_level" && !found[askingField]) {
    const whole = clean(text.trim().replace(/[.?!~]+$/u, "").replace(/(이에요|예요|이요|입니다|요)$/u, ""));
    // 전공을 물었는데 없거나 모른다고 답하면 문장을 전공 이름으로 쓰지 않는다
    if (askingField === "major" && /없|모르|몰라/u.test(whole)) found.major = NO_MAJOR;
    // 전공 대신 직무를 말했으면("AI PM 희망") 직무만 받고 전공은 다시 묻는다
    else if (askingField === "major" && found.target_job) return found;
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
