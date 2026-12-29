import { describe, expect, it } from "vitest";
import { isKnownCertId } from "@/mocks/certs";
import { materials, type Material } from "@/mocks/materials";
import { exampleMaterials } from "@/mocks/materials.fixture";
import { MAX_BOOKS, MAX_COURSES, selectMaterials } from "./materials";

describe("selectMaterials (study-materials)", () => {
  it("D5: 정보처리기사는 교재·강의 둘 다, 상한(교재 3·강의 2)까지", () => {
    const r = selectMaterials("info-processing-engineer", exampleMaterials);
    expect(r.state).toBe("D5");
    expect(r.books).toHaveLength(MAX_BOOKS);
    expect(r.courses).toHaveLength(MAX_COURSES);
    expect(r.books.map((m) => m.id)).toEqual(["ipe-book-1", "ipe-book-2", "ipe-book-3"]);
  });

  it("승인 전 항목은 빠진다", () => {
    const r = selectMaterials("info-processing-engineer", exampleMaterials);
    expect(r.courses.map((m) => m.id)).not.toContain("ipe-course-3");
  });

  it("링크가 없는 항목은 빠진다", () => {
    const src: Material[] = [{ ...exampleMaterials[0], url: "" }];
    expect(selectMaterials(exampleMaterials[0].certId, src).state).toBe("D5N");
  });

  it("D5P: 빅데이터분석기사는 교재만", () => {
    const r = selectMaterials("bigdata-analysis-engineer", exampleMaterials);
    expect(r.state).toBe("D5P");
    expect(r.courses).toHaveLength(0);
  });

  it("D5N: 컴퓨터활용능력 1급은 없음", () => {
    expect(selectMaterials("computer-specialist-level-1", exampleMaterials)).toEqual({ state: "D5N", books: [], courses: [] });
  });

  it("순서는 운영자 순서(order)만 따르고 제휴 여부를 바꿔도 같다 (P-10)", () => {
    const base = selectMaterials("info-processing-engineer", exampleMaterials);
    expect(base.books[0].affiliate).toBe(false); // 비제휴가 1번이어도 먼저 나온다
    const flipped = exampleMaterials.map((m) => ({ ...m, affiliate: !m.affiliate }));
    const r = selectMaterials("info-processing-engineer", flipped);
    expect(r.books.map((m) => m.id)).toEqual(base.books.map((m) => m.id));
    expect(r.courses.map((m) => m.id)).toEqual(base.courses.map((m) => m.id));
  });

  it("Mock의 certId는 모두 Mock 자격증 목록 안에 있다 (AI 명세 ②)", () => {
    for (const m of materials) expect(isKnownCertId(m.certId)).toBe(true);
  });

  it("화면에 나오는 항목은 예시가 아닌 판매처 상품 페이지다 (materials-entry)", () => {
    for (const m of materials) {
      expect(m.url).toMatch(/^https:\/\/(www\.yes24\.com\/product\/goods\/\d+|www\.inflearn\.com\/course\/\S+|pr\.conects\.com\/saleinfo\/detail\/\d+)$/);
      expect(m.title).not.toContain("예시");
    }
    expect(new Set(materials.map((m) => m.url)).size).toBe(materials.length);
  });
});
