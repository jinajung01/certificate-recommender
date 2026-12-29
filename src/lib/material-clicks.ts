import { EVENT_CLICK_MATERIAL_STORE, track } from "@/lib/track";
import type { Material } from "@/mocks/materials";

/**
 * D5 판매처 클릭 기록 (KAN-37, 가드레일 ②, study-materials design 3).
 * 외부 이동 안내에서 [이동하기]를 눌렀을 때만 남긴다. 서버 저장으로 바꿀 때 이 파일만 고친다.
 * 서비스 전체 숫자는 GA4 이벤트(이름만)로 센다.
 * 기록에는 자격증·항목·구분·제휴 여부·시각만 담는다 (P-08). sessionStorage라 탭을 닫으면 지워진다.
 */
export const MATERIAL_CLICKS_STORAGE_KEY = "cert-recommender.materialClicks";

export type MaterialClick = {
  certId: Material["certId"];
  materialId: string;
  kind: Material["kind"];
  affiliate: boolean;
  clickedAt: string;
};

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export function readMaterialClicks(): MaterialClick[] {
  try {
    const raw = storage()?.getItem(MATERIAL_CLICKS_STORAGE_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? (list as MaterialClick[]) : [];
  } catch {
    return [];
  }
}

export function recordMaterialClick(material: Material, now: Date = new Date()): MaterialClick {
  const record: MaterialClick = {
    certId: material.certId,
    materialId: material.id,
    kind: material.kind,
    affiliate: material.affiliate,
    clickedAt: now.toISOString(),
  };
  track(EVENT_CLICK_MATERIAL_STORE);
  storage()?.setItem(MATERIAL_CLICKS_STORAGE_KEY, JSON.stringify([...readMaterialClicks(), record]));
  if (process.env.NODE_ENV === "development") console.info("[교재·강의 클릭 기록 Mock]", record);
  return record;
}
