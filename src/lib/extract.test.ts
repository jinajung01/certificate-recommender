import { describe, expect, it } from "vitest";
import { jobFamily } from "@/mocks/recommend-rules";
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
    expect(extractConditions("대학을 졸업한 취준생이에요").education_level).toBe("대학교 졸업(예정)");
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

describe("개발 경력과 비전공", () => {
  it.each([
    ["비전공이고 개발자로 3년 일했는데 AI PM이 되고 싶어요", { major: "비전공", career: "개발 3년", target_job: "AI PM" }],
    ["개발자 출신이고 AI PM 직무 희망", { career: "개발", target_job: "AI PM" }],
    ["개발자 출신 AI PM 희망, 경력 5년", { career: "개발 5년", target_job: "AI PM" }],
    ["개발자에서 PM으로 이직하고 싶어요", { career: "개발", target_job: "PM" }],
    ["백엔드 개발자 5년차예요", { career: "개발 5년" }],
    ["개발자였지만 PM이 되고 싶어요", { career: "개발", target_job: "PM" }],
    ["나는 조형예술학과이고 AI PM이 되고 싶어", { major: "조형예술", target_job: "AI PM" }],
    ["방송쪽 전공, AI PM 희망", { major: "방송", target_job: "AI PM" }],
  ])("%s", (text, expected) => {
    expect(extractConditions(text)).toEqual(expected);
  });

  it("개발자를 희망하는 것과 다른 개발은 개발 경력이 아니다", () => {
    expect(extractConditions("백엔드 개발자 직무 희망").career).toBeUndefined();
    expect(extractConditions("개발자가 되고 싶어요, 경력 3년").career).toBe("3년");
    expect(extractConditions("백엔드 개발자 직무 희망, 개발 경력은 없어요").career).toBe("없음");
    expect(extractConditions("사업개발 경력 3년").career).toBe("3년");
  });

  it("전공 질문에 없다고 답하면 비전공으로 본다", () => {
    expect(extractConditions("전공은 없어요", "major").major).toBe("비전공");
    expect(extractConditions("잘 모르겠어요", "major").major).toBe("비전공");
  });
});

describe("쉼표 없이 이어 쓴 문장", () => {
  it.each([
    ["시각디자인학과 전공 브랜드마케팅 직무 목표", { major: "시각디자인", target_job: "브랜드마케팅" }],
    ["시각디자인 전공 브랜드마케팅 직무 희망", { major: "시각디자인", target_job: "브랜드마케팅" }],
    ["시각디자인학과 브랜드마케팅 목표", { major: "시각디자인", target_job: "브랜드마케팅" }],
    ["저는 시각디자인 전공자인데 마케팅 하고 싶어요", { major: "시각디자인", target_job: "마케팅" }],
    ["경영학 전공 AI PM이 되고 싶어요", { major: "경영학", target_job: "AI PM" }],
    ["경영학 전공으로 마케팅 쪽으로 취업하고 싶어요", { major: "경영학", target_job: "마케팅" }],
    ["시각디자인 전공을 살려서 브랜드마케팅 직무 희망", { major: "시각디자인", target_job: "브랜드마케팅" }],
    ["시각디자인 전공과 다른 마케팅 직무 희망", { major: "시각디자인", target_job: "마케팅" }],
    ["전공은 시각디자인 직무는 브랜드마케팅", { major: "시각디자인", target_job: "브랜드마케팅" }],
    ["제 전공은 시각디자인이고 희망 직무는 브랜드마케팅이에요", { major: "시각디자인", target_job: "브랜드마케팅" }],
    ["시각디자인 전공 희망 직무 브랜드마케팅", { major: "시각디자인", target_job: "브랜드마케팅" }],
    ["브랜드마케팅 직무 목표 시각디자인 전공", { major: "시각디자인", target_job: "브랜드마케팅" }],
    ["마케팅 희망하는 시각디자인 전공자예요", { major: "시각디자인", target_job: "마케팅" }],
    ["컴퓨터공학 전공 개발자 출신 AI PM 희망", { major: "컴퓨터공학", target_job: "AI PM", career: "개발" }],
    ["컴퓨터공학 전공 신입 백엔드 개발자 희망", { major: "컴퓨터공학", target_job: "백엔드 개발자", career: "없음" }],
    ["경영학과 졸업 경력 3년 마케팅 직무 희망", { major: "경영", target_job: "마케팅", career: "3년" }],
    ["시각디자인학과 4학년 재학 중 광고 기획 직무 희망", { major: "시각디자인", target_job: "광고 기획", education_level: "대학교 재학", education_detail: "마지막 학년" }],
    ["방송영상학과 대학교 졸업 예정 영상 콘텐츠 직무 희망", { major: "방송영상", target_job: "영상 콘텐츠", education_level: "대학교 졸업(예정)" }],
  ])("%s", (text, expected) => {
    expect(extractConditions(text)).toEqual(expected);
  });

  it.each(["시각디자인 전공", "시각디자인학과 전공이에요", "시각디자인학과 4학년 재학 중이에요", "시각디자인 전공 희망 직무는"])(
    "직무를 쓰지 않으면 만들어 내지 않는다: %s",
    (text) => {
      const found = extractConditions(text);
      expect(found.major).toBe("시각디자인");
      expect(found.target_job).toBeUndefined();
    },
  );

  it("직무 질문에 직접 쓴 답에서 직무 이름만 남긴다", () => {
    for (const text of ["브랜드마케팅", "브랜드마케팅이요", "브랜드마케팅이에요", "브랜드마케팅 직무 목표", "브랜드마케팅 하고 싶어요", "브랜드마케팅 일을 하고 싶어요", "희망 직무는 브랜드마케팅입니다"]) {
      expect(extractConditions(text, "target_job")).toEqual({ target_job: "브랜드마케팅" });
    }
  });
});

describe("학년과 2·3년제 (eligibility-final-year)", () => {
  it.each([
    ["대학교 4학년 재학", "대학교 재학", "마지막 학년"],
    ["대학교 4학년이에요", "대학교 재학", "마지막 학년"],
    ["대학교 졸업반이에요", "대학교 재학", "마지막 학년"],
    ["대학교 마지막 학기 재학 중", "대학교 재학", "마지막 학년"],
    ["대학교 2학년 재학", "대학교 재학", "저학년"],
    ["5년제 대학교 4학년 재학", "대학교 재학", "저학년"],
    ["대학교 재학", "대학교 재학", undefined],
    ["3년제 전문대 졸업", "전문대 졸업(예정)", "3년제"],
    ["3년제 대학 졸업", "전문대 졸업(예정)", "3년제"],
    ["2년제 전문대 2학년 재학", "전문대 졸업(예정)", "2년제"],
    ["전문대 3학년 재학", "전문대 졸업(예정)", undefined],
    ["전문대 2학년 재학", "대학교 재학", "저학년"],
    ["전문대 졸업", "전문대 졸업(예정)", undefined],
    ["대학교 졸업 예정", "대학교 졸업(예정)", undefined],
    ["고등학교 졸업", "고등학교 졸업", undefined],
  ])("%s", (text, level, detail) => {
    const found = extractConditions(text);
    expect(found.education_level).toBe(level);
    expect(found.education_detail).toBe(detail);
  });

  it("3년제의 3년을 경력으로 읽지 않는다", () => {
    expect(extractConditions("3년제 전문대 졸업 개발 경력 1년").career).toBe("개발 1년");
  });

  it("학력을 새로 답하면 예전 학년은 버린다", () => {
    const prev = extractConditions("대학교 4학년 재학");
    expect(mergeConditions(prev, { education_level: "고등학교 졸업" })).toEqual({ education_level: "고등학교 졸업" });
  });
});

describe("이름만 쓴 전공과 직무 (understand-major-job)", () => {
  it.each([
    ["컴퓨터공학", { major: "컴퓨터공학" }],
    ["컴퓨터공학과", { major: "컴퓨터공학" }],
    ["컴공이요", { major: "컴퓨터공학" }],
    ["수학과", { major: "수학" }],
    ["시각디자인", { major: "시각디자인" }],
    ["조형예술이에요", { major: "조형예술" }],
    ["방송영상", { major: "방송영상" }],
    ["경영", { major: "경영" }],
    ["디자인", { major: "디자인" }],
    ["마케팅", { target_job: "마케팅" }],
    ["AI PM", { target_job: "AI PM" }],
    ["컴퓨터공학 AI PM", { major: "컴퓨터공학", target_job: "AI PM" }],
    ["컴퓨터공학, 데이터 분석가", { major: "컴퓨터공학", target_job: "데이터 분석가" }],
    ["컴퓨터공학 데이터 분석가 희망", { major: "컴퓨터공학", target_job: "데이터 분석가" }],
    ["AI PM 희망 컴퓨터공학", { major: "컴퓨터공학", target_job: "AI PM" }],
    ["시각디자인 전공 브랜드마케팅", { major: "시각디자인", target_job: "브랜드마케팅" }],
    ["경영학 전공, 디자인", { major: "경영학", target_job: "디자인" }],
    ["비전공 AI PM", { major: "비전공", target_job: "AI PM" }],
    ["개발자 출신 AI PM", { career: "개발", target_job: "AI PM" }],
    // 학교 이름은 남기지 않는다 (P-08)
    ["한국대학교 컴퓨터공학 전공 AI PM", { major: "컴퓨터공학", target_job: "AI PM" }],
    ["경영학인데 마케터로 일하고 싶어요", { major: "경영학", target_job: "마케터" }],
    ["서비스 기획 준비 중이에요", { target_job: "서비스 기획" }],
    ["마케팅에 관심 있어요", { target_job: "마케팅" }],
    ["UI·UX 디자이너", { target_job: "UI·UX 디자이너" }],
    ["경영학 전공이고 직무는 아직 모르겠어요", { major: "경영학", target_job: "아직 모르겠어요" }],
  ])("%s", (text, expected) => {
    expect(extractConditions(text)).toEqual(expected);
  });

  it.each(["안녕하세요", "자격증 추천해 주세요", "취업 준비 중이에요", "SQLD 준비 중", "정보처리기사", "시각디자인 기사 알려줘", "유학 준비"])(
    "전공도 직무도 아닌 말은 비워 둔다: %s",
    (text) => {
      expect(extractConditions(text)).toEqual({});
    },
  );

  it("직무 이름에 든 전공 낱말이나 경력을 잘못 읽지 않는다", () => {
    expect(extractConditions("소프트웨어 개발자 희망")).toEqual({ target_job: "소프트웨어 개발자" });
    expect(extractConditions("시각디자인 직무 희망")).toEqual({ target_job: "시각디자인" });
    expect(extractConditions("경영학 전공, 마케팅 경력 3년")).toEqual({ major: "경영학", career: "3년" });
    expect(extractConditions("경영학과 마케팅 인턴").target_job).toBeUndefined();
  });

  it("전공 질문에 답할 때", () => {
    expect(extractConditions("컴퓨터공학 데이터 분석가 희망", "major")).toEqual({ major: "컴퓨터공학", target_job: "데이터 분석가" });
    expect(extractConditions("마케팅", "major")).toEqual({ major: "마케팅" });
    expect(extractConditions("AI PM 희망", "major")).toEqual({ target_job: "AI PM" });
  });

  it("직무 질문에 답할 때", () => {
    expect(extractConditions("시각디자인", "target_job")).toEqual({ target_job: "시각디자인" });
    expect(extractConditions("컴퓨터공학 AI PM", "target_job")).toEqual({ major: "컴퓨터공학", target_job: "AI PM" });
    // 전공을 다시 쓰면 직무로 받지 않는다
    expect(extractConditions("컴퓨터공학과", "target_job")).toEqual({ major: "컴퓨터공학" });
    expect(extractConditions("잘 모르겠어요", "target_job")).toEqual({ target_job: "아직 모르겠어요" });
  });

  it("비슷한 직무 이름을 같은 계열로 본다", () => {
    for (const [job, family] of [["피엠", "planning"], ["풀스택", "dev"], ["머신러닝 엔지니어", "dev"], ["일러스트레이터", "design"], ["크리에이터", "media"], ["홍보 담당자", "research"], ["브랜드 디자이너", "design"], ["광고 기획", "planning"]]) {
      expect(jobFamily(job)).toBe(family);
    }
  });
});
