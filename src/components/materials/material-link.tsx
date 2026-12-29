"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { ExternalLinkDialog } from "@/components/external-link-dialog";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { recordMaterialClick } from "@/lib/material-clicks";
import { isExampleMaterial } from "@/lib/materials";
import { EVENT_CLICK_MATERIAL_ITEM, track } from "@/lib/track";
import { cn } from "@/lib/utils";
import type { Material } from "@/mocks/materials";

/** 링크는 강조색이 아니라 보조 글자색(#475569)이다 (P-10, CLAUDE.md 3). 밑줄로 링크임을 알린다 */
const linkClass = "-mr-2 gap-0.5 text-sm text-muted-foreground underline underline-offset-4";

/**
 * D5 [자세히 보기]: 외부 이동 안내 → [이동하기]일 때만 클릭 기록 → 판매처 새 창.
 * 예시 항목은 갈 곳이 없으므로 외부로 보내지 않고 예시라고 알린다.
 */
export function MaterialLink({ material }: { material: Material }) {
  if (isExampleMaterial(material)) return <ExampleMaterialLink material={material} />;
  return (
    <ExternalLinkDialog
      href={material.url}
      aria-label={`${material.title} 자세히 보기`}
      onOpen={() => track(EVENT_CLICK_MATERIAL_ITEM)}
      onConfirm={() => recordMaterialClick(material)}
      className={linkClass}
    >
      자세히 보기
      <ArrowUpRight aria-hidden className="size-4" />
    </ExternalLinkDialog>
  );
}

function ExampleMaterialLink({ material }: { material: Material }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={`${material.title} 자세히 보기`}
        onClick={() => {
          track(EVENT_CLICK_MATERIAL_ITEM);
          setOpen(true);
        }}
        className={cn(
          "inline-flex h-11 shrink-0 items-center rounded-lg px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring",
          linkClass,
        )}
      >
        자세히 보기
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="max-w-[360px] gap-5 p-5">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">아직 예시예요</DialogTitle>
            <DialogDescription className="text-[15px] leading-relaxed break-keep">
              실제 교재·강의를 고르고 있어요. 정해지면 여기서 판매처로 이동할 수 있어요.
            </DialogDescription>
          </DialogHeader>
          <DialogClose className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border")}>닫기</DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}
