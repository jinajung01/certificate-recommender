"use client";

import { BackLinkView } from "@/components/cert/back-link";
import { daysUntil } from "@/lib/d-day";
import { selectMaterials } from "@/lib/materials";
import { nextExam, noDateText, type NextExam } from "@/lib/next-exam";
import { notAnnouncedText, previousRound } from "@/lib/previous-round";
import { isStudyPlanLabel, planButtonLabel, STUDY_PLAN_LABEL } from "@/lib/study-plan";
import { useNow } from "@/lib/use-now";
import { getSchedule } from "@/mocks/schedules";
import type { Cert } from "@/mocks/types";
import { MaterialsCard } from "./materials-card";
import { PlanStages } from "./plan-stages";

/**
 * D4 · 공부 계획 (plan-page). 상세의 버튼을 누르면 열린다.
 * 있는 일정과 공부법을 시험 순서로 묶는다. 주차별 할 일은 만들지 않았으므로 있는 것처럼 쓰지 않는다.
 */
export function StudyPlan({ cert }: { cert: Cert }) {
  const now = useNow();
  const schedule = getSchedule(cert.id);
  const exam = nextExam(cert, schedule, now);
  const label = planButtonLabel(cert, schedule, exam);
  const isPlan = isStudyPlanLabel(label);
  const previous = previousRound(schedule);

  return (
    <div
      className="flex flex-1 flex-col gap-4 lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_auto_auto_1fr] lg:items-start lg:gap-x-8 lg:gap-y-5"
      data-screen="D4"
    >
      <div className="-mt-2 lg:col-span-2 lg:-mb-3">
        <BackLinkView href={`/certs/${cert.id}`} />
      </div>
      <header className="lg:col-span-2">
        <p className="text-sm font-medium text-muted-foreground">{cert.name}</p>
        <h1 className="mt-1 text-2xl leading-snug font-bold break-keep text-foreground lg:text-4xl lg:leading-tight">
          {label === STUDY_PLAN_LABEL ? "시험일까지 공부 계획" : isPlan ? "공부 계획" : "시험 준비 정보"}
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed break-keep text-muted-foreground">
          {isPlan ? "시험 일정과 공부법을 시험 순서대로 모았어요." : "지금까지 확인한 시험 정보를 모았어요."}
        </p>
      </header>
      {/* PC에서는 제목 아래에서 두 칸이 같은 높이로 시작하고, 오른쪽 칸 위에 남은 날, 아래에 교재. 휴대폰에서는 남은 날 → 단계 → 교재 순서 */}
      <div className="lg:col-start-2 lg:row-start-3">
        <Countdown exam={exam} now={now} notAnnounced={previous ? notAnnouncedText(previous.value) : null} />
      </div>
      <div className="lg:col-start-1 lg:row-span-2 lg:row-start-3">
        <PlanStages cert={cert} schedule={schedule} now={now} />
      </div>
      <div className="lg:col-start-2 lg:row-start-4">
        <MaterialsCard cert={cert} hasMaterials={selectMaterials(cert.id).state !== "D5N"} />
      </div>
    </div>
  );
}

function Countdown({ exam, now, notAnnounced }: { exam: NextExam; now: Date | undefined; notAnnounced: string | null }) {
  return (
    <section aria-label="남은 날" className="rounded-2xl bg-foreground p-5">
      {exam.kind === "date" ? (
        <>
          <p className="text-sm font-medium text-slate-300">{exam.label}까지</p>
          <p className="mt-1 min-h-12 text-5xl leading-none font-bold text-sky-400" data-testid="d-day">
            {now ? <DaysLeft days={daysUntil(exam.examStart, now)} /> : null}
          </p>
          <p className="mt-3 text-[15px] leading-relaxed font-medium text-background">{exam.exam}</p>
          {exam.exam.includes("~") ? (
            <p className="mt-1 text-sm leading-relaxed break-keep text-slate-300">
              시험 기간의 첫날 기준이에요. 실제 시험일은 접수할 때 확인해 주세요.
            </p>
          ) : null}
        </>
      ) : notAnnounced ? (
        <>
          <p className="text-lg leading-snug font-bold break-keep text-background">{notAnnounced}</p>
          <p className="mt-1.5 text-[15px] leading-relaxed break-keep text-slate-300">날짜가 나오기 전에 공부법부터 시작해 보세요.</p>
        </>
      ) : (
        <p className="text-lg leading-snug font-bold break-keep text-background">{noDateText(exam)}</p>
      )}
    </section>
  );
}

function DaysLeft({ days }: { days: number }) {
  return days > 0 ? `D-${days}` : days === 0 ? "D-Day" : "시험 기간";
}
