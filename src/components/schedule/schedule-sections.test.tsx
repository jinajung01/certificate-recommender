import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getCert } from "@/mocks/certs";
import { getSchedule } from "@/mocks/schedules";
import type { CertId, Schedule } from "@/mocks/types";
import { ScheduleSection, StudySection } from "./schedule-sections";

function renderSections(id: CertId, override: (s: Schedule) => Schedule = (s) => s) {
  const base = getSchedule(id);
  const schedule = base && override(base);
  return render(
    <>
      <ScheduleSection cert={getCert(id)!} schedule={schedule} />
      <StudySection schedule={schedule} />
    </>,
  );
}
const region = (name: string) => screen.getByRole("region", { name });
const stage = (name: string) => within(region("시험 일정과 비용")).getByRole("region", { name });

afterEach(() => vi.restoreAllMocks());

describe("시험 일정과 비용 (US-04)", () => {
  it("필기·실기마다 접수 기간, 시험일, 응시료가 출처·기준일과 함께 보인다", () => {
    renderSections("info-processing-engineer");
    expect(stage("필기")).toHaveTextContent("접수2027.01.18~2027.01.21시험2027.02.12~2027.03.02응시료19,400원");
    expect(stage("실기")).toHaveTextContent("접수2027.03.22~2027.03.25시험2027.04.17~2027.05.04응시료22,600원");
    expect(region("시험 일정과 비용")).toHaveTextContent("한국산업인력공단 공고 제2026-195호 (기준일 2026.12.22)");
    expect(region("시험 일정과 비용")).toHaveTextContent("Q-Net 종목 안내 (기준일 2026.12.28)");
    expect(screen.queryByText("확인 중")).toBeNull();
  });

  it("[원서접수 사이트 ↗] → 외부 이동 안내 → 이동하기면 새 창, 닫기면 그대로 남는다", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    renderSections("info-processing-engineer");
    const link = screen.getByRole("button", { name: /원서접수 사이트 열기/ });
    fireEvent.click(link);
    fireEvent.click(await screen.findByRole("button", { name: "닫기" }));
    expect(open).not.toHaveBeenCalled();
    fireEvent.click(link);
    fireEvent.click(await screen.findByRole("button", { name: "이동하기" }));
    expect(open).toHaveBeenCalledWith("https://www.q-net.or.kr/", "_blank", "noopener,noreferrer");
  });

  it("상시시험은 날짜 대신 상시 접수를 안내한다", () => {
    renderSections("computer-specialist-level-1");
    expect(screen.getByText(/상시 접수\./)).toBeInTheDocument();
    expect(screen.getByText(/정해진 시험일이 없어요/)).toBeInTheDocument();
    expect(stage("필기")).toHaveTextContent("필기응시료20,500원");
  });

  it("상시검정이지만 시험일이 따로 있으면 날짜를 아무 때나 고른다고 하지 않는다", () => {
    renderSections("business-info-visualization");
    expect(screen.getByText(/시험일 4일 전까지/)).toBeInTheDocument();
    expect(screen.getByText(/상공회의소가 정한 날짜/)).toBeInTheDocument();
    expect(screen.queryByText(/정해진 시험일이 없어요/)).toBeNull();
  });

  it("1차·2차 시험은 그 이름으로 보인다", () => {
    renderSections("linux-master-level-2");
    expect(stage("1차")).toHaveTextContent("2026.12.28~2027.01.08");
    expect(stage("2차")).toHaveTextContent("2027.03.13");
    expect(screen.queryByText(/필기|실기/)).toBeNull();
  });

  it("간단 정보만 있는 자격증은 한 회차와 공식 사이트를 보여 준다", () => {
    renderSections("gtq");
    expect(region("시험 일정과 비용")).toHaveTextContent("2027년 2회");
    expect(screen.getByRole("button", { name: "GTQ(포토샵) 공식 사이트 열기" })).toBeInTheDocument();
    expect(region("공부 시작하기")).toHaveTextContent("공부법은 아직 확인 중이에요.");
  });
});

describe("출처·승인 상태 (P-05)", () => {
  it("전부 승인 전이면 값도 출처도 없이 확인 중", () => {
    const { container } = renderSections("info-management-pe");
    expect(container.querySelectorAll('[data-field-status="shown"]')).toHaveLength(0);
    expect(container.querySelector('[data-slot="sources"]')).toBeNull();
    expect(screen.queryByText(/67,800원|2027\.02\.08|답안 구조/)).toBeNull();
    expect(screen.queryByRole("button", { name: /사이트 열기/ })).toBeNull();
  });

  it("실기가 없는 시험은 실기 칸이 없고, 대조 전 일정은 숨기고 승인된 값만 보인다", () => {
    renderSections("sqld");
    expect(screen.queryByText(/실기/)).toBeNull();
    expect(screen.queryByText(/2027\.03\.13/)).toBeNull();
    expect(within(stage("필기")).getAllByText("확인 중")).toHaveLength(2);
    expect(stage("필기")).toHaveTextContent("50,000원");
  });

  it("출처나 기준일이 비면 승인됐어도 값을 숨긴다", () => {
    renderSections("info-processing-engineer", (s) => ({
      ...s,
      writtenApply: undefined,
      writtenFee: { ...s.writtenFee, source: "" },
      writtenExamDate: { ...s.writtenExamDate!, baseDate: "" },
    }));
    expect(screen.queryByText(/19,400원/)).toBeNull();
    expect(screen.queryByText(/2027\.02\.12/)).toBeNull();
    expect(within(stage("필기")).getAllByText("확인 중")).toHaveLength(3);
  });
});

describe("공부 시작하기", () => {
  it.each<CertId>([
    "sqld",
    "adsp",
    "bigdata-analysis-engineer",
    "business-info-visualization",
    "social-survey-analyst-level-2",
    "service-experience-design-engineer",
    "linux-master-level-2",
  ])("승인된 공부법은 누르지 않아도 합격 보장이 아니라는 안내와 함께 보인다: %s", (id) => {
    renderSections(id);
    const study = within(region("공부 시작하기"));
    expect(study.getByText(getSchedule(id)!.writtenStudy.value.desc)).toBeInTheDocument();
    expect(study.getByText("시험 과목을 바탕으로 정리했어요. 합격을 보장하지 않아요.")).toBeInTheDocument();
    expect(study.queryByText(/확인 중/)).toBeNull();
  });

  it("검수 전 공부법은 내용 없이 확인 중", () => {
    renderSections("visual-design-engineer");
    expect(region("공부 시작하기")).toHaveTextContent("확인 중");
    expect(screen.queryByText(/기획부터 관리까지|합격을 보장하지 않아요/)).toBeNull();
    expect(stage("실기")).toHaveTextContent("29,900원");
  });
});
