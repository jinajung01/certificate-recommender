import { describe, expect, it } from "vitest";
import { getCert } from "@/mocks/certs";
import { pickMockResponse } from "./ai";
import { parseAiResponse } from "./catalog";
import { extractConditions } from "./extract";

/**
 * Q-Net 자가진단 비교표의 조건 25개 (2026-12-28). 챗봇에 적는 문장부터 판정까지 한 번에 확인한다.
 * 10번(4학년 재학)과 16번(3년제 졸업 + 경력 1년)은 Q-Net 기준에 맞춰 "제외"에서 "가능"으로 고쳤다 (eligibility-final-year)
 * 2번(경영학 전공, 정보보안기사)은 시행처가 모든 학과 응시 가능이라고 안내해 "가능"으로 고쳤다 (security-eligibility)
 */
const CASES: [number, string, string, "가능" | "제외"][] = [
  [1, "경영학 전공, 백엔드 개발자 희망, 대학교 졸업", "정보처리기사", "가능"],
  [2, "경영학 전공, 정보보안 담당자 희망, 대학교 졸업", "정보보안기사", "가능"],
  [3, "경영학 전공, 데이터 분석가 희망, 대학교 졸업", "빅데이터분석기사", "가능"],
  [4, "조형예술 전공, 서비스 기획자 희망, 대학교 졸업", "서비스·경험디자인기사", "가능"],
  [5, "신문방송 전공, UX 디자이너 희망, 대학교 졸업", "서비스·경험디자인기사", "제외"],
  [6, "방송영상 전공, 서비스 기획자 희망, 대학교 졸업", "서비스·경험디자인기사", "가능"],
  [7, "시각디자인 전공, 그래픽 디자이너 희망, 대학교 졸업", "시각디자인기사", "가능"],
  [8, "패션디자인 전공, 패션 디자이너 희망, 대학교 졸업", "컬러리스트기사", "가능"],
  [9, "컴퓨터공학 전공, 백엔드 개발자 희망, 대학교 2학년 재학", "정보처리기사", "제외"],
  [10, "컴퓨터공학 전공, 백엔드 개발자 희망, 대학교 4학년 재학", "정보처리기사", "가능"],
  [11, "컴퓨터공학 전공, 백엔드 개발자 희망, 대학교 졸업 예정", "정보처리기사", "가능"],
  [12, "경영학 전공, 백엔드 개발자 희망, 대학교 3학년 재학, 개발 경력 4년", "정보처리기사", "가능"],
  [13, "시각디자인 전공, 그래픽 디자이너 희망, 전문대 졸업", "시각디자인산업기사", "가능"],
  [14, "컴퓨터공학 전공, 백엔드 개발자 희망, 전문대 졸업, 경력 없음", "정보처리산업기사", "가능"],
  [15, "컴퓨터공학 전공, 백엔드 개발자 희망, 전문대 졸업, 경력 없음", "정보처리기사", "제외"],
  [16, "컴퓨터공학 전공, 백엔드 개발자 희망, 3년제 전문대 졸업, 개발 경력 1년", "정보처리기사", "가능"],
  [17, "컴퓨터공학 전공, 백엔드 개발자 희망, 전문대 졸업, 개발 경력 2년", "정보처리기사", "가능"],
  [18, "비전공, 백엔드 개발자 희망, 고등학교 졸업, 경력 없음", "정보처리기사", "제외"],
  [19, "비전공, 백엔드 개발자 희망, 고등학교 졸업, 개발 경력 3년", "정보처리기사", "제외"],
  [20, "비전공, 백엔드 개발자 희망, 고등학교 졸업, 개발 경력 4년", "정보처리기사", "가능"],
  [21, "조형예술 전공, 그래픽 디자이너 희망, 대학교 졸업", "시각디자인기사", "가능"],
  [22, "방송영상 전공, 그래픽 디자이너 희망, 대학교 졸업", "시각디자인기사", "가능"],
  [23, "조형예술 전공, 패션 디자이너 희망, 대학교 졸업", "컬러리스트기사", "가능"],
  [24, "조형예술 전공, 그래픽 디자이너 희망, 전문대 졸업", "시각디자인산업기사", "가능"],
  [25, "경영학 전공, 백엔드 개발자 희망, 전문대 졸업, 경력 없음", "정보처리산업기사", "가능"],
];

function run(text: string) {
  const parsed = parseAiResponse(pickMockResponse({ user_message: text, ...extractConditions(text) }));
  if (!parsed.ok) throw new Error("malformed");
  const find = (list: { cert_id: string; reason: string }[], name: string) => list.find((r) => getCert(r.cert_id)!.name === name);
  return {
    verdict: (name: string) => (find(parsed.response.recommendations, name) ? "가능" : find(parsed.response.excluded, name) ? "제외" : "없음"),
    reason: (name: string) => (find(parsed.response.recommendations, name) ?? find(parsed.response.excluded, name))?.reason,
    ids: parsed.response.recommendations.map((r) => r.cert_id),
  };
}

describe("Q-Net 비교표 조건의 판정", () => {
  it.each(CASES)("%i번 %s → %s %s", (_, text, name, verdict) => {
    expect(run(text).verdict(name)).toBe(verdict);
  });
});

describe("학년과 2·3년제에 따른 안내", () => {
  const ENGINEER = "정보처리기사";
  it("마지막 학년은 졸업예정자로 응시할 수 있다고 알린다", () => {
    expect(run("컴퓨터공학 전공, 백엔드 개발자 희망, 대학교 4학년 재학").reason(ENGINEER)).toContain("마지막 학년이면 졸업예정자로 응시할 수 있어요");
  });
  it("학년을 적지 않은 재학생에게 마지막 학년이면 볼 수 있다고 알린다", () => {
    const result = run("컴퓨터공학 전공, 백엔드 개발자 희망, 대학교 재학");
    expect(result.verdict(ENGINEER)).toBe("제외");
    expect(result.reason(ENGINEER)).toContain("마지막 학년이면 지금도 응시할 수 있어요");
  });
  it("몇 년제인지 모르는 전문대 졸업자에게 3년제 기준을 함께 알린다", () => {
    expect(run("컴퓨터공학 전공, 백엔드 개발자 희망, 전문대 졸업, 개발 경력 1년").reason(ENGINEER)).toContain("3년제를 졸업했다면 졸업 후 경력 1년부터");
    expect(run("컴퓨터공학 전공, 백엔드 개발자 희망, 2년제 전문대 졸업, 개발 경력 1년").reason(ENGINEER)).not.toContain("3년제");
  });
  it("마지막 학년이어도 학사 취득 후 경력이 필요한 ADP는 추천하지 않는다", () => {
    expect(run("통계학 전공, 데이터 분석가 희망, 대학교 4학년 재학, 개발 경력 3년").ids).not.toContain("adp");
  });
});
