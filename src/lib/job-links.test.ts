import { describe, expect, it } from "vitest";
import { getCert } from "@/mocks/certs";
import { recommendByRules } from "@/mocks/recommend-rules";
import { EDUCATION_LEVELS, type EducationLevel, type RecommendationInput } from "@/mocks/types";
import { extractConditions } from "./extract";

/** 부트캠프 직무와 건축 전공의 추천 (job-links-architecture) */
function run(major: string, target_job: string, education_level: EducationLevel, extra: Partial<RecommendationInput> = {}) {
  return recommendByRules({ user_message: "", major, target_job, education_level, ...extra });
}
const names = (r: ReturnType<typeof run>) => r.recommendations.map((x) => getCert(x.cert_id)!.name);

const BOOTCAMP_JOBS = [
  "AI PM", "PM", "프로젝트 매니저", "서비스 기획", "프로덕트 오너", "프로덕트 디자이너", "서비스 운영", "운영 매니저", "QA", "CS", "고객 지원",
  "사업 개발", "영업", "인사", "HR", "컨설턴트", "스타트업 창업", "프롬프트 엔지니어", "데이터 분석가", "UX 디자이너", "콘텐츠 기획",
];

describe("부트캠프 직무", () => {
  it.each(BOOTCAMP_JOBS)("%s: 전공·학력과 상관없이 직무와 이어지는 자격증이 3개 나온다", (job) => {
    for (const major of ["비전공", "경영학", "시각디자인", "방송영상", "컴퓨터공학", "건축학"]) {
      for (const level of EDUCATION_LEVELS) {
        const { recommendations } = run(major, job, level);
        expect(new Set(recommendations.map((r) => r.cert_id)).size).toBe(3);
        for (const r of recommendations) expect(r.reason).toMatch(new RegExp(`^${job} 직무에 필요한 `));
      }
    }
  });

  it("프로젝트 매니저는 PM과 같은 자격증을 추천한다", () => {
    expect(names(run("비전공", "프로젝트 매니저", "고등학교 졸업"))).toEqual(names(run("비전공", "PM", "고등학교 졸업")));
  });

  it("건축 전공이어도 AI PM을 희망하면 AI PM 자격증을 추천한다", () => {
    const { recommendations, excluded } = run("건축학", "AI PM", "대학교 졸업(예정)");
    expect(recommendations.map((r) => r.cert_id)).toEqual(["sqld", "adsp", "business-info-visualization"]);
    expect([...recommendations, ...excluded].some((r) => r.cert_id.startsWith("arch"))).toBe(false);
  });
});

describe("건축 직무", () => {
  it("관련 학과 대학 졸업(예정)이면 기사, 전문대면 산업기사를 먼저 추천한다", () => {
    expect(names(run("건축학", "건축 설계", "대학교 졸업(예정)"))).toEqual(["건축기사", "전산응용건축제도기능사", "실내건축기능사"]);
    expect(names(run("건축공학", "시공 관리", "대학교 졸업(예정)"))).toEqual(["건축기사", "전산응용건축제도기능사"]);
    expect(names(run("건축학", "건축 설계", "전문대 졸업(예정)"))[0]).toBe("건축산업기사");
    expect(names(run("실내건축", "인테리어 디자이너", "전문대 졸업(예정)"))[0]).toBe("실내건축산업기사");
    expect(names(run("실내건축", "인테리어 디자이너", "대학교 졸업(예정)"))[0]).toBe("실내건축기사");
  });

  it("건축학과의 실내건축기사 응시 자격은 단정하지 않고 시행처 확인을 안내한다", () => {
    const r = run("건축학", "인테리어 디자이너", "대학교 졸업(예정)");
    expect(names(r)).not.toContain("실내건축기사");
    expect(r.excluded).toEqual([{ cert_id: "interior-architecture-engineer", reason: expect.stringContaining("시행처에서 확인") }]);
  });

  it("졸업하지 않았거나 관련 학과가 아니면 응시 제한이 없는 기능사만 추천한다", () => {
    for (const [major, level] of [["건축학", "고등학교 졸업"], ["건축학", "대학교 재학"], ["경영학", "대학교 졸업(예정)"]] as const) {
      for (const r of run(major, "건축 설계", level).recommendations) expect(getCert(r.cert_id)!.eligibility).toBe("제한 없음");
    }
  });

  it("4학년은 5년제일 수 있어 함께 알린다", () => {
    expect(run("건축학", "건축 설계", "대학교 재학", { education_detail: "마지막 학년" }).recommendations[0].reason).toContain("5년제라면 5학년부터");
  });
});

describe("건축과 문장 읽기", () => {
  it.each([
    ["건축과 나왔고 AI PM 희망, 대졸", "건축", "AI PM"],
    ["건축학과 졸업했고 AI PM 되고 싶어요", "건축", "AI PM"],
    ["건축공학 전공 건축 설계 희망 대졸", "건축공학", "건축 설계"],
    ["실내건축 전공, 인테리어 디자이너 희망", "실내건축", "인테리어 디자이너"],
    ["건축학 전공 프로젝트 매니저", "건축학", "프로젝트 매니저"],
  ])("%s", (text, major, job) => {
    expect(extractConditions(text)).toMatchObject({ major, target_job: job });
  });
});
