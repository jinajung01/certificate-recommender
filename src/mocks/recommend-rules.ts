import type { AiResponse, CertId, CertReason, RecommendationInput } from "./types";

/**
 * 추천 Mock 규칙: 전공·희망 직무·학력으로 자격증과 이유를 고른다 (AI가 아니라 정해 둔 규칙).
 * 이유에는 사용자가 입력한 전공·직무만 쓴다. 입력하지 않은 전공·직무 이름을 문구에 직접 적지 않는다.
 * 직무별 자격증은 certs.ts의 jobs를 따르고, PM·기획 순서는 "AI PM 수강생용 자격증 7개" 문서의 가설을 따른다.
 * TODO(확인 필요): 실제 AI 연동(KAN-16) 때 없앤다. 추천 순서와 이유 문구는 검수 전
 */
type JobFamily = "planning" | "office" | "dev" | "security" | "data" | "research" | "undecided" | "other";

/** 희망 직무가 PM·기획 계열인지. 소프트 런칭 테스트 대상(AI PM 수강생)용 */
export function isPlanningJob(targetJob: string): boolean {
  return /(^|[^a-z])(pm|po)([^a-z]|$)|기획|프로덕트/i.test(targetJob);
}

/** 앞에서부터 처음 맞는 계열을 쓴다 */
export function jobFamily(targetJob: string): JobFamily {
  if (/모르겠|못\s*정|미정/.test(targetJob)) return "undecided";
  if (isPlanningJob(targetJob)) return "planning";
  if (/사무|행정|총무|경리|비서|데이터\s*(입력|관리)/.test(targetJob)) return "office";
  if (/보안|정보보호/.test(targetJob)) return "security";
  // "사업 개발"처럼 소프트웨어가 아닌 개발은 뺀다
  if (/백엔드|프론트엔드|프로그래머|(데이터|소프트웨어|AI|서버|클라우드)\s*엔지니어/i.test(targetJob)) return "dev";
  if (/개발/.test(targetJob) && !/(사업|제품|상품|교육|신약|인재|부동산)\s*개발/.test(targetJob)) return "dev";
  if (/데이터|통계|^분석/.test(targetJob)) return "data";
  if (/조사|리서치|리서처|마케팅|마케터/.test(targetJob)) return "research";
  return "other";
}

const MAJOR = {
  computing: /컴퓨터|소프트웨어|정보통신|전산|정보보호|정보보안|인공지능/,
  statistics: /통계|수학|데이터/,
  society: /심리|사회/,
  business: /경영|경제|회계|무역/,
};

/** 전공과 이어진다고 말해도 되는 자격증. 여기에 없으면 이어진다고 쓰지 않는다 */
const RELATED_MAJORS: Partial<Record<CertId, RegExp[]>> = {
  "info-processing-engineer": [MAJOR.computing],
  "info-security-engineer": [MAJOR.computing],
  "bigdata-analysis-engineer": [MAJOR.computing, MAJOR.statistics],
  sqld: [MAJOR.computing, MAJOR.statistics],
  adsp: [MAJOR.computing, MAJOR.statistics],
  "business-info-visualization": [MAJOR.business, MAJOR.statistics],
  "social-survey-analyst-level-2": [MAJOR.society, MAJOR.statistics],
};

/** 대학 졸업(예정)이나 경력이 있어야 응시할 수 있는 자격증. 나머지 추천 자격증은 응시 제한이 없다 */
const NEEDS_DEGREE: readonly CertId[] = ["info-processing-engineer", "bigdata-analysis-engineer", "info-security-engineer"];

/** "{희망 직무} 직무에" 뒤에 붙는 말 */
const JOB_BENEFITS: Partial<Record<JobFamily, Partial<Record<CertId, string>>>> = {
  planning: {
    sqld: "필요한 서비스 지표를 SQL로 직접 뽑아 보는 데 도움이 돼요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
    "business-info-visualization": "필요한 지표 대시보드를 만들고 읽는 연습이 돼요.",
    "social-survey-analyst-level-2": "필요한 사용자 조사를 설문 설계와 통계로 익힐 수 있어요.",
    "bigdata-analysis-engineer": "필요한 AI·데이터 제품 이해도를 보여 줄 수 있어요.",
    "info-processing-engineer": "필요한 개발자와의 협업에 쓸 기본 지식을 보여 줄 수 있어요.",
  },
  data: {
    "bigdata-analysis-engineer": "필요한 데이터 분석 과정 전체를 다뤄요.",
    "info-processing-engineer": "필요한 데이터베이스와 프로그래밍 기본기를 보여 줄 수 있어요.",
    "computer-specialist-level-1": "필요한 데이터 정리의 기본기를 보여 줄 수 있어요.",
    sqld: "필요한 데이터를 SQL로 뽑고 정리하는 능력을 보여 줄 수 있어요.",
    adsp: "필요한 데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
    "business-info-visualization": "필요한 데이터 시각화 능력을 보여 줄 수 있어요.",
  },
  dev: {
    "info-processing-engineer": "필요한 소프트웨어 개발 기본기를 보여 줄 수 있어요.",
    sqld: "필요한 데이터베이스와 SQL 기본기를 보여 줄 수 있어요.",
  },
  security: {
    "info-security-engineer": "필요한 정보보안 지식을 직접 다뤄요.",
    "info-processing-engineer": "필요한 IT 기본기를 보여 줄 수 있어요.",
  },
  office: {
    "computer-specialist-level-1": "필요한 문서·데이터 관리 능력을 보여 줄 수 있어요.",
  },
  research: {
    "social-survey-analyst-level-2": "필요한 설문 설계와 조사 결과 분석을 익힐 수 있어요.",
  },
};

/** 희망 직무를 정하지 않았거나, 이어지는 자격증이 목록에 없을 때 쓰는 말 */
const GENERAL_BENEFITS: Partial<Record<CertId, string>> = {
  "info-processing-engineer": "소프트웨어 기본기를 보여 줄 수 있어요.",
  sqld: "데이터를 뽑고 정리하는 SQL 기본기를 익힐 수 있어요.",
  adsp: "데이터 분석 기본 개념을 필기시험 한 번으로 보여 줄 수 있어요.",
  "social-survey-analyst-level-2": "설문 설계와 통계 분석을 익힐 수 있어요.",
  "computer-specialist-level-1": "문서와 데이터를 다루는 기본기를 보여 줄 수 있어요.",
};

/** 화면 글자가 깨지지 않게 문장에 넣을 전공 이름. "경영학과" → "경영학", "경영학 전공" → "경영학" */
function majorName(major: string): string {
  return major.trim().replace(/\s*전공$/, "").replace(/학과$/, "학");
}

function pickCerts(family: JobFamily, major: string, graduate: boolean): CertId[] {
  const computing = MAJOR.computing.test(major);
  const statistics = MAJOR.statistics.test(major);
  const society = MAJOR.society.test(major);
  switch (family) {
    case "planning":
      if (graduate && computing) return ["info-processing-engineer", "sqld", "bigdata-analysis-engineer"];
      if (graduate && statistics) return ["bigdata-analysis-engineer", "sqld", "social-survey-analyst-level-2"];
      if (society) return ["social-survey-analyst-level-2", "adsp", "business-info-visualization"];
      return ["sqld", "adsp", "business-info-visualization"];
    case "data":
      if (!graduate) return ["sqld", "adsp", "business-info-visualization"];
      if (computing) return ["bigdata-analysis-engineer", "info-processing-engineer", "computer-specialist-level-1"];
      return ["bigdata-analysis-engineer", "sqld", "adsp"];
    case "dev":
      return graduate ? ["info-processing-engineer", "sqld"] : ["sqld"];
    case "security":
      // 정보보안기사는 관련 학과만 응시할 수 있어 전공을 확인한다
      if (!graduate) return [];
      return computing ? ["info-security-engineer", "info-processing-engineer"] : ["info-processing-engineer"];
    case "office":
      return ["computer-specialist-level-1"];
    case "research":
      return ["social-survey-analyst-level-2"];
    case "undecided":
      if (computing) return graduate ? ["info-processing-engineer", "sqld"] : ["sqld", "adsp"];
      if (statistics) return ["adsp", "sqld"];
      if (society) return ["social-survey-analyst-level-2", "computer-specialist-level-1"];
      return ["computer-specialist-level-1", "adsp"];
    case "other":
      return ["computer-specialist-level-1"];
  }
}

function recommendReason(certId: CertId, family: JobFamily, major: string, job: string): string {
  const general = GENERAL_BENEFITS[certId] ?? "";
  const benefit =
    family === "undecided"
      ? `직무를 정하기 전이라면 ${general}`
      : family === "other"
        ? `${job} 직무와 바로 이어지는 자격증은 아직 목록에 없어요. 대신 ${general}`
        : `${job} 직무에 ${JOB_BENEFITS[family]?.[certId] ?? general}`;
  const eligible = NEEDS_DEGREE.includes(certId) ? "대학 졸업(예정)으로 응시할 수 있어요." : "응시 제한이 없어요.";
  const related = RELATED_MAJORS[certId]?.some((pattern) => pattern.test(major));
  return `${benefit} ${majorName(major)} 전공${related ? "과 이어지고," : "이어도"} ${eligible}`;
}

function excludedCerts(family: JobFamily, input: RecommendationInput, picks: CertId[]): CertReason[] {
  const level = input.education_level;
  const graduate = level === "대학교 졸업(예정)";
  const noCareer = !input.career || input.career === "없음";
  if (family === "research" || family === "undecided" || family === "other") return [];

  if (graduate) {
    const excluded: CertReason[] = [];
    if (family === "security" && !picks.includes("info-security-engineer")) {
      excluded.push({
        cert_id: "info-security-engineer",
        reason: `관련 학과를 졸업하거나 실무 경력이 있어야 해요. ${majorName(input.major ?? "")} 전공이 관련 학과인지는 시행처에서 확인해 주세요.`,
      });
    }
    if (family !== "office" && noCareer) {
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
        : family === "dev"
          ? ["info-processing-engineer"]
          : ["bigdata-analysis-engineer", "info-processing-engineer"];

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
      ? "대학교 재학 중에는 아직 응시할 수 없어요."
      : "기사 시험은 대학 졸업(예정)이나 정해진 경력이 있어야 응시할 수 있어요.";
  return engineers.map((cert_id) => ({ cert_id, reason }));
}

/** 전공·희망 직무·학력이 모두 있을 때의 추천 결과 */
export function recommendByRules(input: RecommendationInput): AiResponse {
  const major = input.major ?? "";
  const job = input.target_job ?? "";
  const family = jobFamily(job);
  const picks = pickCerts(family, major, input.education_level === "대학교 졸업(예정)");
  return {
    status: "recommended",
    recommendations: picks.map((cert_id) => ({ cert_id, reason: recommendReason(cert_id, family, major, job) })),
    excluded: excludedCerts(family, input, picks),
  };
}
