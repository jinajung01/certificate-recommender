import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readMaterialClicks } from "@/lib/material-clicks";
import { selectMaterials } from "@/lib/materials";
import { getCert } from "@/mocks/certs";
import { materials, type Material } from "@/mocks/materials";
import type { CertId } from "@/mocks/types";
import { AFFILIATE_NOTICE, EMPTY_TEXT, EXAMPLE_NOTICE, MaterialsDetail, MaterialsNotFound } from "./materials-detail";

function renderD5(certId: CertId) {
  return render(<MaterialsDetail cert={getCert(certId)!} selection={selectMaterials(certId)} />);
}

const sentEvents = () => (window.dataLayer ?? []).map((e) => (e as IArguments)[1]);

beforeEach(() => {
  sessionStorage.clear();
  window.dataLayer = [];
});
afterEach(() => vi.restoreAllMocks());

describe("D5 교재·강의 추천 (study-materials)", () => {
  it("D5: 제휴 안내 → 뒤로 → 교재 → 강의 순서, [←]는 D4 (US-05 AC)", () => {
    const { container } = renderD5("info-processing-engineer");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D5");
    const text = container.textContent ?? "";
    const order = [AFFILIATE_NOTICE, "교재", "정보처리기사 필기 기본서 (예시)", "강의", "정보처리기사 필기 한 번에 끝내기 강의 (예시)"];
    // 앞 문구 다음부터 차례로 찾는다 (화면 읽기용 제목에도 "교재·강의"가 있어서)
    let from = 0;
    for (const s of order) {
      const at = text.indexOf(s, from);
      expect(at, s).toBeGreaterThanOrEqual(from);
      from = at + s.length;
    }
    expect(screen.getByRole("link", { name: "뒤로" })).toHaveAttribute("href", "/certs/info-processing-engineer");
    expect(within(screen.getByRole("region", { name: "교재" })).getAllByRole("listitem")).toHaveLength(3);
    expect(within(screen.getByRole("region", { name: "강의" })).getAllByRole("listitem")).toHaveLength(2);
  });

  it("제휴 항목에만 \"제휴\"가 붙는다 (US-05 AC, NFR-04)", () => {
    renderD5("info-processing-engineer");
    const books = within(screen.getByRole("region", { name: "교재" })).getAllByRole("listitem");
    // 교재: 1번 비제휴, 2·3번 제휴
    expect(books.map((li) => within(li).queryByText("제휴") !== null)).toEqual([false, true, true]);
    const courses = within(screen.getByRole("region", { name: "강의" })).getAllByRole("listitem");
    expect(courses.map((li) => within(li).queryByText("제휴") !== null)).toEqual([true, false]);
  });

  it("제휴 안내·\"제휴\"·[자세히 보기]는 강조색이 아닌 보조 글자색 (P-10, CLAUDE.md 3)", () => {
    renderD5("info-processing-engineer");
    expect(screen.getByTestId("affiliate-notice")).toHaveClass("text-muted-foreground");
    for (const badge of screen.getAllByText("제휴")) expect(badge).toHaveClass("text-muted-foreground");
    for (const link of screen.getAllByRole("button", { name: /자세히 보기/ })) {
      expect(link).toHaveClass("text-muted-foreground");
      expect(link).not.toHaveClass("text-link");
    }
  });

  it("[자세히 보기] → 외부 이동 안내 → 닫기면 기록 없음, 이동하기면 새 창 + 기록 1건", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const item: Material = { ...materials.find((m) => m.id === "ipe-course-1")!, title: "실제 강의", url: "https://store.test/course" };
    render(
      <MaterialsDetail cert={getCert(item.certId)!} selection={selectMaterials(item.certId, [item])} />,
    );
    expect(screen.queryByText(EXAMPLE_NOTICE)).toBeNull();
    const btn = screen.getByRole("button", { name: "실제 강의 자세히 보기" });

    fireEvent.click(btn);
    expect(await screen.findByText("외부 사이트로 이동해요")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "닫기" }));
    expect(open).not.toHaveBeenCalled();
    expect(readMaterialClicks()).toHaveLength(0);

    fireEvent.click(btn);
    fireEvent.click(await screen.findByRole("button", { name: "이동하기" }));
    expect(open).toHaveBeenCalledWith(
      "https://store.test/course",
      "_blank",
      "noopener,noreferrer",
    );
    const clicks = readMaterialClicks();
    expect(clicks).toHaveLength(1);
    expect(clicks[0]).toMatchObject({
      certId: "info-processing-engineer",
      materialId: "ipe-course-1",
      kind: "course",
      affiliate: true,
    });
    expect(sentEvents()).toEqual(["click_material_item", "click_material_item", "click_material_store"]);
    // 개인정보 없음 (P-08)
    expect(Object.keys(clicks[0]).sort()).toEqual(["affiliate", "certId", "clickedAt", "kind", "materialId"]);
  });

  it("예시 항목은 외부로 보내지 않고 아직 예시라고 알린다", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    renderD5("info-processing-engineer");
    expect(screen.getByText(EXAMPLE_NOTICE)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "정보처리기사 필기 기본서 (예시) 자세히 보기" }));
    expect(await screen.findByText("아직 예시예요")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "이동하기" })).toBeNull();
    expect(open).not.toHaveBeenCalled();
    expect(readMaterialClicks()).toHaveLength(0);
    expect(sentEvents()).toEqual(["click_material_item"]);
  });

  it("D5P: 교재만 있으면 강의 영역이 통째로 없다", () => {
    const { container } = renderD5("bigdata-analysis-engineer");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D5P");
    expect(screen.getByRole("region", { name: "교재" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "강의" })).toBeNull();
    expect(screen.getByText(AFFILIATE_NOTICE)).toBeInTheDocument();
  });

  it("D5N: 목록·제휴 안내가 숨고 임시 안내와 [←]만 보인다", () => {
    const { container } = renderD5("computer-specialist-level-1");
    expect(container.querySelector("[data-screen]")).toHaveAttribute("data-screen", "D5N");
    expect(screen.queryByText(AFFILIATE_NOTICE)).toBeNull();
    expect(screen.queryByRole("region")).toBeNull();
    expect(screen.getByText(EMPTY_TEXT)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "뒤로" })).toHaveAttribute("href", "/certs/computer-specialist-level-1");
  });

  it("없는 자격증 ID여도 멈추지 않고 돌아갈 길을 보여 준다", () => {
    render(<MaterialsNotFound />);
    expect(screen.getByText("자격증을 찾을 수 없어요.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "홈으로 가기" })).toHaveAttribute("href", "/");
  });
});
