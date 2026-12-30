/**
 * 조건 추출(extract.ts)에 쓰는 전공·직무 낱말.
 * "전공"·"직무" 같은 말을 붙이지 않고 이름만 써도 알아듣기 위한 목록이다. 목록에 없으면 다시 묻는다.
 */

/** "학"이 없어도 전공 이름으로만 쓰이는 말 */
const MAJOR_NAMES = [
  "컴공", "컴퓨터과학", "정보통신", "경영정보", "데이터사이언스",
  "시각디자인", "산업디자인", "제품디자인", "공업디자인", "커뮤니케이션디자인", "패션디자인", "의상디자인", "실내디자인",
  "실내건축", "건축설비", "건축설계", "공간디자인", "환경디자인", "영상디자인", "조형예술", "조형", "회화", "서양화", "동양화", "한국화", "조소", "공예", "금속공예",
  "도예", "섬유예술", "방송영상", "신문방송", "방송연예", "언론정보", "언론홍보", "광고홍보", "미디어커뮤니케이션", "디지털미디어",
  "영상미디어", "연극영화", "문예창작", "실용음악", "성악", "작곡", "무용",
  "국어국문", "영어영문", "일어일문", "중어중문", "불어불문", "독어독문", "문헌정보", "정치외교", "사회복지", "국제통상", "국제무역",
  "식품영양", "호텔경영",
];

/** 직무 이름으로도 쓰는 말. 다른 말 없이 이것만 썼을 때만 전공으로 본다 */
const AMBIGUOUS_MAJOR_NAMES = [
  "경영", "경제", "통계", "회계", "무역", "행정", "심리", "사회", "교육", "간호", "디자인", "미술", "음악", "체육", "방송", "영상",
  "미디어", "컴퓨터", "소프트웨어", "인공지능", "정보보호", "정보보안", "건축", "전자", "전기", "기계",
];

/** "경영학"·"컴퓨터공학"처럼 "학"으로 끝나는 전공. "대학"·"재학"·"유학" 등은 전공이 아니다 */
const ACADEMIC = String.raw`(?:[수화철법약의]학|[가-힣]+(?<![대재입방유휴진전독])학)`;
const byLength = (names: string[]) => [...names].sort((a, b) => b.length - a.length).join("|");
const MAJOR = `(?:${byLength(MAJOR_NAMES)}|${ACADEMIC})`;
const DEPARTMENT = "(?:학부|과|부)?";
const ENDING = "(?:이에요|예요|이요|요|입니다|인데|이고|이랑|에서|을|를|은|는)?";
/** 뒤에 이런 말이 오면 전공이 아니라 직무나 자격증 이름이다 ("시각디자인 직무 희망", "시각디자인 기사") */
const NOT_MAJOR = String.raw`(?!\s*(?:직무|직군|직종|희망|지망|목표|쪽|분야|일|업무|하고|되고|취업|준비|관심|산업기사|기사|기능사|자격증))`;
/** 전공 앞에 올 수 있는 말. 학교 이름은 버린다 (P-08) */
const BEFORE_MAJOR = String.raw`(?:(?:저는|저|나는|나|전|난|대졸|고졸|\d\s*년제|\d\s*학년|[가-힣]*대(?:학교?)?(?:에서)?)\s+)*`;

const LEADING_MAJOR = new RegExp(`^${BEFORE_MAJOR}(${MAJOR})${DEPARTMENT}${ENDING}(?=\\s|$)${NOT_MAJOR}\\s*`, "u");
const TRAILING_MAJOR = new RegExp(`^(.+?)\\s+(${MAJOR})${DEPARTMENT}${ENDING}$`, "u");
const AMBIGUOUS_MAJOR = new RegExp(
  `^(?:저는\\s+|전\\s+)?(${byLength(AMBIGUOUS_MAJOR_NAMES)})(?:과|부|\\s*계열)?(?:이에요|예요|이요|요|입니다)?$`,
  "u",
);
const ONLY_ACADEMIC = new RegExp(`^(?:저는\\s+)?(${ACADEMIC})${DEPARTMENT}(?:이에요|예요|이요|요|입니다)?$`, "u");
const KNOWN_TAIL = new RegExp(`\\s(${MAJOR})$`, "u");

const fullName = (name: string) => (name === "컴공" ? "컴퓨터공학" : name);

const SHORT_DEPARTMENT = new RegExp(`(^|[\\s,])(${byLength(AMBIGUOUS_MAJOR_NAMES)})과(?=\\s*(?:나왔|나와|나온|졸업|출신|다니|재학|\\d\\s*학년|,|$))`, "gu");

/** "건축과 나왔고"를 "건축학과 나왔고"로 바꿔 전공으로 읽는다. "건축과 시공"처럼 이어 주는 "과"는 그대로 둔다 */
export function expandShortDepartment(text: string): string {
  return text.replace(SHORT_DEPARTMENT, "$1$2학과");
}

/** "컴퓨터공학 AI PM" → 전공 "컴퓨터공학", 나머지 "AI PM" */
export function readLeadingMajor(segment: string): { major: string; rest: string } | undefined {
  const match = segment.match(LEADING_MAJOR);
  return match ? { major: fullName(match[1]), rest: segment.slice(match[0].length) } : undefined;
}

/** "AI PM 희망 컴퓨터공학" → 전공 "컴퓨터공학", 나머지 "AI PM 희망" */
export function readTrailingMajor(segment: string): { major: string; rest: string } | undefined {
  const match = segment.match(TRAILING_MAJOR);
  return match ? { major: fullName(match[2]), rest: match[1] } : undefined;
}

/** "디자인"처럼 직무일 수도 있는 말만 썼을 때 */
export function readAmbiguousMajor(segment: string): string | undefined {
  return segment.match(AMBIGUOUS_MAJOR)?.[1];
}

/** 직무를 물었는데 "컴퓨터공학"처럼 전공을 다시 쓴 답 */
export function readOnlyAcademicMajor(text: string): string | undefined {
  return text.match(ONLY_ACADEMIC)?.[1];
}

/** "한국대학교 컴퓨터공학"에서 전공만 남긴다 */
export function knownMajorAtEnd(value: string): string {
  const name = value.match(KNOWN_TAIL)?.[1] ?? value;
  return fullName(name);
}

/** 직무 이름의 끝에 오는 말 */
const JOB_END = new RegExp(
  "(?:" +
    [
      String.raw`(?<![a-z])(?:pm|po|pd|md|ux|ui|qa|hr|cs)`,
      "피엠|피디|기획자?|마케팅|마케터|브랜딩|홍보|광고|디자인|디자이너|일러스트레이터|퍼블리셔",
      "개발자?|프로그래머|엔지니어|백엔드|프론트엔드|풀스택|데브옵스|클라우드|인프라|네트워크|보안",
      "분석가?|애널리스트|사이언티스트|리서처|리서치|컨설턴트|컨설팅",
      "매니저|오너|담당자|관리자|운영자?|전문가|연구원|에디터|작가|프로듀서|크리에이터|편집자?|콘텐츠",
      "건축가|설계사?|시공|인테리어|테스터|세일즈|창업|채용|고객\\s?(?:지원|성공|관리|상담)",
      "사무직?|행정직?|총무|경리|비서|회계|인사|영업|무역|물류|상담사?|강사|교사|간호사",
    ].join("|") +
    ")$",
  "iu",
);
/** 경력·활동을 말한 것이지 희망 직무가 아닌 말 */
const NOT_JOB = /전공|학과|경력|경험|출신|근무|인턴|수업|동아리|자격|시험|(?<!학)년(?!제)|했|였/u;

/** 직무 이름처럼 보이는 짧은 말인지. "직무"·"희망" 같은 말이 없을 때 쓴다 */
export function looksLikeJob(value: string): boolean {
  return value.split(/\s+/).length <= 4 && JOB_END.test(value) && !NOT_JOB.test(value);
}
