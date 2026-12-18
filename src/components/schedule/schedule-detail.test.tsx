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
    expect(screen.getByText("기준일 2026.12.10")).toBeInTheDocument();
    expect(within(section("원서접수")).getByText("필기 접수 2027.01.25~2027.01.28")).toBeInTheDocument();
    expect(within(section("원서접수")).getByText("실기 접수 2027.03.22~2027.03.25")).toBeInTheDocument();
    expect(within(section("원서접수")).getByRole("button", { name: /원서접수 사이트 열기/ })).toHaveTextContent("접수 ↗");
    expect(within(section("시험 일정")).getByText("필기 시험 2027.02.15")).toBeInTheDocument();
    expect(within(section("비용")).getByText("필기 응시료 19,400원")).toBeInTheDocument();
    expect(within(section("비용")).getByText("출처: Q-Net 시행일정 (예시 데이터)")).toBeInTheDocument();
    expect(within(section("공부법")).getByRole("button", { name: /필기: 기출 위주로 5과목 고르게/ })).toBeInTheDocument();
    expect(within(section("공부법")).getByRole("button", { name: /실기: 코드 읽기와 서술형 대비/ })).toBeInTheDocument();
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

  it("D4P: 응시료·실기 공부법만 확인 중, 나머지는 값과 출처", () => {
    const { container } = renderD4("bigdata-analysis-engineer");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D4P");
    expect(within(section("비용")).getByText("확인 중")).toBeInTheDocument();
    expect(screen.queryByText(/17,800원/)).toBeNull();
    expect(within(section("시험 일정")).getByText("필기 시험 2027.04.19")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "실기: 확인 중" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /필기: 통계 기초부터/ })).toBeInTheDocument();
  });

  it("출처나 기준일이 비면 승인됐어도 값을 숨긴다", () => {
    renderD4("info-processing-engineer", (s) => ({
      ...s,
      writtenFee: { ...s.writtenFee, source: "" },
      writtenExamDate: { ...s.writtenExamDate, baseDate: "" },
    }));
    expect(screen.queryByText(/19,400원/)).toBeNull();
    expect(screen.queryByText(/2027\.02\.15/)).toBeNull();
    expect(within(section("비용")).getByText("확인 중")).toBeInTheDocument();
  });

  it("scheduleState는 승인된 칸 수로 정한다", () => {
    expect(scheduleState(getSchedule("info-processing-engineer")!)).toBe("D4");
    expect(scheduleState(getSchedule("bigdata-analysis-engineer")!)).toBe("D4P");
    expect(scheduleState(getSchedule("info-management-pe")!)).toBe("D4N");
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
