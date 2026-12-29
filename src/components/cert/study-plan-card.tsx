"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ALWAYS_OPEN_FIXED_DAY, type NextExam } from "@/lib/next-exam";
import { EVENT_CLICK_STUDY_PLAN, track } from "@/lib/track";
import { cn } from "@/lib/utils";
import type { Cert } from "@/mocks/types";

export const STUDY_PLAN_LABEL = "시험일까지 공부 계획 받기";
export const STUDY_PLAN_PREPARING = "공부 계획은 아직 준비 중이에요";

/** 시험일이 정해지지 않은 자격증에서 "시험일까지"가 어색하지 않게 덧붙이는 한 줄 */
function examDayNote(exam: NextExam): string | null {
  if (exam.kind === "date") return null;
  if (exam.kind === "always") {
    return exam.text === ALWAYS_OPEN_FIXED_DAY ? "시험일은 시행처가 정해요." : "시험일은 접수할 때 골라요.";
  }
  return "다음 시험일은 아직 확인 중이에요.";
}

const ROAD = "M14 60C62 60 62 22 112 22s50 34 96 34c26 0 34-14 44-26";
const SPARK = "M0-5C.6-1.6 1.6-.6 5 0 1.6.6.6 1.6 0 5-.6 1.6-1.6.6-5 0-1.6-.6-.6-1.6 0-5Z";

/**
 * 오늘에서 시험일까지 이어지는 길. 실제 일정이 아니라 그림이라 날짜나 할 일을 넣지 않는다.
 * 화면에 들어오면 빛이 길을 따라가 별에 닿고 별이 반짝인다. 한 번만 움직인다 (움직임은 globals.css의 plan-*).
 */
function PathToExam() {
  const ref = useRef<SVGSVGElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlay(true);
        observer.disconnect();
      },
      { threshold: 0.8 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div aria-hidden className="text-xs font-medium text-slate-300">
      <svg ref={ref} viewBox="0 0 280 76" fill="none" className="plan-road block w-full overflow-visible" data-play={play}>
        <mask id="plan-road-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="280" height="76">
          <path className="plan-reveal" d={ROAD} pathLength={1} stroke="#fff" strokeWidth="12" />
        </mask>
        <path d={ROAD} stroke="#334155" strokeWidth="8" strokeLinecap="round" />
        <path d={ROAD} stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 9" mask="url(#plan-road-mask)" />
        <circle cx="14" cy="60" r="9" fill="#0f172a" stroke="#38bdf8" strokeWidth="4" />
        <circle className="plan-light" r="5" fill="#e0f2fe" style={{ offsetPath: `path("${ROAD}")` }} />
        <path
          className="plan-star"
          d="M258 2c2 11 5 14 16 16-11 2-14 5-16 16-2-11-5-14-16-16 11-2 14-5 16-16Z"
          fill="#38bdf8"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {[
          [236, 4],
          [276, 38],
          [232, 30],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path className="plan-spark" d={SPARK} fill="#e0f2fe" />
          </g>
        ))}
      </svg>
      <div className="flex justify-between">
        <span>오늘</span>
        <span>시험일</span>
      </div>
    </div>
  );
}

/** 공부 계획 기능은 아직 없다. 누르는 사람이 있는지 세고, 준비 중이라고 알린다 (study-plan-button) */
export function StudyPlanCard({ cert, exam }: { cert: Cert; exam: NextExam }) {
  const [open, setOpen] = useState(false);

  const note = examDayNote(exam);

  function press() {
    track(EVENT_CLICK_STUDY_PLAN);
    setOpen(true);
  }

  return (
    <>
      <section aria-labelledby="study-plan-title" className="mt-4 flex flex-col gap-4 rounded-2xl bg-foreground p-5">
        <div>
          <h2 id="study-plan-title" className="text-xl leading-snug font-bold text-balance break-keep text-background">
            {cert.name} 시험일까지 무엇을 할까요?
          </h2>
          {note ? <p className="mt-1 text-sm text-slate-300">{note}</p> : null}
        </div>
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
              필요한 분이 얼마나 있는지 먼저 알아보고 있어요. {" "}
              {cert.officialUrl
                ? "지금은 공식 사이트에서 시험 정보를 확인해 주세요."
                : "지금은 [일정·비용·공부법 보기]에서 시험 정보를 볼 수 있어요."}
            </DialogDescription>
          </DialogHeader>
          <DialogClose className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border")}>
            자격증 정보로 돌아가기
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}
