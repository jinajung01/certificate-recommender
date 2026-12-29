import { EXAMPLE_URL, materials, type Material } from "@/mocks/materials";

/**
 * D5 목록 고르기 (study-materials design 2).
 * 승인 + 링크 있는 항목만, 운영자 순서(order)대로, 상한까지. 제휴 여부·수수료는 순서에 쓰지 않는다 (P-10).
 */
// TODO(확인 필요): 표시 개수 고정 여부 (Day 10 D5 프로토타입 교재 3·강의 2, KAN-35)
export const MAX_BOOKS = 3;
export const MAX_COURSES = 2;

export type MaterialsState = "D5" | "D5P" | "D5N";

export type MaterialsSelection = {
  state: MaterialsState;
  books: Material[];
  courses: Material[];
};

/**
 * 실제 상품이 정해지기 전의 예시 항목인지. mocks/materials.ts에 판매처 주소를 넣으면 저절로 실제 상품으로 다룬다.
 */
export function isExampleMaterial(material: Material): boolean {
  return material.url.startsWith(EXAMPLE_URL);
}

function pick(list: Material[], kind: Material["kind"], max: number): Material[] {
  return list
    .filter((m) => m.kind === kind && m.approved && m.url.trim() !== "")
    .sort((a, b) => a.order - b.order)
    .slice(0, max);
}

export function selectMaterials(certId: string, source: Material[] = materials): MaterialsSelection {
  const mine = source.filter((m) => m.certId === certId);
  const books = pick(mine, "book", MAX_BOOKS);
  const courses = pick(mine, "course", MAX_COURSES);
  const filled = [books, courses].filter((l) => l.length > 0).length;
  const state: MaterialsState = filled === 2 ? "D5" : filled === 1 ? "D5P" : "D5N";
  return { state, books, courses };
}
