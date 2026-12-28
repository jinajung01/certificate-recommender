import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { ExternalLinkDialog } from "@/components/external-link-dialog";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { CHECKING_LABEL, toDisplayable, type Displayable } from "@/lib/catalog";
import { formatDate, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { scheduleFields } from "@/mocks/schedules";
import type { Cert, Period, Schedule } from "@/mocks/types";
import { SourceNote } from "./source-note";
import { StudyAccordion } from "./study-accordion";

export type ScheduleState = "D4" | "D4P" | "D4N";

/** 승인된 칸 개수로 D4 / D4P / D4N을 정한다 (design 1) */
export function scheduleState(schedule: Schedule): ScheduleState {
  const fields = scheduleFields(schedule).map((f) => toDisplayable(f).status);
  const shown = fields.filter((s) => s === "shown").length;
  if (shown === 0) return "D4N";
  return shown === fields.length ? "D4" : "D4P";
}

function Back({ href }: { href: string }) {
  return (
    <Link
      href={href}
      aria-label="뒤로"
      className="-ml-2 inline-flex size-11 items-center justify-center rounded-lg text-foreground outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ChevronLeft aria-hidden className="size-6" />
    </Link>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-2xl border border-border bg-card p-4 lg:p-6">
      <h2 className="text-base font-bold text-foreground">{title}</h2>
      <div className="mt-2 flex flex-col gap-3">{children}</div>
    </section>
  );
}

/** 칸 하나: 승인·출처가 있으면 값과 출처, 아니면 "확인 중" (P-05) */
function Field<T>({ field, label, render }: { field: Displayable<T>; label: string; render: (v: T) => ReactNode }) {
  if (field.status === "checking") {
    return (
      <div data-field-status="checking">
        <p className="text-[15px] text-foreground">
          {label} <span className="font-semibold text-warning-text">{CHECKING_LABEL}</span>
        </p>
      </div>
    );
  }
  return (
    <div data-field-status="shown">
      <p className="text-[15px] text-foreground">
        {label} {render(field.value)}
      </p>
      <SourceNote source={field.source} />
    </div>
  );
}

const period = (p: Period) => `${formatDate(p.start)}~${formatDate(p.end)}`;
const dateOrPeriod = (d: string | Period) => (typeof d === "string" ? formatDate(d) : period(d));

/**
 * D4 · 일정·비용·공부법 (D4 / D4P / D4N). Day 10 D4 노출 문구를 따른다.
 * 정책: P-05 출처·기준일 없는 일정·응시료는 보여 주지 않는다
 */
export function ScheduleDetail({ cert, schedule }: { cert: Cert; schedule: Schedule }) {
  const applyUrl = toDisplayable(schedule.applyUrl);
  const writtenStudy = toDisplayable(schedule.writtenStudy);
  const practicalStudy = toDisplayable(schedule.practicalStudy);
  const hasStudyGuide = writtenStudy.status === "shown" || (!schedule.writtenOnly && practicalStudy.status === "shown");
  const stage = schedule.stageLabels ?? { written: "필기", practical: "실기" };

  return (
    <div className="flex flex-1 flex-col gap-4" data-screen={scheduleState(schedule)}>
      <div className="-mt-2">
        <Back href={`/certs/${cert.id}`} />
      </div>

      <div>
        <h1 className="text-xl font-bold text-foreground">{cert.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">기준일 {formatDate(schedule.baseDate)}</p>
      </div>

      {/* PC: 왼쪽 접수·시험·비용, 오른쪽 공부법. 휴대폰에서는 contents라 묶음이 없는 것과 같다 (desktop-web) */}
      <div className="contents lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      <div className="contents lg:flex lg:flex-col lg:gap-4">
      <Section title="원서접수">
        {schedule.alwaysOpen ? (
          <Field field={toDisplayable(schedule.alwaysOpen)} label="상시 접수" render={(v) => v} />
        ) : (
          <>
            <Field field={toDisplayable(schedule.writtenApply)} label={`${stage.written} 접수`} render={period} />
            {schedule.writtenOnly ? null : (
              <Field field={toDisplayable(schedule.practicalApply)} label={`${stage.practical} 접수`} render={period} />
            )}
          </>
        )}
        {applyUrl.status === "shown" ? (
          <div className="-ml-2">
            <ExternalLinkDialog href={applyUrl.value} aria-label={`${cert.name} 원서접수 사이트 열기`}>
              접수 ↗
            </ExternalLinkDialog>
          </div>
        ) : (
          <p className="text-[15px] text-foreground">
            접수 링크 <span className="font-semibold text-warning-text">{CHECKING_LABEL}</span>
          </p>
        )}
      </Section>

      <Section title="시험 일정">
        {schedule.alwaysOpenExam ? (
          <Field field={toDisplayable(schedule.alwaysOpenExam)} label="시험일" render={(v) => v} />
        ) : schedule.alwaysOpen ? (
          <p className="text-[15px] text-foreground">정해진 시험일이 없어요. 접수할 때 날짜를 골라요.</p>
        ) : (
          <>
            <Field field={toDisplayable(schedule.writtenExamDate)} label={`${stage.written} 시험`} render={dateOrPeriod} />
            {schedule.practicalExamDate ? (
              <Field field={toDisplayable(schedule.practicalExamDate)} label={`${stage.practical} 시험`} render={dateOrPeriod} />
            ) : null}
          </>
        )}
      </Section>

      <Section title="비용">
        <Field field={toDisplayable(schedule.writtenFee)} label={`${stage.written} 응시료`} render={formatWon} />
        {schedule.practicalFee ? (
          <Field field={toDisplayable(schedule.practicalFee)} label={`${stage.practical} 응시료`} render={formatWon} />
        ) : null}
      </Section>

      </div>
      <Section title="공부 시작하기">
        {hasStudyGuide ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            시험 과목을 바탕으로 정리했어요. 합격을 보장하지 않아요.
          </p>
        ) : null}
        <StudyAccordion
          items={[
            { key: "written", label: stage.written, field: writtenStudy },
            ...(schedule.writtenOnly
              ? []
              : [{ key: "practical", label: stage.practical, field: practicalStudy }]),
          ]}
        />
      </Section>
      </div>

      {/*
        [추천 교재·강의 보기] → D5 (study-materials, KAN-8).
        [다음 회차 →]: 화면 없음. TODO(확인 필요): 다음 회차 화면 없음, 숨김/준비 중 미정. 지금은 "준비 중"으로 비활성 처리해 이동하지 않는다
      */}
      <div className="mt-auto flex flex-col gap-3 pt-4 lg:mt-0 lg:grid lg:grid-cols-2 lg:gap-6" data-slot="d4-out-of-sprint">
        <Link
          href={`/certs/${cert.id}/materials`}
          className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border")}
        >
          추천 교재·강의 보기
        </Link>
        <button
          type="button"
          disabled
          aria-describedby="d4-preparing"
          className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border disabled:opacity-100 text-muted-foreground")}
        >
          다음 회차 → (준비 중)
        </button>
        <p id="d4-preparing" className="sr-only">
          아직 준비 중인 화면이에요.
        </p>
      </div>
    </div>
  );
}

/** 일정 데이터가 없는 자격증 (D4의 Error) */
export function ScheduleNotFound({ certId, certName }: { certId: string; certName?: string }) {
  return (
    <div className="flex flex-1 flex-col gap-4" data-screen="D4-error">
      <div className="-mt-2">
        <Back href={certName ? `/certs/${certId}` : "/"} />
      </div>
      {/* TODO(확인 필요): D4 Error 화면·문구 미정 (Day 10). 정해지기 전 임시 문구 */}
      <h1 className="text-xl font-bold text-foreground">{certName ?? "일정·비용·공부법"}</h1>
      <p className="text-[15px] leading-relaxed text-muted-foreground">
        아직 일정·비용 정보를 준비하고 있어요. 잠시 뒤에 다시 확인해 주세요.
      </p>
      {certName ? (
        <Link href={`/certs/${certId}`} className={cn(buttonVariants(), appButtonClass.primary)}>
          자격증 정보로 돌아가기
        </Link>
      ) : (
        <Link href="/" className={cn(buttonVariants(), appButtonClass.primary)}>
          홈으로 가기
        </Link>
      )}
    </div>
  );
}
