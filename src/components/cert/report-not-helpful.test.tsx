import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFeedback } from "@/lib/feedback";
import { getCert } from "@/mocks/certs";
import { getPostings } from "@/mocks/postings";
import { BackLinkView } from "./back-link";
import { CertDetail } from "./cert-detail";
import { THANKS_MS, THANKS_TEXT } from "./report-not-helpful";

const REASONS = ["직무가 저와 맞지 않아요", "정보가 틀렸어요", "공고가 오래됐어요"];

function renderD3() {
  const cert = getCert("info-processing-engineer")!;
  return render(
    <CertDetail cert={cert} postings={getPostings(cert.id)} back={<BackLinkView href="/recommendations" />} />,
  );
}
async function flush() {
  await act(async () => {});
}
async function openReport() {
  fireEvent.click(screen.getByRole("button", { name: "도움 안 됨" }));
  await flush();
}

beforeEach(() => {
  vi.useFakeTimers();
  sessionStorage.clear();
});
afterEach(() => vi.useRealTimers());

describe("[도움 안 됨] (US-07, P-11)", () => {
  it("하단 버튼 영역에 [다른 자격증 보기]와 함께 있고 [←]와 떨어져 있다 (Day 08 P1)", () => {
    const { container } = renderD3();
    const bottom = container.querySelector('[data-slot="d3-bottom-actions"]') as HTMLElement;
    expect(within(bottom).getByRole("button", { name: "도움 안 됨" })).toBeInTheDocument();
    expect(within(bottom).getByRole("link", { name: "다른 자격증 보기" })).toBeInTheDocument();
    expect(within(bottom).queryByRole("link", { name: "뒤로" })).toBeNull();
  });

  it("누르면 질문과 사유 3개, 닫으면 기록 없이 D3에 남는다", async () => {
    renderD3();
    await openReport();
    expect(screen.getByText("어떤 점이 아쉬웠나요?")).toBeInTheDocument();
    for (const r of REASONS) expect(screen.getByRole("button", { name: r })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "닫기" }));
    await flush();
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(screen.queryByText("어떤 점이 아쉬웠나요?")).toBeNull();
    expect(readFeedback()).toHaveLength(0);
    expect(screen.getByText("정보처리기사 요약과 이 자격증이 도움이 되는 채용 공고를 정리했어요.")).toBeInTheDocument();
  });

  it("AC: 사유 선택 → 감사 안내 1.5초 → 닫힘, 기록 1건", async () => {
    renderD3();
    await openReport();
    fireEvent.click(screen.getByRole("button", { name: "정보가 틀렸어요" }));
    await flush();
    expect(screen.getByText(THANKS_TEXT)).toBeInTheDocument();
    expect(readFeedback()).toEqual([
      expect.objectContaining({ certId: "info-processing-engineer", reason: "정보가 틀렸어요" }),
    ]);
    await act(() => vi.advanceTimersByTimeAsync(THANKS_MS - 10));
    expect(screen.getByText(THANKS_TEXT)).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(screen.queryByText(THANKS_TEXT)).toBeNull();
  });

  it("같은 사유를 빠르게 두 번 눌러도 기록은 1건 (Active)", async () => {
    renderD3();
    await openReport();
    const button = screen.getByRole("button", { name: "공고가 오래됐어요" });
    fireEvent.click(button);
    fireEvent.click(button);
    await flush();
    expect(readFeedback()).toHaveLength(1);
    expect(screen.getAllByText(THANKS_TEXT)).toHaveLength(1);
  });

  it("다른 사유를 연달아 눌러도 기록은 1건", async () => {
    renderD3();
    await openReport();
    fireEvent.click(screen.getByRole("button", { name: "직무가 저와 맞지 않아요" }));
    fireEvent.click(screen.getByRole("button", { name: "정보가 틀렸어요" }));
    await flush();
    expect(readFeedback()).toHaveLength(1);
    expect(readFeedback()[0].reason).toBe("직무가 저와 맞지 않아요");
  });

  it("다시 열면 사유 고르기부터 시작하고 새로 기록할 수 있다", async () => {
    renderD3();
    await openReport();
    fireEvent.click(screen.getByRole("button", { name: "정보가 틀렸어요" }));
    await flush();
    await act(() => vi.advanceTimersByTimeAsync(THANKS_MS + 500));
    await openReport();
    fireEvent.click(screen.getByRole("button", { name: "공고가 오래됐어요" }));
    await flush();
    expect(readFeedback()).toHaveLength(2);
  });
});
