import { describe, expect, it } from "vitest";
import { getCert } from "@/mocks/certs";
import { getPostings } from "@/mocks/postings";
import { MORE_POOL, moreByRules, recommendByRules } from "@/mocks/recommend-rules";
import { EDUCATION_LEVELS, type EducationLevel, type RecommendationInput } from "@/mocks/types";
import { extractConditions } from "./extract";
import { needsCheck } from "./needs-check";
import { postingsForJob } from "./postings";

const input = (major: string, target_job: string, education_level: EducationLevel, extra: Partial<RecommendationInput> = {}): RecommendationInput => ({ user_message: "", major, target_job, education_level, ...extra });
const GRAD = "대학교 졸업(예정)";
const names = (rows: { cert_id: string }[]) => rows.map((r) => getCert(r.cert_id)!.name);
function all(i: RecommendationInput) {
  const first = recommendByRules(i);
  return { ...first, more: moreByRules(i, [...first.recommendations, ...first.excluded].map((r) => r.cert_id)) };
}

/** 직무 계열마다 하나씩 */
const JOBS = ["AI PM", "사무 행정", "백엔드 개발자", "IT 관련", "보안 담당자", "데이터 분석가", "마케팅", "UX 디자이너", "그래픽 디자이너", "영상 편집", "네트워크 엔지니어", "건축 설계", "QA", "품질 관리", "프롬프트 엔지니어", "서비스 운영", "영업", "인사", "아직 모르겠어요", "간호사"];
const MAJORS = ["비전공", "경영학", "산업공학", "전자공학", "화학공학", "컴퓨터공학", "심리학", "시각디자인", "방송연예과 연기", "건축학"];

describe("다른 추천 더 보기", () => {
  it("겹치거나 제외한 자격증이 없고, 이유가 모두 채워져 있고, 응시할 수 없는 것은 나오지 않는다", () => {
    for (const job of JOBS) for (const major of MAJORS) for (const level of EDUCATION_LEVELS) {
      const { recommendations, excluded, more } = all(input(major, job, level));
      const ids = [...recommendations, ...excluded, ...more].map((r) => r.cert_id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const r of [...recommendations, ...more]) {
        expect(r.reason).not.toMatch(/undefined|직무에 {1,}(비전공|고등학교)|직무 직무/);
        if (family(job)) expect(r.reason).toMatch(new RegExp(`^${job} 직무에 필요한 `));
        const open = getCert(r.cert_id)!.eligibility === "제한 없음";
        if (level === "고등학교 졸업" && r.cert_id !== "aice-associate") expect(open).toBe(true);
      }
    }
    function family(job: string) {
      return !["아직 모르겠어요", "간호사"].includes(job);
    }
  });

  it("비전공 고졸이어도 직무가 있으면 다른 추천이 이어진다", () => {
    for (const job of ["AI PM", "데이터 분석가", "IT 관련", "마케팅", "서비스 운영", "인사", "UX 디자이너"]) {
      expect(all(input("비전공", job, "고등학교 졸업")).more.length).toBeGreaterThan(0);
    }
  });

  it("후보 목록에는 겹치는 자격증이 없다", () => {
    for (const pool of Object.values(MORE_POOL)) expect(new Set(pool).size).toBe(pool.length);
  });
});

describe("이과 자격증", () => {
  it("산업공학은 품질경영기사의 관련 학과로 안내하고 먼저 추천한다", () => {
    const { recommendations } = recommendByRules(input("산업공학과", "AI PM", GRAD));
    const quality = recommendations.find((r) => r.cert_id === "quality-management-engineer")!;
    expect(quality.reason).toContain("산업공학 전공은 관련 학과 목록에 있어");
  });

  it("확인하지 못한 전공은 응시할 수 있다고 말하지 않고 시행처 확인을 안내한다", () => {
    const rows = [
      ...all(input("전자공학", "임베디드 개발자", GRAD)).recommendations,
      ...all(input("심리학", "UX 디자이너", GRAD)).more,
      ...all(input("시각디자인", "UX 디자이너", GRAD)).more,
      ...all(input("화학공학", "데이터 분석가", GRAD)).more,
    ].filter((r) => ["quality-management-engineer", "human-factors-engineer", "embedded-engineer"].includes(r.cert_id));
    expect(rows).toHaveLength(4);
    for (const r of rows) {
      expect(needsCheck(r)).toBe(true);
      expect(r.reason).toContain("관련 학과인지는 시행처에서 확인");
    }
  });

  it("재학·고졸·문과에는 이과 기사를 보여 주지 않는다", () => {
    for (const i of [input("산업공학", "AI PM", "고등학교 졸업"), input("산업공학", "AI PM", "대학교 재학"), input("경영학", "AI PM", GRAD)]) {
      const { recommendations, more } = all(i);
      expect(names([...recommendations, ...more])).not.toEqual(expect.arrayContaining(["품질경영기사"]));
    }
  });

  it("직업상담사 2급은 취업 상담과 인사 직무에 추천하고 고객 상담에는 추천하지 않는다", () => {
    expect(names(recommendByRules(input("심리학", "취업 상담", GRAD)).recommendations)[0]).toBe("직업상담사 2급");
    expect(names(recommendByRules(input("심리학", "인사", GRAD)).recommendations)).toContain("직업상담사 2급");
    expect(names(recommendByRules(input("심리학", "고객 상담", GRAD)).recommendations)).not.toContain("직업상담사 2급");
  });
});

describe("사용자 테스트에서 나온 문장", () => {
  it.each(["건축학 전공, IT 관련 직무 희망, 대학교 졸업", "건축학 전공 IT 관련 직무 희망 대졸", "건축학과 나왔고 IT 관련 일 하고 싶어요, 대졸", "건축학, IT 직무, 대학교 졸업", "건축학 전공, IT 쪽 희망, 대졸"])("%s", (text) => {
    const c = extractConditions(text);
    expect(c.major).toMatch(/^건축/);
    const { recommendations } = recommendByRules({ user_message: "", ...c });
    expect(names(recommendations)).toEqual(["정보처리기사", "SQLD", "리눅스마스터 2급"]);
  });

  it("IT가 들어가도 기획·영업·회계는 제 직무로 읽는다", () => {
    const first = (job: string) => names(recommendByRules(input("비전공", job, "고등학교 졸업")).recommendations);
    expect(first("IT 기획")).toEqual(first("서비스 기획"));
    expect(first("IT 영업")).toEqual(first("영업"));
    expect(first("전산 회계")).toEqual(["컴퓨터활용능력 1급"]);
  });

  it("고졸에게는 전공을 마친 사람에게 하는 말을 쓰지 않는다", () => {
    for (const major of MAJORS) for (const job of JOBS) {
      const { recommendations, more } = all(input(major, job, "고등학교 졸업"));
      for (const r of [...recommendations, ...more]) expect(r.reason).not.toMatch(/전공과 이어|전공이어도|비전공이어도/);
    }
    const gtq = recommendByRules(input("방송연예과 연기", "AI PM", "고등학교 졸업")).recommendations.find((r) => r.cert_id === "gtq")!;
    expect(gtq.reason).toContain("고등학교 졸업으로도 볼 수 있어요. 방송연예과 연기를 배운 경험과도 이어져요.");
  });
});

describe("희망 직무와 이어지는 공고", () => {
  const survey = getPostings("social-survey-analyst-level-2");
  it("AI PM에게 게임물 모니터링 공고를 보여 주지 않고, 조사 직무에는 보여 준다", () => {
    expect(survey).toHaveLength(1);
    expect(postingsForJob(survey, "AI PM")).toEqual([]);
    expect(postingsForJob(survey, "시장 조사")).toEqual(survey);
  });
  it("추천을 받지 않았거나 직무를 모르면 모두 보여 준다", () => {
    for (const job of [undefined, "아직 모르겠어요", "간호사"]) expect(postingsForJob(survey, job)).toEqual(survey);
  });
});
