import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getCert } from "@/mocks/certs";
import { getSchedule } from "@/mocks/schedules";
import type { CertId, Schedule } from "@/mocks/types";
import { ScheduleDetail, ScheduleNotFound, scheduleState } from "./schedule-detail";

function renderD4(id: CertId, override?: (s: Schedule) => Schedule) {
  const cert = getCert(id)!;
  const base = getSchedule(id)!;
  return render(<ScheduleDetail cert={cert} schedule={override ? override(base) : base} />);
}
const section = (name: string) => screen.getByRole("region", { name });

afterEach(() => vi.restoreAllMocks());

describe("D4 일정·비용·공부법 (US-04)", () => {
  it("AC: 이름·기준일, 접수 기간, 접수 링크, 시험일, 응시료, 공부법이 출처와 함께 보인다", () => {
    const { container } = renderD4("info-processing-engineer");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D4");
    expect(screen.getByRole("heading", { level: 1, name: "정보처리기사" })).toBeInTheDocument();
    expect(screen.getByText("기준일 2026.12.22")).toBeInTheDocument();
    expect(within(section("원서접수")).getByText("필기 접수 2027.01.18~2027.01.21")).toBeInTheDocument();
    expect(within(section("원서접수")).getByText("실기 접수 2027.03.22~2027.03.25")).toBeInTheDocument();
    expect(within(section("원서접수")).getByRole("button", { name: /원서접수 사이트 열기/ })).toHaveTextContent("접수 ↗");
    expect(within(section("시험 일정")).getByText("필기 시험 2027.02.12~2027.03.02")).toBeInTheDocument();
    expect(within(section("비용")).getByText("필기 응시료 19,400원")).toBeInTheDocument();
    expect(within(section("비용")).getByText("실기 응시료 22,600원")).toBeInTheDocument();
    expect(within(section("비용")).getAllByText("출처: Q-Net 종목 안내")).toHaveLength(2);
    expect(within(section("공부 시작하기")).getByRole("button", { name: /필기: 기출 위주로 과목별로 고르게/ })).toBeInTheDocument();
    expect(within(section("공부 시작하기")).getByRole("button", { name: /실기: 코드 읽기와 서술형 대비/ })).toBeInTheDocument();
    expect(screen.queryByText("확인 중")).toBeNull();
  });

  it("[←]는 같은 자격증 D3로 돌아간다", () => {
    renderD4("info-processing-engineer");
    expect(screen.getByRole("link", { name: "뒤로" })).toHaveAttribute("href", "/certs/info-processing-engineer");
  });

  it("공부법은 한 번에 하나만 펼쳐진다", async () => {
    renderD4("info-processing-engineer");
    const written = screen.getByRole("button", { name: /필기:/ });
    const practical = screen.getByRole("button", { name: /실기:/ });
    fireEvent.click(written);
    await act(async () => {});
    expect(written).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/최근 기출을 과목별로/)).toBeInTheDocument();
    fireEvent.click(practical);
    await act(async () => {});
    expect(practical).toHaveAttribute("aria-expanded", "true");
    expect(written).toHaveAttribute("aria-expanded", "false");
  });

  it("AC: [접수 ↗] → 외부 이동 안내 → 이동하기면 새 창, 닫기면 D4에 남는다", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    renderD4("info-processing-engineer");
    const link = screen.getByRole("button", { name: /원서접수 사이트 열기/ });
    fireEvent.click(link);
    expect(await screen.findByText("외부 사이트로 이동해요")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "닫기" }));
    expect(open).not.toHaveBeenCalled();
    fireEvent.click(link);
    fireEvent.click(await screen.findByRole("button", { name: "이동하기" }));
    expect(open).toHaveBeenCalledWith("https://www.q-net.or.kr/", "_blank", "noopener,noreferrer");
  });
});

describe("출처·승인 상태 (P-05)", () => {
  it("AC D4N: 전부 승인 전이면 값 없이 칸마다 확인 중", () => {
    const { container } = renderD4("info-management-pe");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D4N");
    expect(container.querySelectorAll('[data-field-status="shown"]')).toHaveLength(0);
    expect(screen.queryByText(/67,800원|2027\.02\.08|답안 구조/)).toBeNull();
    expect(screen.queryByRole("button", { name: /원서접수 사이트 열기/ })).toBeNull();
    expect(screen.getAllByText("확인 중").length).toBeGreaterThanOrEqual(5);
  });

  it("D4P: 원문과 대조하지 못한 일정은 확인 중, 승인된 응시료·공부법은 값과 출처", () => {
    const { container } = renderD4("adsp");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D4P");
    expect(within(section("비용")).getByText("필기 응시료 50,000원")).toBeInTheDocument();
    expect(within(section("시험 일정")).getByText("확인 중")).toBeInTheDocument();
    expect(screen.queryByText(/2027\.02\.27/)).toBeNull();
    expect(screen.getByRole("button", { name: /필기: 데이터분석 과목에/ })).toBeInTheDocument();
  });

  it("빅데이터분석기사는 공고와 대조한 일정과 응시료가 모두 보인다", () => {
    const { container } = renderD4("bigdata-analysis-engineer");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D4");
    expect(screen.getByText("필기 시험 2027.04.10")).toBeInTheDocument();
    expect(screen.getByText("실기 시험 2027.06.26")).toBeInTheDocument();
    expect(screen.getByText("필기 응시료 17,800원")).toBeInTheDocument();
    expect(screen.getByText("실기 응시료 40,800원")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "실기: 파이썬이나 R 하나로 직접 짜 보기" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /필기: 통계 기초부터/ })).toBeInTheDocument();
  });

  it("출처나 기준일이 비면 승인됐어도 값을 숨긴다", () => {
    renderD4("info-processing-engineer", (s) => ({
      ...s,
      writtenFee: { ...s.writtenFee, source: "" },
      writtenExamDate: { ...s.writtenExamDate!, baseDate: "" },
    }));
    expect(screen.queryByText(/19,400원/)).toBeNull();
    expect(screen.queryByText(/2027\.02\.12/)).toBeNull();
    expect(within(section("비용")).getByText("확인 중")).toBeInTheDocument();
  });

  it("scheduleState는 승인된 칸 수로 정한다", () => {
    expect(scheduleState(getSchedule("info-processing-engineer")!)).toBe("D4");
    expect(scheduleState(getSchedule("sqld")!)).toBe("D4P");
    expect(scheduleState(getSchedule("info-management-pe")!)).toBe("D4N");
  });
});

describe("시험 형식별 칸 (soft-launch-certs)", () => {
  it("실기가 없는 SQLD는 실기 칸을 만들지 않고, 대조 전 값은 숨긴다", () => {
    const { container } = renderD4("sqld");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D4P");
    expect(screen.queryByText(/실기/)).toBeNull();
    expect(screen.queryByText(/2027\.03\.13/)).toBeNull();
    expect(screen.getByRole("button", { name: "필기: SQL 기본 및 활용부터" })).toBeInTheDocument();
  });

  it.each<CertId>([
    "sqld",
    "adsp",
    "bigdata-analysis-engineer",
    "business-info-visualization",
    "social-survey-analyst-level-2",
    "service-experience-design-engineer",
    "linux-master-level-2",
  ])("승인된 공부법은 합격 보장이 아니라는 안내와 함께 보인다: %s", (id) => {
    renderD4(id);
    const study = within(section("공부 시작하기"));
    expect(study.getByText("시험 과목을 바탕으로 정리했어요. 합격을 보장하지 않아요.")).toBeInTheDocument();
    expect(study.queryByText(/확인 중/)).toBeNull();
  });

  it("보여 줄 공부법이 없으면 정리했다는 안내도 없다", () => {
    renderD4("info-management-pe");
    expect(screen.queryByText(/합격을 보장하지 않아요/)).toBeNull();
  });

  it("상시시험인 컴퓨터활용능력 1급은 날짜 대신 상시 접수를 안내한다", () => {
    const { container } = renderD4("computer-specialist-level-1");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D4");
    expect(within(section("원서접수")).getByText(/상시 접수/)).toBeInTheDocument();
    expect(screen.queryByText(/필기 접수|2027\./)).toBeNull();
    expect(within(section("비용")).getByText("필기 응시료 20,500원")).toBeInTheDocument();
  });

  it("1차·2차 시험인 리눅스마스터 2급은 두 차수의 시험일과 응시료를 보여 준다", () => {
    const { container } = renderD4("linux-master-level-2");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D4");
    expect(within(section("원서접수")).getByText("1차 접수 2026.12.28~2027.01.08")).toBeInTheDocument();
    expect(within(section("시험 일정")).getByText("2차 시험 2027.03.13")).toBeInTheDocument();
    expect(within(section("비용")).getByText("1차 응시료 33,000원")).toBeInTheDocument();
    expect(within(section("비용")).getByText("2차 응시료 55,000원")).toBeInTheDocument();
    expect(screen.queryByText(/필기|실기/)).toBeNull();
  });

  it("값이 아예 없는 칸도 확인 중으로 보인다", () => {
    renderD4("info-processing-engineer", (s) => ({ ...s, writtenApply: undefined, practicalApply: undefined }));
    expect(within(section("원서접수")).getAllByText("확인 중")).toHaveLength(2);
  });

  it("상시검정이지만 시험일이 따로 있는 경영정보시각화능력은 날짜를 아무 때나 고른다고 하지 않는다", () => {
    renderD4("business-info-visualization");
    expect(within(section("원서접수")).getByText(/시험일 4일 전까지/)).toBeInTheDocument();
    expect(within(section("시험 일정")).getByText(/상공회의소가 정한 날짜/)).toBeInTheDocument();
    expect(screen.queryByText(/정해진 시험일이 없어요/)).toBeNull();
    expect(within(section("비용")).getByText("실기 응시료 45,000원")).toBeInTheDocument();
  });

  it("2026-12-28에 더한 자격증은 일정·응시료가 보이고, 검수 전 공부법은 확인 중이다", () => {
    const { container } = renderD4("visual-design-engineer");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D4P");
    expect(screen.getByText("필기 접수 2027.04.12~2027.04.15")).toBeInTheDocument();
    expect(screen.getByText("실기 응시료 29,900원")).toBeInTheDocument();
    expect(within(section("공부 시작하기")).getAllByText(/확인 중/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/기획부터 관리까지/)).toBeNull();
  });
});

describe("스프린트 밖 버튼·오류", () => {
  it("[추천 교재·강의 보기]는 같은 자격증 D5로 가고, [다음 회차 →]는 준비 중으로 비활성 (study-materials)", () => {
    renderD4("info-processing-engineer");
    expect(screen.getByRole("link", { name: "추천 교재·강의 보기" })).toHaveAttribute(
      "href",
      "/certs/info-processing-engineer/materials",
    );
    expect(screen.queryByText(/추천 교재·강의 보기 \(준비 중\)/)).toBeNull();
    expect(screen.getByRole("button", { name: /다음 회차/ })).toBeDisabled();
    expect(screen.queryByRole("link", { name: /다음 회차/ })).toBeNull();
  });

  it("일정이 없는 자격증은 멈추지 않고 D3로 돌아갈 길을 보여 준다", () => {
    expect(getSchedule("info-security-engineer")).toBeUndefined();
    render(<ScheduleNotFound certId="info-security-engineer" certName="정보보안기사" />);
    expect(screen.getByRole("link", { name: "자격증 정보로 돌아가기" })).toHaveAttribute("href", "/certs/info-security-engineer");
    expect(screen.getByRole("link", { name: "뒤로" })).toHaveAttribute("href", "/certs/info-security-engineer");
  });
});
