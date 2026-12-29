"use client";

import { ArrowUpRight } from "lucide-react";
import { ExternalLinkDialog } from "@/components/external-link-dialog";
import { recordMaterialClick } from "@/lib/material-clicks";
import { EVENT_CLICK_MATERIAL_ITEM, track } from "@/lib/track";
import type { Material } from "@/mocks/materials";

/**
 * D5 [자세히 보기]: 외부 이동 안내 → [이동하기]일 때만 클릭 기록 → 판매처 새 창.
 * 링크는 강조색이 아니라 보조 글자색(#475569)이다 (P-10, CLAUDE.md 3). 밑줄·화살표로 링크임을 알린다.
 */
export function MaterialLink({ material }: { material: Material }) {
  return (
    <ExternalLinkDialog
      href={material.url}
      aria-label={`${material.title} 자세히 보기`}
      onOpen={() => track(EVENT_CLICK_MATERIAL_ITEM)}
      onConfirm={() => recordMaterialClick(material)}
      className="-mr-2 gap-0.5 text-sm text-muted-foreground underline underline-offset-4"
    >
      자세히 보기
      <ArrowUpRight aria-hidden className="size-4" />
    </ExternalLinkDialog>
  );
}
