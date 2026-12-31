import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCert } from "@/mocks/certs";
import { EDUCATION_LEVELS } from "@/mocks/types";
import { isPlanningJob } from "@/mocks/recommend-rules";
import { malformedResponse, needEducation, needMajor, needTargetJob, outOfScope, recommendedThree } from "@/mocks/aiResponses";
import { parseAiResponse } from "./catalog";
import { RequestAbortedError, pickMockResponse, requestRecommendation } from "./ai";

describe("requestRecommendation (AI 호출 함수: 정상·지연·형식 오류)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const input = {
    user_message: "컴퓨터공학 전공, 데이터 분석 직무 희망",
    major: "컴퓨터공학",
    target_job: "데이터 분석가",
    education_level: "대학교 졸업(예정)" as const,
  };

  it("정상: 정해진 시간 뒤 형식에 맞는 응답을 준다", async () => {
    const promise = requestRecommendation(input, { latencyMs: 1000 });
    await vi.advanceTimersByTimeAsync(1000);
    const raw = await promise;
    expect(raw).toEqual(recommendedThree);
    expect(parseAiResponse(raw).ok).toBe(true);
  });

  it("지연: hang이면 5초가 지나도 응답하지 않는다 (D1-2 재현용, P-12)", async () => {
    const settled = vi.fn();
    requestRecommendation(input, { behavior: "hang" }).then(settled, settled);
    await vi.advanceTimersByTimeAsync(5100);
    expect(settled).not.toHaveBeenCalled();
  });

  it("지연 중 취소하면 RequestAbortedError로 끝난다", async () => {
    const controller = new AbortController();
    const promise = requestRecommendation(input, { behavior: "hang", signal: controller.signal });
    controller.abort();
    await expect(promise).rejects.toBeInstanceOf(RequestAbortedError);
  });

  it("형식 오류: 읽을 수 없는 응답을 주고, 읽으면 실패가 된다", async () => {
    const promise = requestRecommendation(input, { behavior: "malformed", latencyMs: 10 });
    await vi.advanceTimersByTimeAsync(10);
    const raw = await promise;
    expect(raw).toBe(malformedResponse);
    expect(parseAiResponse(raw).ok).toBe(false);
  });
});

describe("pickMockResponse", () => {
  it("같은 전공·직무라도 학력에 따라 응시할 수 있는 자격증만 고른다", () => {
    const base = { user_message: "", major: "정보보호학", target_job: "정보보호 담당자" };
    const count = (education_level: (typeof EDUCATION_LEVELS)[number]) => {
      const parsed = parseAiResponse(pickMockResponse({ ...base, education_level }));
      return parsed.ok ? parsed.response.recommendations.length : -1;
    };
    expect(count("대학교 졸업(예정)")).toBe(3);
    expect(count("대학교 재학")).toBe(0);
  });

  it("전공이 없으면 전공 질문을 먼저 한다", () => {
    expect(pickMockResponse({ user_message: "데이터 분석 직무 희망", target_job: "데이터 분석" })).toBe(needMajor);
  });

  it("직무가 없으면 직무 질문, 학력이 없으면 학력 질문", () => {
    expect(pickMockResponse({ user_message: "컴퓨터공학 전공이에요", major: "컴퓨터공학" })).toBe(needTargetJob);
    expect(pickMockResponse({ user_message: "", major: "컴퓨터공학", target_job: "데이터 분석가" })).toBe(needEducation);
  });

  it("범위 밖 질문은 out_of_scope (P-02)", () => {
    expect(pickMockResponse({ user_message: "토익 점수 올리는 법 알려 줘" })).toBe(outOfScope);
  });
});

describe("PM·기획 직무 Mock 추천 (소프트 런칭 AI PM 수강생)", () => {
  const recommend = (major: string, education_level: (typeof EDUCATION_LEVELS)[number], target_job = "AI PM", career = "없음") => {
    const parsed = parseAiResponse(pickMockResponse({ user_message: "", major, target_job, education_level, career }));
    if (!parsed.ok) throw new Error("malformed");
    expect(parsed.removedCertIds).toEqual([]);
    return parsed.response;
  };
  const ids = (r: { recommendations: { cert_id: string }[] }) => r.recommendations.map((x) => x.cert_id);

  it("전공에 따라 추천이 달라진다", () => {
    expect(ids(recommend("경영", "대학교 졸업(예정)"))).toEqual(["sqld", "adsp", "business-info-visualization"]);
    expect(ids(recommend("컴퓨터공학", "대학교 졸업(예정)"))).toEqual(["info-processing-engineer", "sqld", "aice-associate"]);
    expect(ids(recommend("컴퓨터공학", "대학교 졸업(예정)", "서비스 기획자"))).toEqual(["info-processing-engineer", "sqld", "bigdata-analysis-engineer"]);
    expect(ids(recommend("통계학", "대학교 졸업(예정)", "데이터 PM"))).toEqual(["bigdata-analysis-engineer", "sqld", "social-survey-analyst-level-2"]);
    expect(ids(recommend("심리학", "대학교 졸업(예정)", "서비스 기획자"))).toEqual(["social-survey-analyst-level-2", "adsp", "business-info-visualization"]);
  });

  it("대학 졸업(예정)이 아니면 응시 제한이 없는 자격증만 추천한다 (심각 오류 0건, AI 명세 ④)", () => {
    for (const level of EDUCATION_LEVELS.filter((l) => l !== "대학교 졸업(예정)")) {
      for (const major of ["컴퓨터공학", "통계학", "심리학", "경영"]) {
        for (const id of ids(recommend(major, level))) expect(getCert(id)!.eligibility).toMatch(id === "aice-associate" ? /^확인 중/ : /^제한 없음$/);
      }
    }
  });

  it("경력이 있거나 학력이 기타면 기사를 제외로 단정하지 않는다", () => {
    expect(recommend("경영", "고등학교 졸업").excluded).toHaveLength(2);
    expect(recommend("경영", "고등학교 졸업", "AI PM", "5년").excluded).toEqual([]);
    expect(recommend("경영", "기타").excluded).toEqual([]);
  });

  it("PM·기획이 아닌 직무는 PM으로 보지 않는다", () => {
    expect(isPlanningJob("데이터 분석가")).toBe(false);
    expect(isPlanningJob("npm 개발")).toBe(false);
  });
});

describe("추천 이유는 입력한 전공·직무를 따른다 (2026-12-23 동료 피드백)", () => {
  const majors = ["경영학", "컴퓨터공학", "통계학", "심리학", "간호학", "정보보호학", "조형예술", "방송"];
  const jobs = ["데이터 분석가", "백엔드 개발자", "AI PM", "사무 행정", "정보보호 담당자", "마케팅", "디자이너", "영업"];
  const run = (major: string, target_job: string, education_level: (typeof EDUCATION_LEVELS)[number], career = "없음") => {
    const parsed = parseAiResponse(pickMockResponse({ user_message: "", major, target_job, education_level, career }));
    if (!parsed.ok) throw new Error("malformed");
    return parsed.response;
  };

  it("모든 조합에서 입력한 전공·직무가 이유에 있고, 입력하지 않은 전공은 나오지 않는다", () => {
    for (const major of majors) {
      for (const job of jobs) {
        for (const level of EDUCATION_LEVELS) {
          const { recommendations, excluded } = run(major, job, level);
          for (const { reason } of recommendations) {
            // 고졸에게는 전공을 마친 것처럼 말하지 않는다 (more-recommendations)
            if (level === "고등학교 졸업") expect(reason).not.toContain(`${major} 전공`);
            else expect(reason).toContain(`${major} 전공`);
            expect(reason).toContain(`${job} 직무`);
          }
          for (const { reason } of [...recommendations, ...excluded]) {
            for (const other of majors.filter((m) => m !== major)) expect(reason).not.toContain(other);
          }
        }
      }
    }
  });

  it("경영학 + 데이터 분석가: 컴퓨터공학 이야기 없이 경영학 기준으로 설명한다", () => {
    const { recommendations } = run("경영학", "데이터 분석가", "대학교 졸업(예정)");
    expect(recommendations.map((r) => r.cert_id)).toEqual(["bigdata-analysis-engineer", "sqld", "adsp"]);
    expect(recommendations[0].reason).toBe(
      "데이터 분석가 직무에 필요한 데이터 분석 과정 전체를 다뤄요. 경영학 전공이어도 대학 졸업(예정)으로 응시할 수 있어요.",
    );
  });

  it("관련 없는 전공에는 전공과 이어진다고 말하지 않는다", () => {
    expect(run("간호학", "백엔드 개발자", "대학교 졸업(예정)").recommendations[0].reason).toContain("간호학 전공이어도");
    expect(run("컴퓨터공학", "백엔드 개발자", "대학교 졸업(예정)").recommendations[0].reason).toContain("컴퓨터공학 전공과 이어지고");
  });

  it("대학 졸업(예정)이 아니면 모든 직무에서 응시 제한 없는 자격증만 추천한다", () => {
    for (const level of EDUCATION_LEVELS.filter((l) => l !== "대학교 졸업(예정)")) {
      for (const major of majors) for (const job of jobs) {
        for (const r of run(major, job, level).recommendations) {
          // 정보처리산업기사는 전문대 졸업(예정)이면 모든 학과가 응시할 수 있다
          if (r.cert_id === "info-processing-industrial-engineer") {
            expect(level).toBe("전문대 졸업(예정)");
            continue;
          }
          expect(getCert(r.cert_id)!.eligibility).toMatch(r.cert_id === "aice-associate" ? /^확인 중/ : /^제한 없음$/);
        }
      }
    }
  });

  it("정보보안기사는 전공과 관계없이 대학 졸업(예정)자에게 추천하고, 학력 조건은 그대로 본다", () => {
    for (const major of ["정보보호학", "경영학", "비전공"]) {
      const result = run(major, "정보보호 담당자", "대학교 졸업(예정)");
      expect(result.recommendations.map((r) => r.cert_id)).toContain("info-security-engineer");
      expect(result.excluded.map((r) => r.cert_id)).not.toContain("info-security-engineer");
    }
    for (const level of ["대학교 재학", "전문대 졸업(예정)", "고등학교 졸업"] as const) {
      const result = run("경영학", "정보보호 담당자", level);
      expect(result.recommendations.map((r) => r.cert_id)).not.toContain("info-security-engineer");
      expect(result.excluded.map((r) => r.cert_id)).toContain("info-security-engineer");
    }
  });

  it("목록에 맞는 자격증이 없는 직무는 솔직하게 알린다", () => {
    expect(run("경영학", "번역가", "대학교 졸업(예정)").recommendations[0].reason).toContain(
      "번역가 직무와 바로 이어지는 자격증은 아직 목록에 없어요",
    );
  });

  it("[아직 모르겠어요]는 직무 이름으로 쓰지 않고 전공만 말한다", () => {
    for (const r of run("경영학", "아직 모르겠어요", "대학교 졸업(예정)").recommendations) {
      expect(r.reason).not.toContain("모르겠어요 직무");
      expect(r.reason).toContain("경영학 전공");
    }
  });

  it("경력이 있어 단정할 수 없으면 빈 결과 대신 확인이 필요하다고 알린다", () => {
    const { recommendations, excluded } = run("정보보호학", "정보보호 담당자", "고등학교 졸업", "5년");
    expect(recommendations).toEqual([]);
    expect(excluded[0].reason).toContain("시행처에서 응시 자격을 확인");
  });
});

describe("AI PM 수강생의 전공·경력 (2026-12-27)", () => {
  const UX = "service-experience-design-engineer";
  const run = (major: string, education_level: (typeof EDUCATION_LEVELS)[number], career = "없음", target_job = "AI PM") => {
    const parsed = parseAiResponse(pickMockResponse({ user_message: "", major, target_job, education_level, career }));
    if (!parsed.ok) throw new Error("malformed");
    const { recommendations, excluded } = parsed.response;
    return {
      ids: recommendations.map((r) => r.cert_id),
      excludedIds: excluded.map((r) => r.cert_id),
      reason: (id: string) => [...recommendations, ...excluded].find((r) => r.cert_id === id)!.reason,
    };
  };

  it.each(["디자인", "시각디자인학과", "조형예술", "조형예술학과", "방송영상학과"])(
    "%s: 관련 학과 목록에 있어 서비스·경험디자인기사를 추천하고 학과명 확인을 안내한다",
    (major) => {
      const result = run(major, "대학교 졸업(예정)");
      expect(result.ids[0]).toBe(UX);
      expect(result.reason(UX)).toContain("시행처에서 한 번 확인");
    },
  );

  it.each(["방송", "신문방송학과", "방송연예"])("%s: 관련 학과인지 모르면 추천하지 않고 확인하라고 한다", (major) => {
    const result = run(major, "대학교 졸업(예정)");
    expect(result.ids).not.toContain(UX);
    expect(result.excludedIds).toContain(UX);
    expect(result.reason(UX)).toContain("관련 학과인지는 시행처에서 확인");
  });

  it("디자인 전공이어도 재학 중이면 기사를 추천하지 않는다", () => {
    const result = run("디자인", "대학교 재학");
    expect(result.ids).not.toContain(UX);
    expect(result.excludedIds).toEqual([UX]);
  });

  it("개발 경력은 추천과 이유에 반영된다", () => {
    const result = run("비전공", "대학교 졸업(예정)", "개발 3년");
    expect(result.ids).toEqual(["info-processing-engineer", "aice-associate", "business-info-visualization"]);
    expect(result.reason("info-processing-engineer")).toBe(
      "AI PM 직무에 개발 경력 3년을 자격으로 함께 보여 줄 수 있어요. 비전공이어도 대학 졸업(예정)으로 응시할 수 있어요.",
    );
    expect(result.reason("aice-associate")).toContain("개발 경력 3년에 더할");
  });

  it("대졸이 아니어도 개발 경력이 충분하면 정보처리기사를 추천하고 경력 인정 확인을 안내한다", () => {
    const enough = run("비전공", "고등학교 졸업", "개발 4년");
    expect(enough.ids[0]).toBe("info-processing-engineer");
    expect(enough.reason("info-processing-engineer")).toContain("경력 인정 여부는 시행처에서 확인");
    expect(run("비전공", "전문대 졸업(예정)", "개발 2년").ids[0]).toBe("info-processing-engineer");
  });

  it("개발 경력이 짧거나 기간을 모르면 응시할 수 있다고 하지 않는다", () => {
    for (const career of ["개발 3년", "개발"]) {
      const result = run("비전공", "고등학교 졸업", career);
      expect(result.ids).toEqual(["sqld", "aice-associate", "business-info-visualization"]);
      expect(result.excludedIds).toEqual(["info-processing-engineer"]);
    }
  });
});

describe("국가공인 민간자격 추천 (2026-12-27)", () => {
  const run = (major: string, target_job: string, education_level: (typeof EDUCATION_LEVELS)[number], career = "없음") => {
    const parsed = parseAiResponse(pickMockResponse({ user_message: "", major, target_job, education_level, career }));
    if (!parsed.ok) throw new Error("malformed");
    expect(parsed.removedCertIds).toEqual([]);
    const { recommendations, excluded } = parsed.response;
    return {
      ids: recommendations.map((r) => r.cert_id),
      excludedIds: excluded.map((r) => r.cert_id),
      reason: (id: string) => [...recommendations, ...excluded].find((r) => r.cert_id === id)!.reason,
    };
  };
  const GRAD = "대학교 졸업(예정)" as const;

  it("디자인·영상 직무에는 GTQ와 GTQi를 추천한다", () => {
    expect(run("디자인", "디자이너", GRAD).ids).toEqual(["gtq", "gtqi", "service-experience-design-engineer"]);
    expect(run("방송", "영상 편집자", "대학교 재학").ids).toEqual(["multimedia-content-expert", "gtq", "gtqi"]);
    expect(run("방송", "AI PM", GRAD).ids).toEqual(["social-survey-analyst-level-2", "adsp", "gtq"]);
  });

  it("서버·네트워크 직무에는 리눅스마스터와 네트워크관리사를 추천한다", () => {
    expect(run("비전공", "클라우드 엔지니어", "고등학교 졸업").ids).toEqual(["linux-master-level-2", "network-administrator-level-2"]);
    expect(run("비전공", "네트워크 엔지니어", GRAD).ids[0]).toBe("network-administrator-level-2");
  });

  it("SQLP는 개발 경력 3년부터, 학위나 경력 조건과 함께 추천한다", () => {
    const grad = run("비전공", "백엔드 개발자", GRAD, "개발 3년");
    expect(grad.ids).toEqual(["info-processing-engineer", "sqlp", "linux-master-level-2"]);
    expect(grad.reason("sqlp")).toContain("시험일 전까지 학사 학위를 받아야");
    expect(run("비전공", "백엔드 개발자", GRAD, "개발 2년").ids).not.toContain("sqlp");
    expect(run("비전공", "백엔드 개발자", "고등학교 졸업", "개발 3년").ids).not.toContain("sqlp");
    expect(run("비전공", "백엔드 개발자", "고등학교 졸업", "개발 4년").reason("sqlp")).toContain("실무 경력 4년 이상");
  });

  it("ADP는 대졸이고 경력 3년 이상일 때만 추천하고, 아니면 제외 이유를 알린다", () => {
    expect(run("비전공", "데이터 분석가", GRAD, "개발 3년").ids).toContain("adp");
    expect(run("비전공", "데이터 분석가", "고등학교 졸업", "개발 5년").ids).not.toContain("adp");
    const junior = run("경영학", "데이터 분석가", GRAD);
    expect(junior.ids).not.toContain("adp");
    expect(junior.reason("adp")).toContain("ADsP를 먼저 취득");
  });

  it("AICE Associate는 응시 자격 확인 전이라 제한이 없다고 말하지 않는다", () => {
    for (const reason of [run("컴퓨터공학", "AI PM", GRAD).reason("aice-associate"), run("비전공", "AI PM", GRAD, "개발 3년").reason("aice-associate")]) {
      expect(reason).toContain("응시 자격은 시행처에서 확인");
      expect(reason).not.toContain("제한이 없어요");
    }
  });

  it("직무 이름과 바로 이어지는 자격증을 맨 앞에 추천한다 (2026-12-28)", () => {
    expect(run("방송", "게임 기획자", "대학교 재학").ids[0]).toBe("game-planning-expert");
    expect(run("경영학", "이커머스 MD", GRAD).ids).toEqual(["ecommerce-manager-level-2"]);
    expect(run("디자인", "웹 디자이너", "고등학교 졸업").ids[0]).toBe("web-design-craftsman");
    expect(run("방송", "방송 작가", GRAD).ids[0]).toBe("kbs-korean");
    const edu = run("교육학", "교육 기획자", GRAD);
    expect(edu.ids).toEqual(["elearning-manager", "sqld", "adsp"]);
    expect(edu.reason("elearning-manager")).toBe(
      "교육 기획자 직무에 필요한 온라인 교육 기획과 운영 과정을 다뤄요. 교육학 전공이어도 응시 제한이 없어요.",
    );
  });

  it("시각디자인·컬러리스트는 관련 학과이고 학력이 맞을 때만 추천한다 (2026-12-28)", () => {
    const grad = run("시각디자인", "그래픽 디자이너", GRAD);
    expect(grad.ids[0]).toBe("visual-design-engineer");
    expect(grad.reason("visual-design-engineer")).toContain("시행처에서 한 번 확인");
    // 관련 학과라면 추천 3개에 들지 않은 서비스·경험디자인기사를 응시할 수 없다고 하지 않는다
    expect(grad.excludedIds).not.toContain("service-experience-design-engineer");
    const junior = run("시각디자인", "그래픽 디자이너", "전문대 졸업(예정)");
    expect(junior.ids[0]).toBe("visual-design-industrial-engineer");
    expect(junior.reason("visual-design-industrial-engineer")).toContain("전문대 졸업(예정)으로 응시");
    expect(run("패션디자인", "패션 디자이너", GRAD).ids[0]).toBe("colorist-engineer");
    for (const r of [run("방송", "그래픽 디자이너", GRAD), run("시각디자인", "그래픽 디자이너", "대학교 재학"), run("경영학", "패션 디자이너", GRAD)]) {
      for (const id of ["visual-design-engineer", "visual-design-industrial-engineer", "colorist-engineer"]) expect(r.ids).not.toContain(id);
    }
  });

  it("개발 직무는 학력에 맞춰 기사, 산업기사, 기능사를 고른다 (2026-12-28)", () => {
    expect(run("경영학", "백엔드 개발자", GRAD).ids[0]).toBe("info-processing-engineer");
    expect(run("경영학", "백엔드 개발자", "전문대 졸업(예정)").ids[0]).toBe("info-processing-industrial-engineer");
    expect(run("경영학", "백엔드 개발자", "고등학교 졸업").ids[0]).toBe("programming-craftsman");
  });

  it("랜딩 예시와 같은 조건의 결과는 그대로다", () => {
    const result = run("경영학", "AI PM", GRAD);
    expect(result.ids).toEqual(["sqld", "adsp", "business-info-visualization"]);
    expect(result.excludedIds).toEqual(["info-management-pe"]);
  });
});
