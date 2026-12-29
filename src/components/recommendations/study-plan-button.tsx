"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EVENT_CLICK_STUDY_PLAN, track } from "@/lib/track";
import { cn } from "@/lib/utils";

export const STUDY_PLAN_LABEL = "시험일까지 공부 계획 받기";
export const STUDY_PLAN_PREPARING = "공부 계획은 아직 준비 중이에요";

export const STUDY_PLAN_TITLE = "이제 시험일까지 무엇을 할까요?";

/** 오늘에서 시험일까지 이어지는 길. 실제 일정이 아니라 그림이라 날짜나 할 일을 넣지 않는다 */
function PathToExam() {
  return (
    <div aria-hidden className="text-xs font-medium text-slate-300">
      <svg viewBox="0 0 280 76" fill="none" className="block w-full">
        <path d="M14 60C62 60 62 22 112 22s50 34 96 34c26 0 34-14 44-26" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
        <path d="M14 60C62 60 62 22 112 22s50 34 96 34c26 0 34-14 44-26" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 9" />
        <circle cx="14" cy="60" r="9" fill="#0f172a" stroke="#38bdf8" strokeWidth="4" />
        <path d="M258 2c2 11 5 14 16 16-11 2-14 5-16 16-2-11-5-14-16-16 11-2 14-5 16-16Z" fill="#38bdf8" stroke="#38bdf8" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <div className="flex justify-between">
        <span>오늘</span>
        <span>시험일</span>
      </div>
    </div>
  );
}

/** 공부 계획 기능은 아직 없다. 누르는 사람이 있는지 세고, 준비 중이라고 알린다 (study-plan-button) */
export function StudyPlanButton() {
  const [open, setOpen] = useState(false);

  function press() {
    track(EVENT_CLICK_STUDY_PLAN);
    setOpen(true);
  }

  return (
    <>
      <section aria-labelledby="study-plan-title" className="flex flex-col gap-4 rounded-2xl bg-foreground p-5">
        <h2 id="study-plan-title" className="text-xl leading-snug font-bold text-balance break-keep text-background">
          {STUDY_PLAN_TITLE}
        </h2>
        <PathToExam />
        <button type="button" onClick={press} className={cn(buttonVariants(), appButtonClass.primary, "h-14 text-[17px] font-bold")}>
          {STUDY_PLAN_LABEL}
          <ArrowRight aria-hidden className="size-5" />
        </button>
      </section>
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
