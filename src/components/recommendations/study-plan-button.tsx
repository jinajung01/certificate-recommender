"use client";

import { useState } from "react";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EVENT_CLICK_STUDY_PLAN, track } from "@/lib/track";
import { cn } from "@/lib/utils";

export const STUDY_PLAN_LABEL = "시험일까지 공부 계획 받기";
export const STUDY_PLAN_PREPARING = "공부 계획은 아직 준비 중이에요";

/** 공부 계획 기능은 아직 없다. 누르는 사람이 있는지 세고, 준비 중이라고 알린다 (study-plan-button) */
export function StudyPlanButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);

  function press() {
    track(EVENT_CLICK_STUDY_PLAN);
    setOpen(true);
  }

  return (
    <>
      <button type="button" onClick={press} className={cn(buttonVariants(), appButtonClass.primary, "h-14 text-lg font-bold", className)}>
        {STUDY_PLAN_LABEL}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="max-w-[360px] gap-5 p-5">
          <DialogHeader>
            <DialogTitle className="text-lg leading-snug font-bold">{STUDY_PLAN_PREPARING}</DialogTitle>
            <DialogDescription className="text-[15px] leading-relaxed">
              필요한 분이 얼마나 있는지 먼저 알아보고 있어요. 지금은 추천 카드를 누르면 자격증 정보를 볼 수 있어요.
            </DialogDescription>
          </DialogHeader>
          <DialogClose className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border")}>
            추천 결과로 돌아가기
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}
