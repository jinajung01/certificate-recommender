import { describe, expect, it } from "vitest";
import { extractConditions, mergeConditions } from "./extract";

describe("extractConditions (조건 추출 Mock)", () => {
  it("D1 입력 예시에서 전공과 직무를 뽑는다", () => {
    expect(extractConditions("컴퓨터공학 전공, 데이터 분석 직무 희망")).toEqual({
      major: "컴퓨터공학",
      target_job: "데이터 분석",
    });
  });

  it("학력·경력도 함께 뽑는다", () => {
    expect(extractConditions("경영 전공, 사무 행정 직무 희망, 고졸이고 신입이에요")).toMatchObject({
      major: "경영",
      target_job: "사무 행정",
      education_level: "고등학교 졸업",
      career: "없음",
    });
    expect(extractConditions("대학교 재학 중이에요").education_level).toBe("대학교 재학");
    expect(extractConditions("대학교 졸업 예정").education_level).toBe("대학교 졸업(예정)");
  });

  it("전공만 말하면 직무는 비어 있다", () => {
    expect(extractConditions("컴퓨터공학 전공이에요.")).toEqual({ major: "컴퓨터공학" });
  });

  it("추가 질문에 입력칸으로 답하면 문장 전체가 그 항목의 답이다", () => {
    expect(extractConditions("백엔드 개발", "target_job")).toEqual({ target_job: "백엔드 개발" });
    expect(extractConditions("통계학이에요.", "major")).toEqual({ major: "통계학" });
  });

  it("전공·학력·경력·희망 직무 외 항목은 만들지 않는다 (P-08)", () => {
    const result = extractConditions("홍길동이고 한국대학교 컴퓨터공학 전공, 010-1234-5678, 데이터 분석 직무 희망");
    expect(Object.keys(result).every((k) => ["major", "target_job", "education_level", "career"].includes(k))).toBe(true);
  });
});

describe("mergeConditions", () => {
  it("새 값으로 덮어쓰고 빈 값은 무시한다", () => {
    expect(mergeConditions({ major: "경영", target_job: "사무" }, { target_job: "데이터 분석", major: undefined })).toEqual({
      major: "경영",
      target_job: "데이터 분석",
    });
  });
});

describe("직무 이름 끝 글자", () => {
  it("'분석가'·'전문가'의 끝 글자를 조사로 잘라내지 않는다", () => {
    expect(extractConditions("데이터 분석가 직무 희망").target_job).toBe("데이터 분석가");
    expect(extractConditions("보안 전문가", "target_job").target_job).toBe("보안 전문가");
  });
});

describe("추천 이유에 그대로 쓰는 말", () => {
  it.each([
    ["저는 경영학 전공이고 AI PM이 되고 싶어요", { major: "경영학", target_job: "AI PM" }],
    ["데이터 분석가가 되고 싶어요", { target_job: "데이터 분석가" }],
    ["마케팅 쪽으로 취업하고 싶어요", { target_job: "마케팅" }],
  ])("%s", (text, expected) => {
    expect(extractConditions(text)).toEqual(expected);
  });

  it("직무 질문에 문장으로 답해도 직무 이름만 남긴다", () => {
    expect(extractConditions("AI PM이 되고 싶어요", "target_job")).toEqual({ target_job: "AI PM" });
  });
});
