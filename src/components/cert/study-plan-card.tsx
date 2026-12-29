"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { noDateText, type NextExam } from "@/lib/next-exam";
import { isStudyPlanLabel, STUDY_PLAN_LABEL } from "@/lib/study-plan";
import { EVENT_CLICK_EXAM_INFO, EVENT_CLICK_STUDY_PLAN, track } from "@/lib/track";
import { cn } from "@/lib/utils";
import type { Cert } from "@/mocks/types";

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

/** 공부 계획 화면(D4)으로 가는 입구. 버튼 문구는 그 화면에 실제로 있는 것에 맞춘다 (lib/study-plan.ts) */
export function StudyPlanCard({ cert, exam, label }: { cert: Cert; exam: NextExam; label: string | null }) {
  return (
    <section aria-labelledby="study-plan-title" className="flex flex-col gap-4 rounded-2xl bg-foreground p-5">
      <div>
        <h2 id="study-plan-title" className="text-xl leading-snug font-bold text-balance break-keep text-background">
          {label === STUDY_PLAN_LABEL ? `${cert.name} 시험일까지 무엇을 할까요?` : `${cert.name} 시험을 준비해 볼까요?`}
        </h2>
        <p className="mt-1.5 text-sm font-medium text-slate-300">{exam.kind === "date" ? `다음 ${exam.label} ${exam.exam}` : noDateText(exam)}</p>
      </div>
      {exam.kind === "date" ? <PathToExam /> : null}
      {label ? (
        <Link
          href={`/certs/${cert.id}/plan`}
          onClick={() => track(isStudyPlanLabel(label) ? EVENT_CLICK_STUDY_PLAN : EVENT_CLICK_EXAM_INFO)}
          className={cn(buttonVariants(), appButtonClass.primary, "h-14 text-[17px] font-bold")}
        >
          {label}
          <ArrowRight aria-hidden className="size-5" />
        </Link>
      ) : (
        <p className="text-[15px] leading-relaxed break-keep text-background">일정과 공부법을 확인하면 여기서 볼 수 있게 할게요.</p>
      )}
    </section>
  );
}
