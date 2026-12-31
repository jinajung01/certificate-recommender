import type { AiResponse, CertId, CertReason, JobFamily, RecommendationInput } from "./types";

/**
 * 추천 Mock 규칙: 전공·희망 직무·학력으로 자격증과 이유를 고른다 (AI가 아니라 정해 둔 규칙).
 * 이유에는 사용자가 입력한 전공·직무만 쓴다. 입력하지 않은 전공·직무 이름을 문구에 직접 적지 않는다.
 * 개발 경력이 있으면 경력을 먼저 보고, 없으면 전공으로 고른다.
 * 직무별 자격증은 certs.ts의 jobs를 따르고, PM·기획 순서는 "AI PM 수강생용 자격증 7개" 문서의 가설을 따른다.
 * TODO(확인 필요): 실제 AI 연동(KAN-16) 때 없앤다. 추천 순서와 이유 문구는 검수 전
 */
/** 전공이 없거나 비전공이라고 답했을 때의 전공 값 (extract.ts가 넣는다) */
export const NO_MAJOR = "비전공";


/** 희망 직무가 PM·기획 계열인지. 소프트 런칭 테스트 대상(AI PM 수강생)용 */
export function isPlanningJob(targetJob: string): boolean {
  return /(^|[^a-z])(pm|po)([^a-z]|$)|피엠|기획|프로덕트|(프로젝트|프로그램)\s*(매니저|관리|리더)/i.test(targetJob);
}

/** AI를 다루는 직무인지. 파이썬 실기인 AICE Associate는 이때만 추천한다 */
function isAiJob(targetJob: string): boolean {
  return /(^|[^a-z])ai([^a-z]|$)|인공지능|머신러닝/i.test(targetJob);
}

/** 앞에서부터 처음 맞는 계열을 쓴다 */
export function jobFamily(targetJob: string): JobFamily {
  if (/모르겠|못\s*정|미정/.test(targetJob)) return "undecided";
  // 건축·실내건축 일. "건설 PM"은 여기로, "건설 마케팅"·"건축 데이터 분석"은 아래 계열로 본다
  if (/건축|건설|시공|인테리어|실내\s*디자/.test(targetJob) && !/마케|홍보|데이터|개발자|서비스|플랫폼|앱/.test(targetJob)) return "architecture";
  // 머리·손톱을 다루는 디자이너는 그래픽 디자인이 아니다
  if (/헤어|네일|메이크업|미용/.test(targetJob) && /디자이너|아티스트/.test(targetJob)) return "other";
  if (/프로덕트\s*디자/.test(targetJob)) return "design";
  if (isPlanningJob(targetJob)) return "planning";
  if (/(^|[^a-z])qa([^a-z]|$)|테스터|테스트\s*엔지니어|품질\s*보증/i.test(targetJob)) return "qa";
  if (/품질|생산\s*(관리|기술)|공정\s*(관리|기술|엔지니어)|제조|스마트\s*(팩토리|공장)/.test(targetJob) && !/개발|데이터|영업|마케|홍보|디자|사무|인사/.test(targetJob)) return "quality";
  if (/프롬프트/.test(targetJob)) return "ai";
  if (/사무|행정|총무|경리|비서|경영\s*지원|데이터\s*(입력|관리)/.test(targetJob)) return "office";
  if (/보안|정보보호/.test(targetJob)) return "security";
  if (/네트워크|인프라|데브옵스|devops|클라우드|(서버|시스템)\s*(엔지니어|관리|운영)/i.test(targetJob)) return "infra";
  // "사업 개발"처럼 소프트웨어가 아닌 개발은 뺀다
  // 분야를 적지 않은 "엔지니어"와 "AI 엔지니어"는 개발로 본다. "전기 엔지니어"는 아니다
  if (/^(?:ai\s*)?엔지니어$/i.test(targetJob.trim())) return "dev";
  if (/임베디드|펌웨어/.test(targetJob)) return "dev";
  if (/백엔드|프론트엔드|풀스택|퍼블리셔|프로그래머|(데이터|소프트웨어|AI|머신러닝|서버|클라우드)\s*엔지니어/i.test(targetJob)) return "dev";
  if (/개발/.test(targetJob) && !/(사업|제품|상품|교육|신약|인재|부동산)\s*개발/.test(targetJob)) return "dev";
  if (/데이터|통계|^분석/.test(targetJob)) return "data";
  if (/조사|리서치|리서처|마케팅|마케터/.test(targetJob)) return "research";
  if (/디자이너|디자인|일러스트|(^|[^a-z])(ux|ui)([^a-z]|$)/i.test(targetJob)) return "design";
  if (/영상|방송|콘텐츠|피디|크리에이터|(^|[^a-z])pd([^a-z]|$)/i.test(targetJob)) return "media";
  // "브랜드 디자이너"·"광고 영상"은 위에서 먼저 걸러진다
  if (/홍보|광고|브랜딩|브랜드/.test(targetJob)) return "research";
  if (/(^|[^a-z])(cs|cx)([^a-z]|$)|고객\s*(지원|상담|관리|성공|경험)|커뮤니티|^운영|(서비스|플랫폼|앱|웹|게임|프로그램|교육|이러닝|쇼핑몰|커머스|부트캠프)\s*운영/i.test(targetJob)) return "operations";
  if (/인사(?!이트)|(^|[^a-z])hr([^a-z]|$)|채용|조직\s*문화/i.test(targetJob)) return "hr";
  if (/사업\s*개발|전략|영업|세일즈|컨설|창업|스타트업/.test(targetJob)) return "business";
  // "IT 관련"처럼 분야만 적은 답. "IT 기획"·"IT 영업"은 위에서 먼저 걸러진다
  if (/(^|[^a-z])it([^a-z]|$)|아이티|전산(?!\s*(회계|세무))|정보\s*기술|컴퓨터\s*(관련|쪽|분야)?$/i.test(targetJob)) return "it";
  return "other";
}

const MAJOR = {
  computing: /컴퓨터|소프트웨어|정보통신|전산|정보보호|정보보안|인공지능/,
  statistics: /통계|수학|데이터/,
  society: /심리|사회/,
  business: /경영|경제|회계|무역/,
  /** 디자인·예술·방송 계열. 이 안에서도 서비스·경험디자인기사 관련 학과인지는 따로 본다 */
  creative: /디자인|조형|미술|예술|공예|회화|서양화|방송|영상|미디어/,
};

/**
 * 서비스·경험디자인기사 관련 학과로 원문에서 확인한 이름 ("학과·전공·학" 등은 떼고 비교).
 * 출처: 「국가기술자격의 종목별 관련학과」 고시 디자인 분야. 한국디자인진흥원 응시자격 안내가 인용하는 목록이다.
 * 이름이 비슷해도 여기에 없으면 응시할 수 있다고 말하지 않는다 (예: 방송, 신문방송, 방송연예)
 */
const SERVICE_DESIGN_MAJORS: readonly string[] = [
  "디자인",
  "시각디자인",
  "산업디자인",
  "제품디자인",
  "공업디자인",
  "커뮤니케이션디자인",
  "패션디자인",
  "실내디자인",
  "환경디자인",
  "조형",
  "조형예술",
  "미술",
  "회화",
  "서양화",
  "공예",
  "방송영상",
  "디지털미디어",
];

function isServiceDesignMajor(major: string): boolean {
  return SERVICE_DESIGN_MAJORS.includes(majorName(major).replace(/\s/g, "").replace(/학$/, ""));
}

/**
 * 건축기사·건축산업기사와 실내건축기사·실내건축산업기사의 관련 학과로 Q-Net 종목 안내에 적힌 이름 (2026-12-30 확인).
 * 건축학과는 실내건축 쪽 안내에 그대로 적혀 있지 않아 응시할 수 있다고 말하지 않는다
 */
const ARCHITECTURE_MAJORS: readonly string[] = ["건축", "건축공", "건축설비", "실내건축"];
const INTERIOR_MAJORS: readonly string[] = ["실내건축", "실내디자인", "건축설계", "건축설계디자인공"];

function isMajorIn(names: readonly string[], major: string): boolean {
  return names.includes(majorName(major).replace(/\s/g, "").replace(/학$/, ""));
}

/** 품질경영기사의 관련 학과로 Q-Net 종목 안내에 적힌 이름 (2026-12-31 확인) */
const INDUSTRIAL_MAJORS: readonly string[] = ["산업공", "산업경영공", "산업기술경영"];

/** 이공계 전공. 응시할 수 있다는 뜻이 아니라, 이과 자격증을 함께 보여 줄지 고를 때만 쓴다 */
function isScienceMajor(major: string): boolean {
  return /공학|산업|기계|전기|전자|화학|생명|생물|물리|수학|통계|환경|식품|신소재|재료|에너지|로봇|안전/.test(major) && !/디자인|교육공학|사회|영상|미디어|건축/.test(major);
}

/**
 * 관련 학과의 최신 목록을 확인하지 못한 기사 3개(2026-12-31)와 함께 볼 만한 전공 (판단).
 * 이 전공이어도 응시할 수 있다고 말하지 않고 시행처 확인을 안내한다. 품질경영기사의 INDUSTRIAL_MAJORS만 예외다.
 * TODO(확인 필요): 「국가기술자격의 종목별 관련학과」 최신 고시. 인간공학기사에 디자인·심리 전공이 인정되는지 포함
 */
const CHECK_MAJOR_CERTS: Partial<Record<CertId, (major: string) => boolean>> = {
  "quality-management-engineer": (major) => isScienceMajor(major) && !MAJOR.computing.test(major),
  "human-factors-engineer": (major) => /산업|안전|심리|디자인|인간공학/.test(major),
  "embedded-engineer": (major) => /전자|전기|컴퓨터|소프트웨어|로봇|제어|기계|정보통신|반도체/.test(major),
};

function isInteriorJob(targetJob: string): boolean {
  return /인테리어|실내/.test(targetJob);
}

/** 건축 직무 추천: 학력과 관련 학과로 볼 수 있는 기사·산업기사를 먼저, 그다음 응시 제한이 없는 기능사를 둔다 */
function pickForArchitecture(major: string, input: RecommendationInput, targetJob: string): CertId[] {
  const interior = isInteriorJob(targetJob);
  const junior = input.education_level === "전문대 졸업(예정)";
  const byDegree: CertId[] = [];
  if (isGraduate(input) || junior) {
    const building: CertId[] = isMajorIn(ARCHITECTURE_MAJORS, major) ? [junior ? "architecture-industrial-engineer" : "architecture-engineer"] : [];
    const inside: CertId[] = isMajorIn(INTERIOR_MAJORS, major) ? [junior ? "interior-architecture-industrial-engineer" : "interior-architecture-engineer"] : [];
    byDegree.push(...(interior ? [...inside, ...building] : [...building, ...inside]));
  }
  const open: CertId[] = interior
    ? ["interior-architecture-craftsman", "architectural-cad-craftsman"]
    : /시공|현장|건설/.test(targetJob)
      ? ["architectural-cad-craftsman"]
      : ["architectural-cad-craftsman", "interior-architecture-craftsman"];
  return [...byDegree, ...open].slice(0, 3);
}

/** 개발 경력. extract.ts가 "개발 3년" 또는 기간을 모르면 "개발"로 넘긴다 */
type DevCareer = { years?: number };

function devCareer(career: string | undefined): DevCareer | undefined {
  const match = career?.match(/^개발(?:\s*(\d+)년)?$/);
  if (!match) return undefined;
  return { years: match[1] ? Number(match[1]) : undefined };
}

/** 기사 시험을 볼 수 있는 실무 경력 기간. 전문대 졸업은 2년(3년제라고 적었으면 1년), 그 밖은 4년 (Q-Net 응시자격 안내) */
function requiredYears(input: RecommendationInput): number {
  if (input.education_level !== "전문대 졸업(예정)") return 4;
  return input.education_detail === "3년제" ? 1 : 2;
}

/** 마지막 학년 재학생. 필기시험일에 마지막 학년이면 졸업예정자로 본다 (Q-Net 응시자격 안내) */
function isFinalYear(input: RecommendationInput): boolean {
  return input.education_level === "대학교 재학" && input.education_detail === "마지막 학년";
}

/** 대학 졸업자 또는 졸업예정자 */
function isGraduate(input: RecommendationInput): boolean {
  return input.education_level === "대학교 졸업(예정)" || isFinalYear(input);
}

/** 전공과 이어진다고 말해도 되는 자격증. 여기에 없으면 이어진다고 쓰지 않는다 */
const RELATED_MAJORS: Partial<Record<CertId, RegExp[]>> = {
  "info-processing-engineer": [MAJOR.computing],
  "info-security-engineer": [MAJOR.computing],
  "bigdata-analysis-engineer": [MAJOR.computing, MAJOR.statistics],
  sqld: [MAJOR.computing, MAJOR.statistics],
  adsp: [MAJOR.computing, MAJOR.statistics],
  "business-info-visualization": [MAJOR.business, MAJOR.statistics],
  "social-survey-analyst-level-2": [MAJOR.society, MAJOR.statistics],
  gtq: [MAJOR.creative],
  "web-design-craftsman": [MAJOR.creative, MAJOR.computing],
  "computer-graphics-craftsman": [MAJOR.creative],
  "multimedia-content-expert": [MAJOR.creative],
  "programming-craftsman": [MAJOR.computing],
  "info-processing-industrial-engineer": [MAJOR.computing],
  "ecommerce-manager-level-2": [MAJOR.business],
  tesat: [MAJOR.business],
  gtqi: [MAJOR.creative],
  "linux-master-level-2": [MAJOR.computing],
  "network-administrator-level-2": [MAJOR.computing],
  sqlp: [MAJOR.computing, MAJOR.statistics],
  adp: [MAJOR.computing, MAJOR.statistics],
  "aice-associate": [MAJOR.computing, MAJOR.statistics],
  "architectural-cad-craftsman": [/건축|실내디자인/],
  "interior-architecture-craftsman": [/건축|실내디자인/],
  "vocational-counselor-level-2": [/심리|상담/],
};

/** 관련 학과여야 학력으로 응시할 수 있는 디자인·건축 분야 자격증. 추천은 관련 학과 목록(isServiceDesignMajor, isMajorIn)을 통과한 전공에만 한다 */
const DESIGN_MAJOR_CERTS: readonly CertId[] = [
  "service-experience-design-engineer",
  "visual-design-engineer",
  "visual-design-industrial-engineer",
  "colorist-engineer",
  "architecture-engineer",
  "architecture-industrial-engineer",
  "interior-architecture-engineer",
  "interior-architecture-industrial-engineer",
];

/** 대학 졸업(예정)이나 경력이 있어야 응시할 수 있는 자격증. 나머지 추천 자격증은 응시 제한이 없다 */
const NEEDS_DEGREE: readonly CertId[] = ["info-processing-engineer", "bigdata-analysis-engineer", "info-security-engineer", "service-experience-design-engineer", "sqlp"];

/** "{희망 직무} 직무에" 뒤에 붙는 말 */
const JOB_BENEFITS: Partial<Record<JobFamily, Partial<Record<CertId, string>>>> = {
  planning: {
    sqld: "필요한 서비스 지표를 SQL로 직접 뽑아 보는 데 도움이 돼요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
    "business-info-visualization": "필요한 지표 대시보드를 만들고 읽는 연습이 돼요.",
    "social-survey-analyst-level-2": "필요한 사용자 조사를 설문 설계와 통계로 익힐 수 있어요.",
    "bigdata-analysis-engineer": "필요한 AI·데이터 제품 이해도를 보여 줄 수 있어요.",
    "info-processing-engineer": "필요한 개발자와의 협업에 쓸 기본 지식을 보여 줄 수 있어요.",
    "service-experience-design-engineer": "필요한 사용자 조사와 서비스 기획 과정을 다뤄요.",
    gtq: "필요한 화면 시안과 발표 이미지를 직접 만드는 능력을 보여 줄 수 있어요.",
    "aice-associate": "필요한 AI 모델이 만들어지는 과정을 파이썬 실기로 직접 익힐 수 있어요.",
    "quality-management-engineer": "필요한 실험 설계와 지표 관리의 통계 기초를 다뤄요.",
    "human-factors-engineer": "필요한 사용자의 몸과 마음, 행동에 대한 이해를 익힐 수 있어요.",
    "embedded-engineer": "필요한 기기 속 소프트웨어 지식을 다뤄, 기기 제품 개발자와 이야기하는 데 도움이 돼요.",
  },
  data: {
    "bigdata-analysis-engineer": "필요한 데이터 분석 과정 전체를 다뤄요.",
    "info-processing-engineer": "필요한 데이터베이스와 프로그래밍 기본기를 보여 줄 수 있어요.",
    "computer-specialist-level-1": "필요한 데이터 정리의 기본기를 보여 줄 수 있어요.",
    sqld: "필요한 데이터를 SQL로 뽑고 정리하는 능력을 보여 줄 수 있어요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
    "business-info-visualization": "필요한 데이터 시각화 능력을 보여 줄 수 있어요.",
    "social-survey-analyst-level-2": "필요한 설문 설계와 통계 분석을 익힐 수 있어요.",
    "aice-associate": "필요한 데이터 처리와 AI 모델링을 파이썬 실기로 보여 줄 수 있어요.",
    "quality-management-engineer": "필요한 실험 설계와 통계 분석을 다뤄요.",
  },
  dev: {
    "info-processing-engineer": "필요한 소프트웨어 개발 기본기를 보여 줄 수 있어요.",
    sqld: "필요한 데이터베이스와 SQL 기본기를 보여 줄 수 있어요.",
    "linux-master-level-2": "필요한 리눅스 서버를 다루는 기본기를 보여 줄 수 있어요.",
    "aice-associate": "필요한 데이터 처리와 AI 모델링을 파이썬 실기로 보여 줄 수 있어요.",
    "web-design-craftsman": "필요한 웹페이지 구현 기본기를 실기로 보여 줄 수 있어요.",
    "programming-craftsman": "필요한 프로그래밍 기초를 필기와 실기로 익힐 수 있어요.",
    "info-processing-industrial-engineer": "필요한 프로그래밍과 데이터베이스 기본기를 보여 줄 수 있어요.",
    "network-administrator-level-2": "필요한 네트워크 기본 지식을 필기와 실기로 보여 줄 수 있어요.",
    "embedded-engineer": "필요한 기기 속 소프트웨어 설계와 구현을 직접 다뤄요.",
  },
  infra: {
    "linux-master-level-2": "필요한 리눅스 서버 운영 기본기를 보여 줄 수 있어요.",
    "network-administrator-level-2": "필요한 네트워크 기본 지식을 필기와 실기로 보여 줄 수 있어요.",
    "info-processing-engineer": "필요한 IT 기본기를 보여 줄 수 있어요.",
    "info-security-engineer": "필요한 서버와 네트워크 보안 지식을 다뤄요.",
    sqld: "필요한 데이터베이스와 SQL 기본기를 보여 줄 수 있어요.",
  },
  security: {
    "info-security-engineer": "필요한 정보보안 지식을 직접 다뤄요.",
    "info-processing-engineer": "필요한 IT 기본기를 보여 줄 수 있어요.",
    "network-administrator-level-2": "필요한 네트워크 기본 지식을 보여 줄 수 있어요.",
    "linux-master-level-2": "필요한 리눅스 서버를 다루는 기본기를 보여 줄 수 있어요.",
    sqld: "필요한 데이터베이스와 SQL 기본기를 보여 줄 수 있어요.",
  },
  office: {
    "computer-specialist-level-1": "필요한 문서·데이터 관리 능력을 보여 줄 수 있어요.",
    "computer-specialist-level-2": "필요한 엑셀 기본기를 1급보다 적은 과목으로 보여 줄 수 있어요.",
    itq: "필요한 엑셀, 파워포인트, 한글 활용 능력을 과목별로 골라 보여 줄 수 있어요.",
    "business-info-visualization": "필요한 실적 자료를 그래프와 표로 정리하는 연습이 돼요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
  },
  design: {
    "service-experience-design-engineer": "필요한 사용자 조사와 경험 설계를 직접 다뤄요.",
    "social-survey-analyst-level-2": "필요한 사용자 조사를 설문 설계와 통계로 익힐 수 있어요.",
    gtq: "필요한 포토샵 활용 능력을 실기로 보여 줄 수 있어요.",
    gtqi: "필요한 일러스트레이터 활용 능력을 실기로 보여 줄 수 있어요.",
    "visual-design-engineer": "필요한 시각디자인 기획부터 제작까지의 과정을 다뤄요.",
    "visual-design-industrial-engineer": "필요한 시각디자인 조사부터 제작까지의 과정을 다뤄요.",
    "colorist-engineer": "필요한 색채 기획과 색 관리를 직접 다뤄요.",
    "computer-graphics-craftsman": "필요한 그래픽 제작 기본기를 필기와 실기로 보여 줄 수 있어요.",
    "web-design-craftsman": "필요한 웹페이지 제작 기본기를 실기로 보여 줄 수 있어요.",
    "multimedia-content-expert": "필요한 콘텐츠 기획과 제작 과정을 필기와 실기로 다뤄요.",
    "human-factors-engineer": "필요한 사용자의 몸과 마음, 행동에 대한 이해를 익힐 수 있어요.",
  },
  media: {
    gtq: "필요한 썸네일과 홍보 이미지를 포토샵으로 만드는 능력을 보여 줄 수 있어요.",
    gtqi: "필요한 로고와 그래픽을 일러스트레이터로 만드는 능력을 보여 줄 수 있어요.",
    "multimedia-content-expert": "필요한 콘텐츠 기획과 제작 과정을 필기와 실기로 다뤄요.",
    "computer-graphics-craftsman": "필요한 그래픽 제작 기본기를 필기와 실기로 보여 줄 수 있어요.",
    "kbs-korean": "필요한 우리말 이해와 표현 능력을 점수와 등급으로 보여 줄 수 있어요.",
  },
  architecture: {
    "architecture-engineer": "필요한 건축 계획, 구조, 시공, 법규 지식을 폭넓게 다뤄요.",
    "architecture-industrial-engineer": "필요한 건축 계획, 구조, 시공 기본 지식을 다뤄요.",
    "interior-architecture-engineer": "필요한 실내 공간 계획부터 시공까지의 과정을 다뤄요.",
    "interior-architecture-industrial-engineer": "필요한 실내 공간 계획과 시공 기본 과정을 다뤄요.",
    "interior-architecture-craftsman": "필요한 실내 공간 도면 작성 기본기를 실기로 보여 줄 수 있어요.",
    "architectural-cad-craftsman": "필요한 건축 도면을 컴퓨터로 그리는 능력을 실기로 보여 줄 수 있어요.",
    gtq: "필요한 발표 이미지를 포토샵으로 만드는 능력을 보여 줄 수 있어요.",
    "computer-specialist-level-1": "필요한 수량과 일정 자료를 엑셀로 정리하는 능력을 보여 줄 수 있어요.",
  },
  qa: {
    "info-processing-engineer": "필요한 소프트웨어 개발과 테스트 기본 지식을 보여 줄 수 있어요.",
    "info-processing-industrial-engineer": "필요한 프로그래밍과 데이터베이스 기본기를 보여 줄 수 있어요.",
    "programming-craftsman": "필요한 프로그래밍 기초를 필기와 실기로 익힐 수 있어요.",
    sqld: "필요한 데이터 확인을 SQL로 직접 하는 데 도움이 돼요.",
    "linux-master-level-2": "필요한 서버 환경을 이해하는 데 도움이 돼요.",
    "network-administrator-level-2": "필요한 네트워크 환경을 이해하는 데 도움이 돼요.",
    "quality-management-engineer": "필요한 품질을 숫자로 관리하는 방법을 다뤄요.",
  },
  ai: {
    "aice-associate": "필요한 AI 모델이 만들어지는 과정을 파이썬 실기로 직접 익힐 수 있어요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
    sqld: "필요한 데이터를 SQL로 뽑고 정리하는 능력을 보여 줄 수 있어요.",
    "bigdata-analysis-engineer": "필요한 데이터 분석 과정 전체를 다뤄요.",
    "info-processing-engineer": "필요한 소프트웨어 기본기를 보여 줄 수 있어요.",
  },
  operations: {
    sqld: "필요한 이용 현황을 SQL로 직접 뽑아 보는 데 도움이 돼요.",
    "business-info-visualization": "필요한 운영 지표를 한눈에 보이게 정리하는 연습이 돼요.",
    "computer-specialist-level-1": "필요한 문의와 데이터 정리를 엑셀로 하는 능력을 보여 줄 수 있어요.",
    "social-survey-analyst-level-2": "필요한 고객 만족도 조사를 설계하고 분석하는 법을 익힐 수 있어요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
    itq: "필요한 엑셀, 파워포인트, 한글 활용 능력을 과목별로 골라 보여 줄 수 있어요.",
    "ecommerce-manager-level-2": "필요한 온라인 판매와 고객 관리 지식을 다뤄요.",
    "quality-management-engineer": "필요한 지표 관리와 개선 방법을 통계로 다뤄요.",
  },
  business: {
    "business-info-visualization": "필요한 매출과 시장 지표를 한눈에 보이게 정리하는 연습이 돼요.",
    "social-survey-analyst-level-2": "필요한 시장 조사를 설계하고 분석하는 법을 익힐 수 있어요.",
    tesat: "필요한 경제와 시장 이해도를 점수와 등급으로 보여 줄 수 있어요.",
    "computer-specialist-level-1": "필요한 실적과 고객 자료 정리를 엑셀로 하는 능력을 보여 줄 수 있어요.",
    sqld: "필요한 고객과 매출 데이터를 SQL로 직접 뽑아 보는 데 도움이 돼요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
    "ecommerce-manager-level-2": "필요한 온라인 판매와 마케팅 지식을 다뤄요.",
  },
  hr: {
    "computer-specialist-level-1": "필요한 인원과 평가 자료 정리를 엑셀로 하는 능력을 보여 줄 수 있어요.",
    "social-survey-analyst-level-2": "필요한 구성원 설문을 설계하고 분석하는 법을 익힐 수 있어요.",
    itq: "필요한 엑셀, 파워포인트, 한글 활용 능력을 과목별로 골라 보여 줄 수 있어요.",
    "vocational-counselor-level-2": "필요한 직업 심리와 노동 관계 법 지식을 익힐 수 있어요.",
    "business-info-visualization": "필요한 인원과 채용 지표를 한눈에 보이게 정리하는 연습이 돼요.",
  },
  it: {
    "info-processing-engineer": "필요한 소프트웨어 개발 기본기를 보여 줄 수 있어요.",
    "info-processing-industrial-engineer": "필요한 프로그래밍과 데이터베이스 기본기를 보여 줄 수 있어요.",
    "programming-craftsman": "필요한 프로그래밍 기초를 필기와 실기로 익힐 수 있어요.",
    sqld: "필요한 데이터베이스와 SQL 기본기를 보여 줄 수 있어요.",
    "linux-master-level-2": "필요한 리눅스 서버를 다루는 기본기를 보여 줄 수 있어요.",
    "network-administrator-level-2": "필요한 네트워크 기본 지식을 필기와 실기로 보여 줄 수 있어요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
    "bigdata-analysis-engineer": "필요한 데이터 분석 과정 전체를 다뤄요.",
    "web-design-craftsman": "필요한 웹페이지 구현 기본기를 실기로 보여 줄 수 있어요.",
    "info-security-engineer": "필요한 정보보안 지식을 직접 다뤄요.",
    "embedded-engineer": "필요한 기기 속 소프트웨어 설계와 구현을 직접 다뤄요.",
  },
  quality: {
    "quality-management-engineer": "필요한 통계적 품질 관리와 생산 시스템을 직접 다뤄요.",
    "business-info-visualization": "필요한 품질과 생산 지표를 한눈에 보이게 정리하는 연습이 돼요.",
    "computer-specialist-level-1": "필요한 생산과 검사 자료를 엑셀로 정리하는 능력을 보여 줄 수 있어요.",
    sqld: "필요한 생산 데이터를 SQL로 직접 뽑아 보는 데 도움이 돼요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
    "bigdata-analysis-engineer": "필요한 데이터 분석 과정 전체를 다뤄요.",
    "human-factors-engineer": "필요한 작업 환경과 작업자의 안전을 다뤄요.",
  },
  research: {
    gtq: "필요한 홍보 이미지를 포토샵으로 만드는 능력을 보여 줄 수 있어요.",
    "social-survey-analyst-level-2": "필요한 설문 설계와 조사 결과 분석을 익힐 수 있어요.",
    gtqi: "필요한 로고와 그래픽을 일러스트레이터로 만드는 능력을 보여 줄 수 있어요.",
    "business-info-visualization": "필요한 성과 지표를 한눈에 보이게 정리하는 연습이 돼요.",
    sqld: "필요한 고객 데이터를 SQL로 직접 뽑아 보는 데 도움이 돼요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
    "ecommerce-manager-level-2": "필요한 온라인 판매와 마케팅 지식을 다뤄요.",
  },
};

/** 개발 경력이 있을 때 "{희망 직무} 직무에" 뒤에 붙는 말. career는 "개발 경력 5년" 또는 "개발 경력" */
const DEV_BENEFITS: Partial<Record<CertId, (career: string) => string>> = {
  "info-processing-engineer": (career) => `${career}을 자격으로 함께 보여 줄 수 있어요.`,
  sqld: (career) => `필요한 SQL 능력을 ${career}에 더해 자격으로 보여 줄 수 있어요.`,
  adsp: (career) => `필요한 데이터 분석 기본 개념을 ${career}에 더할 수 있어요.`,
  "bigdata-analysis-engineer": (career) => `필요한 데이터 분석 과정을 ${career}에 더할 수 있어요.`,
  "business-info-visualization": (career) => `필요한 지표 대시보드 능력을 ${career}에 더할 수 있어요.`,
  "aice-associate": (career) => `필요한 AI 모델링 능력을 파이썬 실기로 ${career}에 더할 수 있어요.`,
  "linux-master-level-2": (career) => `필요한 리눅스 서버 기본기를 ${career}에 더할 수 있어요.`,
  sqlp: (career) => `필요한 SQL 튜닝 능력을 ${career}과 함께 보여 줄 수 있어요.`,
  adp: (career) => `필요한 고급 데이터 분석 능력을 ${career}에 더할 수 있어요.`,
};

/** 희망 직무를 정하지 않았거나, 이어지는 자격증이 목록에 없을 때 쓰는 말 */
const GENERAL_BENEFITS: Partial<Record<CertId, string>> = {
  "info-processing-engineer": "소프트웨어 기본기를 보여 줄 수 있어요.",
  sqld: "데이터를 뽑고 정리하는 SQL 기본기를 익힐 수 있어요.",
  adsp: "데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
  "social-survey-analyst-level-2": "설문 설계와 통계 분석을 익힐 수 있어요.",
  "computer-specialist-level-1": "문서와 데이터를 다루는 기본기를 보여 줄 수 있어요.",
  "service-experience-design-engineer": "사용자 조사와 서비스 기획 과정을 익힐 수 있어요.",
  gtq: "포토샵 활용 능력을 실기로 보여 줄 수 있어요.",
  "bigdata-analysis-engineer": "데이터 분석 과정 전체를 익힐 수 있어요.",
  "business-info-visualization": "숫자를 그래프와 표로 알아보기 쉽게 정리하는 법을 익힐 수 있어요.",
  itq: "엑셀, 파워포인트, 한글 활용 능력을 과목별로 골라 보여 줄 수 있어요.",
  "quality-management-engineer": "통계로 품질을 관리하는 능력을 자격으로 보여 줄 수 있어요.",
  "vocational-counselor-level-2": "직업 심리와 취업 상담 지식을 익힐 수 있어요.",
  "architecture-engineer": "건축 전공 지식을 자격으로 보여 줄 수 있어요.",
  "interior-architecture-engineer": "실내 공간 계획 지식을 자격으로 보여 줄 수 있어요.",
  "architecture-industrial-engineer": "건축 기본 지식을 자격으로 보여 줄 수 있어요.",
  "interior-architecture-industrial-engineer": "실내 공간 계획 기본 지식을 자격으로 보여 줄 수 있어요.",
  "architectural-cad-craftsman": "건축 도면을 컴퓨터로 그리는 능력을 실기로 보여 줄 수 있어요.",
};

/**
 * 희망 직무에 이 말이 있으면 먼저 추천하는 자격증과 이유 (2026-12-28). "{희망 직무} 직무에" 뒤에 붙는다.
 * 모두 응시 제한이 없는 자격증이다. 앞에서부터 처음 맞는 하나만 쓴다
 */
const TOPICS: { pattern: RegExp; certId: CertId; benefit: string }[] = [
  { pattern: /(직업|진로|취업|커리어)\s*(상담|지원|컨설|코치|코칭)/, certId: "vocational-counselor-level-2", benefit: "필요한 직업 심리와 취업 상담 지식을 직접 다뤄요." },
  { pattern: /게임\s*(시나리오|기획|디렉터)/, certId: "game-planning-expert", benefit: "필요한 게임 기획 지식을 직접 다뤄요." },
  { pattern: /이러닝|에듀테크|교육\s*(기획|운영|콘텐츠|서비스|pm|담당)/i, certId: "elearning-manager", benefit: "필요한 온라인 교육 기획과 운영 과정을 다뤄요." },
  { pattern: /이커머스|커머스|쇼핑몰|전자상거래|(^|[^a-z])md([^a-z]|$)/i, certId: "ecommerce-manager-level-2", benefit: "필요한 온라인 판매 기획과 운영을 다뤄요." },
  { pattern: /기자|아나운서|작가|에디터|카피라이터/, certId: "kbs-korean", benefit: "필요한 우리말 이해와 표현 능력을 점수와 등급으로 보여 줄 수 있어요." },
  { pattern: /금융|은행|증권|경제/, certId: "tesat", benefit: "필요한 경제 이해도를 점수와 등급으로 보여 줄 수 있어요." },
  { pattern: /퍼블리셔|웹\s*디자/, certId: "web-design-craftsman", benefit: "필요한 웹페이지 구현과 제작 능력을 보여 줄 수 있어요." },
];

function findTopic(targetJob: string) {
  return TOPICS.find(({ pattern }) => pattern.test(targetJob));
}

/** 화면 글자가 깨지지 않게 문장에 넣을 전공 이름. "경영학과" → "경영학", "경영학 전공" → "경영학" */
function majorName(major: string): string {
  return major.trim().replace(/\s*전공$/, "").replace(/학과$/, "학");
}

/** "비전공"은 전공 이름이 아니므로 "비전공 전공"이 되지 않게 한다 */
function majorPhrase(major: string, related: boolean): string {
  if (major === NO_MAJOR) return "비전공이어도";
  return `${majorName(major)} 전공${related ? "과 이어지고," : "이어도"}`;
}

function isHighSchool(input: RecommendationInput): boolean {
  return input.education_level === "고등학교 졸업";
}

/** "컴퓨터공학을 배운 경험과도 이어져요." 받침에 따라 을·를을 고른다 */
function learnedPhrase(major: string): string {
  const name = majorName(major);
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  const particle = code >= 0 && code < 11172 && code % 28 === 0 ? "를" : "을";
  return `${name}${particle} 배운 경험과도 이어져요.`;
}

/** 개발 경력이 있을 때의 추천. 순서는 가설이다. 해당하지 않는 직무는 undefined */
function pickForDeveloper(family: JobFamily, engineerExam: boolean, serviceDesign: boolean, aiJob: boolean, input: RecommendationInput): CertId[] | undefined {
  switch (family) {
    case "planning":
      if (serviceDesign) return ["info-processing-engineer", "service-experience-design-engineer", aiJob ? "aice-associate" : "adsp"];
      return [engineerExam ? "info-processing-engineer" : "sqld", aiJob ? "aice-associate" : "adsp", "business-info-visualization"];
    case "data":
      if (canTakeAdp(input)) return ["bigdata-analysis-engineer", "sqld", "adp"];
      return engineerExam ? ["bigdata-analysis-engineer", "sqld", "adsp"] : ["sqld", "adsp", "business-info-visualization"];
    case "dev":
      // 경력이 3년 이상이면 SQLD 대신 상위 자격인 SQLP를 권한다 (기간은 가설)
      if (engineerExam) return ["info-processing-engineer", isSeniorDeveloper(input) ? "sqlp" : "sqld", aiJob ? "aice-associate" : "linux-master-level-2"];
      return ["sqld", aiJob ? "aice-associate" : "linux-master-level-2"];
    case "undecided":
      return engineerExam ? ["info-processing-engineer", "sqld"] : ["sqld", "adsp"];
    default:
      return undefined;
  }
}

function pickCerts(family: JobFamily, major: string, input: RecommendationInput, targetJob: string): CertId[] {
  const graduate = isGraduate(input);
  const juniorCollege = input.education_level === "전문대 졸업(예정)";
  const aiJob = isAiJob(targetJob);
  const creative = MAJOR.creative.test(major);
  const serviceDesign = graduate && isServiceDesignMajor(major);
  const computing = MAJOR.computing.test(major);
  const statistics = MAJOR.statistics.test(major);
  const society = MAJOR.society.test(major);
  const industrial = graduate && isMajorIn(INDUSTRIAL_MAJORS, major);
  switch (family) {
    case "planning":
      if (graduate && computing) return ["info-processing-engineer", "sqld", aiJob ? "aice-associate" : "bigdata-analysis-engineer"];
      if (graduate && statistics) return ["bigdata-analysis-engineer", "sqld", "social-survey-analyst-level-2"];
      if (industrial) return ["sqld", "adsp", "quality-management-engineer"];
      if (society) return ["social-survey-analyst-level-2", "adsp", "business-info-visualization"];
      if (serviceDesign) return ["service-experience-design-engineer", "social-survey-analyst-level-2", "adsp"];
      if (creative) return ["social-survey-analyst-level-2", "adsp", "gtq"];
      if (computing && aiJob) return ["sqld", "adsp", "aice-associate"];
      return ["sqld", "adsp", "business-info-visualization"];
    case "data":
      if (!graduate) return ["sqld", "adsp", "business-info-visualization"];
      if (computing) return ["bigdata-analysis-engineer", "info-processing-engineer", "sqld"];
      if (industrial) return ["bigdata-analysis-engineer", "quality-management-engineer", "sqld"];
      return ["bigdata-analysis-engineer", "sqld", "adsp"];
    case "dev":
      if (/임베디드|펌웨어/.test(targetJob)) {
        if (!graduate) return [juniorCollege ? "info-processing-industrial-engineer" : "programming-craftsman", "linux-master-level-2"];
        return CHECK_MAJOR_CERTS["embedded-engineer"]!(major) ? ["embedded-engineer", "info-processing-engineer", "linux-master-level-2"] : ["info-processing-engineer", "linux-master-level-2"];
      }
      if (/프론트엔드/.test(targetJob)) return graduate ? ["info-processing-engineer", "sqld", "web-design-craftsman"] : ["web-design-craftsman", "sqld"];
      if (aiJob) return graduate ? ["info-processing-engineer", "aice-associate", "sqld"] : ["aice-associate", "sqld"];
      if (graduate) return ["info-processing-engineer", "sqld", "linux-master-level-2"];
      return [juniorCollege ? "info-processing-industrial-engineer" : "programming-craftsman", "sqld", "linux-master-level-2"];
    case "it":
      return [graduate ? "info-processing-engineer" : juniorCollege ? "info-processing-industrial-engineer" : "programming-craftsman", "sqld", "linux-master-level-2"];
    case "quality":
      if (graduate && CHECK_MAJOR_CERTS["quality-management-engineer"]!(major)) return ["quality-management-engineer", "business-info-visualization", "computer-specialist-level-1"];
      return ["business-info-visualization", "computer-specialist-level-1", "sqld"];
    case "infra": {
      const picks: CertId[] = ["linux-master-level-2", "network-administrator-level-2"];
      if (/네트워크/.test(targetJob)) picks.reverse();
      return graduate ? [...picks, "info-processing-engineer"] : picks;
    }
    case "security":
      // 정보보안기사는 모든 학과가 응시할 수 있다. 학력·경력 조건은 있다 (한국방송통신전파진흥원)
      return graduate ? ["info-security-engineer", "info-processing-engineer", "network-administrator-level-2"] : [];
    case "office":
      return ["computer-specialist-level-1", "computer-specialist-level-2", "itq"];
    case "research":
      return /마케팅|마케터/.test(targetJob) ? ["social-survey-analyst-level-2", "gtq"] : ["social-survey-analyst-level-2"];
    case "design":
      if (/ux|ui|서비스|경험|프로덕트/i.test(targetJob)) {
        return serviceDesign
          ? ["service-experience-design-engineer", "social-survey-analyst-level-2", "gtq"]
          : ["social-survey-analyst-level-2", "gtq", "gtqi"];
      }
      if (/색채|컬러|패션|제품/.test(targetJob)) return serviceDesign ? ["colorist-engineer", "gtqi", "gtq"] : ["gtqi", "gtq"];
      if (/그래픽|시각|편집|브랜드/.test(targetJob)) {
        if (serviceDesign) return ["visual-design-engineer", "gtq", "gtqi"];
        if (juniorCollege && isServiceDesignMajor(major)) return ["visual-design-industrial-engineer", "gtq", "gtqi"];
      }
      return serviceDesign ? ["gtq", "gtqi", "service-experience-design-engineer"] : ["gtq", "gtqi", "computer-graphics-craftsman"];
    case "media":
      return ["multimedia-content-expert", "gtq", "gtqi"];
    case "architecture":
      return pickForArchitecture(major, input, targetJob);
    case "qa":
      if (graduate) return ["info-processing-engineer", "sqld", "linux-master-level-2"];
      return [juniorCollege ? "info-processing-industrial-engineer" : "programming-craftsman", "sqld", "linux-master-level-2"];
    case "ai":
      return ["aice-associate", "adsp", "sqld"];
    case "operations":
      return /운영/.test(targetJob)
        ? ["sqld", "business-info-visualization", "computer-specialist-level-1"]
        : ["computer-specialist-level-1", "social-survey-analyst-level-2", "business-info-visualization"];
    case "business":
      return /영업|세일즈/.test(targetJob)
        ? ["business-info-visualization", "computer-specialist-level-1", "tesat"]
        : ["business-info-visualization", "social-survey-analyst-level-2", "tesat"];
    case "hr":
      return ["computer-specialist-level-1", "vocational-counselor-level-2", "social-survey-analyst-level-2"];
    case "undecided":
      if (isMajorIn([...ARCHITECTURE_MAJORS, ...INTERIOR_MAJORS], major)) return [pickForArchitecture(major, input, "")[0], "computer-specialist-level-1"];
      if (serviceDesign) return ["service-experience-design-engineer", "gtq"];
      if (industrial) return ["quality-management-engineer", "adsp"];
      if (creative) return ["gtq", "computer-specialist-level-1"];
      if (computing) return graduate ? ["info-processing-engineer", "sqld"] : ["sqld", "adsp"];
      if (statistics) return ["adsp", "sqld"];
      if (society) return ["social-survey-analyst-level-2", "computer-specialist-level-1"];
      return ["computer-specialist-level-1", "adsp"];
    case "other":
      return ["computer-specialist-level-1"];
  }
}

function recommendReason(certId: CertId, family: JobFamily, input: RecommendationInput, more = false): string {
  const major = input.major ?? "";
  const job = input.target_job ?? "";
  const dev = devCareer(input.career);
  const careerName = dev?.years ? `개발 경력 ${dev.years}년` : "개발 경력";
  const general = GENERAL_BENEFITS[certId] ?? "";
  const graduation = isFinalYear(input) ? "마지막 학년이면 졸업예정자로" : "대학 졸업(예정)으로";
  const topic = findTopic(job);
  const benefit = topic?.certId === certId
    ? `${job} 직무에 ${topic.benefit}`
    : family === "undecided"
      ? `직무를 정하기 전이라면 ${general}`
      : family === "other"
        ? more
          ? `${job} 직무와 바로 이어지지는 않지만, ${general}`
          : `${job} 직무와 바로 이어지는 자격증은 아직 목록에 없어요. 대신 ${general}`
        : `${job} 직무에 ${(dev && DEV_BENEFITS[certId]?.(careerName)) ?? JOB_BENEFITS[family]?.[certId] ?? general}`;

  if (certId in CHECK_MAJOR_CERTS && !(certId === "quality-management-engineer" && isMajorIn(INDUSTRIAL_MAJORS, major))) {
    return `${benefit} 관련 학과 대학 졸업(예정)이나 실무 경력이 있어야 응시할 수 있어요. ${majorName(major)} 전공이 관련 학과인지는 시행처에서 확인해 주세요.`;
  }
  if (DESIGN_MAJOR_CERTS.includes(certId) || certId === "quality-management-engineer") {
    const how = certId.endsWith("industrial-engineer") ? "전문대 졸업(예정)으로" : graduation;
    // 5년제 건축학과의 4학년은 마지막 학년이 아니다
    const fiveYear = isFinalYear(input) && /^건축/.test(major) ? " 5년제라면 5학년부터 응시할 수 있어요." : "";
    return `${benefit} ${majorName(major)} 전공은 관련 학과 목록에 있어 ${how} 응시할 수 있어요.${fiveYear} 심사는 졸업증명서의 학과명으로 하니 시행처에서 한 번 확인해 주세요.`;
  }
  // 응시 자격을 원문으로 확인하지 못했다. 응시 제한이 없다고 말하지 않는다
  if (certId === "aice-associate") {
    const linked = RELATED_MAJORS[certId]?.some((pattern) => pattern.test(major)) ?? false;
    const link = !linked ? "" : isHighSchool(input) ? ` ${learnedPhrase(major)}` : ` ${majorName(major)} 전공과 이어져요.`;
    return `${benefit}${link} 응시 자격은 시행처에서 확인해 주세요.`;
  }
  if (certId === "adp") {
    return `${benefit} 학사 취득 후 실무 경력 3년 이상이면 응시할 수 있어요. 경력 인정 여부는 시행처에서 확인해 주세요.`;
  }
  // 시험일 전에 학사 학위를 받아야 한다 (데이터자격검정 응시자격). 졸업 예정자에게 바로 응시할 수 있다고 말하지 않는다
  if (certId === "sqlp" && isGraduate(input)) {
    return `${benefit} 시험일 전까지 학사 학위를 받아야 응시할 수 있어요. 졸업 예정이라면 시행처에서 응시 자격을 확인해 주세요.`;
  }
  // 대학 졸업(예정)이 아닌데 기사를 추천했다면 개발 경력으로 응시하는 경우다
  if (NEEDS_DEGREE.includes(certId) && !isGraduate(input)) {
    const after = input.education_level === "전문대 졸업(예정)" ? "졸업 후 " : "";
    return `${benefit} ${after}실무 경력 ${requiredYears(input)}년 이상이면 전공과 관계없이 응시할 수 있어요. 경력 인정 여부는 시행처에서 확인해 주세요.`;
  }
  const eligible = NEEDS_DEGREE.includes(certId) ? `${graduation} 응시할 수 있어요.` : "응시 제한이 없어요.";
  const related = RELATED_MAJORS[certId]?.some((pattern) => pattern.test(major)) ?? false;
  // 정보처리산업기사는 전공과 관계없이 전문대 졸업(예정)이면 응시할 수 있다 (Q-Net). 전문대 졸업(예정)에게만 추천한다
  if (certId === "info-processing-industrial-engineer") return `${benefit} ${majorPhrase(major, related)} 전문대 졸업(예정)으로 응시할 수 있어요.`;
  // 고졸(대학 중퇴 포함)에게는 전공을 마친 사람에게 하는 말을 쓰지 않는다 (2026-12-31 사용자 테스트 T4)
  if (isHighSchool(input) && !NEEDS_DEGREE.includes(certId)) {
    return `${benefit} 고등학교 졸업으로도 볼 수 있어요.${related ? ` ${learnedPhrase(major)}` : ""}`;
  }
  return `${benefit} ${majorPhrase(major, related)} ${eligible}`;
}

function relatedMajorNeeded(major: string): string {
  const check = major === NO_MAJOR ? "" : ` ${majorName(major)} 전공이 관련 학과인지는 시행처에서 확인해 주세요.`;
  return `관련 학과를 졸업하거나 실무 경력이 있어야 해요.${check}`;
}

/** 개발 경력 3년 이상 */
function isSeniorDeveloper(input: RecommendationInput): boolean {
  return (devCareer(input.career)?.years ?? 0) >= 3;
}

/** ADP 응시 자격 중 "학사 취득 후 실무 경력 3년 이상". ADsP 보유 여부는 묻지 않는다. 재학생은 마지막 학년이어도 학사 취득 전이라 넣지 않는다 */
function canTakeAdp(input: RecommendationInput): boolean {
  return input.education_level === "대학교 졸업(예정)" && isSeniorDeveloper(input);
}

/** 대학 졸업(예정)이 아니어도 개발 경력으로 기사 시험을 볼 수 있는지. 학력이 "기타"면 4년으로 본다 */
function hasEnoughCareer(input: RecommendationInput): boolean {
  const years = devCareer(input.career)?.years ?? 0;
  return years >= requiredYears(input);
}

function excludedCerts(family: JobFamily, input: RecommendationInput, picks: CertId[]): CertReason[] {
  const level = input.education_level;
  const graduate = isGraduate(input);
  const noCareer = !input.career || input.career === "없음";
  const major = input.major ?? "";
  const dev = devCareer(input.career);
  const wantsServiceDesign = family === "design" || (family === "planning" && MAJOR.creative.test(major));
  if (family === "ai" || family === "operations" || family === "business" || family === "hr" || family === "research" || family === "media" || family === "infra" || family === "it" || family === "quality" || family === "undecided" || family === "other") return [];

  const architectEngineer: CertId = isInteriorJob(input.target_job ?? "") ? "interior-architecture-engineer" : "architecture-engineer";
  if (family === "architecture" && graduate) {
    return picks.includes(architectEngineer) ? [] : [{ cert_id: architectEngineer, reason: relatedMajorNeeded(major) }];
  }

  if (graduate) {
    const excluded: CertReason[] = [];
    // 관련 학과인데 다른 자격증이 앞서 빠진 경우는 응시할 수 없는 것이 아니므로 제외로 보이지 않는다
    if (wantsServiceDesign && !picks.includes("service-experience-design-engineer") && !isServiceDesignMajor(major)) {
      excluded.push({ cert_id: "service-experience-design-engineer", reason: relatedMajorNeeded(major) });
    }
    if (family === "data" && !picks.includes("adp")) {
      excluded.push({ cert_id: "adp", reason: "ADsP를 먼저 취득하거나 정해진 실무 경력이 있어야 응시할 수 있어요." });
    }
    if (family !== "office" && family !== "design" && noCareer) {
      excluded.push({
        cert_id: "info-management-pe",
        reason: "기사를 먼저 취득하고 같은 분야 실무 경력을 쌓아야 해서 지금은 응시할 수 없어요.",
      });
    }
    return excluded;
  }

  const engineers: CertId[] =
    family === "security"
      ? ["info-security-engineer", "info-processing-engineer"]
      : family === "office"
        ? ["info-processing-engineer", "info-security-engineer"]
        : family === "dev" || family === "qa"
          ? ["info-processing-engineer"]
          : family === "architecture"
            ? [architectEngineer]
            : wantsServiceDesign
              ? ["service-experience-design-engineer"]
              : ["bigdata-analysis-engineer", "info-processing-engineer"];

  // 2년제인지 3년제인지 적지 않은 전문대 졸업자. 3년제면 경력 1년으로 응시할 수 있어 함께 알린다
  const mayBeThreeYear = level === "전문대 졸업(예정)" && !input.education_detail && (dev?.years ?? 0) >= 1;
  // 개발 경력 기간을 모르거나 짧으면, 추천에서 빠진 정보처리기사의 이유를 알린다
  if (dev && !picks.includes("info-processing-engineer") && !hasEnoughCareer(input) && family !== "design" && family !== "architecture") {
    return [
      {
        cert_id: "info-processing-engineer",
        reason: dev.years
          ? `개발 경력 ${dev.years}년으로는 기간이 부족할 수 있어요.${mayBeThreeYear ? " 3년제를 졸업했다면 졸업 후 경력 1년부터 응시할 수 있어요." : ""} 시행처에서 응시 자격을 확인해 주세요.`
          : "개발 경력 기간에 따라 응시할 수도 있어요. 시행처에서 응시 자격을 확인해 주세요.",
      },
    ];
  }

  // 경력이 있거나 학력이 기타면 응시 자격이 생길 수 있어 제외로 단정하지 않는다.
  // 추천이 하나도 없을 때만 빈 화면이 되지 않게 확인이 필요하다고 알린다
  if (!noCareer || level === "기타") {
    if (picks.length > 0) return [];
    return engineers.map((cert_id) => ({
      cert_id,
      reason: "학력과 경력에 따라 응시할 수도 있어요. 시행처에서 응시 자격을 확인해 주세요.",
    }));
  }
  const reason =
    level === "대학교 재학"
      ? input.education_detail === "저학년"
        ? "재학 중인 지금은 아직 응시할 수 없어요."
        : `4년제 대학의 마지막 학년이면 ${wantsServiceDesign || family === "architecture" ? "관련 학과일 때 " : ""}지금도 응시할 수 있어요. \"4학년 재학\"처럼 학년을 적어 다시 추천받아 보세요.`
      : "기사 시험은 대학 졸업(예정)이나 정해진 경력이 있어야 응시할 수 있어요.";
  return engineers.map((cert_id) => ({ cert_id, reason }));
}

/** 전공·희망 직무·학력이 모두 있을 때의 추천 결과 */
export function recommendByRules(input: RecommendationInput): AiResponse {
  const major = input.major ?? "";
  const family = jobFamily(input.target_job ?? "");
  const graduate = isGraduate(input);
  const base =
    (devCareer(input.career) &&
      pickForDeveloper(family, graduate || hasEnoughCareer(input), graduate && isServiceDesignMajor(major), isAiJob(input.target_job ?? ""), input)) ||
    pickCerts(family, major, input, input.target_job ?? "");
  // 직무 이름과 바로 이어지는 자격증이 있으면 맨 앞에 둔다. 어느 계열도 아닌 직무라면 그것만 추천한다
  const topic = findTopic(input.target_job ?? "");
  const picks = !topic ? base : family === "other" ? [topic.certId] : [...new Set([topic.certId, ...base])].slice(0, 3);
  return {
    status: "recommended",
    recommendations: picks.map((cert_id) => ({ cert_id, reason: recommendReason(cert_id, family, input) })),
    excluded: excludedCerts(family, input, picks),
  };
}

/**
 * [다른 추천 더 보기]의 후보 (more-recommendations). 직무마다 이어지는 순서대로 적고, 응시 조건은 canSuggest에서 거른다.
 * 여기에 있는 자격증은 모두 JOB_BENEFITS(직무 미정·기타는 GENERAL_BENEFITS)에 이유가 있어야 한다. 순서는 가설이다
 */
export const MORE_POOL: Record<JobFamily, readonly CertId[]> = {
  planning: ["sqld", "adsp", "business-info-visualization", "social-survey-analyst-level-2", "bigdata-analysis-engineer", "info-processing-engineer", "service-experience-design-engineer", "quality-management-engineer", "human-factors-engineer", "embedded-engineer", "aice-associate", "gtq"],
  data: ["sqld", "adsp", "business-info-visualization", "bigdata-analysis-engineer", "quality-management-engineer", "info-processing-engineer", "social-survey-analyst-level-2", "aice-associate", "computer-specialist-level-1"],
  dev: ["info-processing-engineer", "info-processing-industrial-engineer", "sqld", "embedded-engineer", "linux-master-level-2", "network-administrator-level-2", "aice-associate", "web-design-craftsman", "programming-craftsman"],
  it: ["info-processing-engineer", "info-processing-industrial-engineer", "sqld", "adsp", "network-administrator-level-2", "bigdata-analysis-engineer", "embedded-engineer", "linux-master-level-2", "web-design-craftsman", "info-security-engineer", "programming-craftsman"],
  infra: ["linux-master-level-2", "network-administrator-level-2", "info-security-engineer", "info-processing-engineer", "sqld"],
  security: ["info-security-engineer", "network-administrator-level-2", "linux-master-level-2", "info-processing-engineer", "sqld"],
  office: ["computer-specialist-level-1", "itq", "computer-specialist-level-2", "business-info-visualization", "adsp"],
  design: ["gtq", "gtqi", "service-experience-design-engineer", "visual-design-engineer", "visual-design-industrial-engineer", "colorist-engineer", "computer-graphics-craftsman", "web-design-craftsman", "human-factors-engineer", "social-survey-analyst-level-2", "multimedia-content-expert"],
  media: ["multimedia-content-expert", "gtq", "gtqi", "computer-graphics-craftsman", "kbs-korean"],
  architecture: ["architectural-cad-craftsman", "interior-architecture-craftsman", "computer-specialist-level-1", "gtq"],
  qa: ["info-processing-engineer", "info-processing-industrial-engineer", "sqld", "linux-master-level-2", "quality-management-engineer", "network-administrator-level-2", "programming-craftsman"],
  quality: ["quality-management-engineer", "business-info-visualization", "computer-specialist-level-1", "sqld", "human-factors-engineer", "bigdata-analysis-engineer", "adsp"],
  ai: ["aice-associate", "adsp", "sqld", "bigdata-analysis-engineer", "info-processing-engineer"],
  operations: ["sqld", "business-info-visualization", "computer-specialist-level-1", "social-survey-analyst-level-2", "adsp", "quality-management-engineer", "ecommerce-manager-level-2", "itq"],
  business: ["business-info-visualization", "social-survey-analyst-level-2", "tesat", "computer-specialist-level-1", "sqld", "adsp", "ecommerce-manager-level-2"],
  hr: ["computer-specialist-level-1", "vocational-counselor-level-2", "social-survey-analyst-level-2", "itq", "business-info-visualization"],
  research: ["social-survey-analyst-level-2", "business-info-visualization", "gtq", "sqld", "adsp", "gtqi", "ecommerce-manager-level-2"],
  undecided: ["computer-specialist-level-1", "adsp", "sqld", "info-processing-engineer", "quality-management-engineer", "social-survey-analyst-level-2", "bigdata-analysis-engineer", "business-info-visualization", "gtq", "vocational-counselor-level-2", "itq"],
  other: ["computer-specialist-level-1", "itq", "adsp", "business-info-visualization", "sqld", "social-survey-analyst-level-2"],
};

/** 지금 조건으로 응시할 수 있거나, 전공만 시행처에서 확인하면 되는 자격증인지. 응시할 수 없는 것은 더 보기에도 넣지 않는다 */
function canSuggest(certId: CertId, input: RecommendationInput): boolean {
  const major = input.major ?? "";
  const graduate = isGraduate(input);
  const juniorCollege = input.education_level === "전문대 졸업(예정)";
  const checkMajor = CHECK_MAJOR_CERTS[certId];
  if (checkMajor) return graduate && checkMajor(major);
  if (certId === "service-experience-design-engineer" || certId === "visual-design-engineer" || certId === "colorist-engineer") return graduate && isServiceDesignMajor(major);
  if (certId === "visual-design-industrial-engineer") return juniorCollege && isServiceDesignMajor(major);
  if (certId === "info-processing-industrial-engineer") return juniorCollege;
  // 정보처리기사는 개발 경력으로도 볼 수 있다. 다른 기사는 경력 인정 범위가 달라 졸업(예정)일 때만 더 보여 준다
  if (certId === "info-processing-engineer") return graduate || hasEnoughCareer(input);
  if (NEEDS_DEGREE.includes(certId)) return graduate;
  return true;
}

/** 이미 보여 준 것과 제외한 것을 뺀 다른 추천. 이어지는 순서대로 모두 돌려주고, 몇 개씩 보여 줄지는 화면이 정한다 */
export function moreByRules(input: RecommendationInput, seen: readonly string[]): CertReason[] {
  const family = jobFamily(input.target_job ?? "");
  return MORE_POOL[family]
    .filter((certId) => !seen.includes(certId) && canSuggest(certId, input))
    .map((cert_id) => ({ cert_id, reason: recommendReason(cert_id, family, input, true) }));
}
