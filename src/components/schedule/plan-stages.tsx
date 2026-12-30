import type { ReactNode } from "react";
import { ExternalLinkDialog } from "@/components/external-link-dialog";
import { CHECKING_LABEL, toDisplayable, type Displayable } from "@/lib/catalog";
import { dDay } from "@/lib/d-day";
import { formatDate, formatWon } from "@/lib/format";
import { previousRound } from "@/lib/previous-round";
import type { Cert, Period, PreviousRound, Schedule, Sourced, StudyGuide } from "@/mocks/types";

const period = (p: Period) => `${formatDate(p.start)}~${formatDate(p.end)}`;
const dateOrPeriod = (d: string | Period) => (typeof d === "string" ? formatDate(d) : period(d));

type AnyField = Displayable<unknown>;
type RowItem = { label: string; field: AnyField; text: ReactNode };
type StageItem = { title: string; rows: RowItem[]; guide?: Displayable<StudyGuide> };

function row<T>(label: string, field: Displayable<T>, render: (value: T) => ReactNode): RowItem {
  return { label, field, text: field.status === "shown" ? render(field.value) : null };
}

/** 날짜 옆에 남은 날을 붙인다. 미리 그릴 때(now 없음)는 날짜만 */
function dateRow(label: "접수" | "시험", field: Displayable<string | Period>, now: Date | undefined): RowItem {
  return row(label, field, (value) => (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {dateOrPeriod(value)}
      {now ? (
        <span className="rounded-full bg-secondary px-2 py-0.5 text-sm font-semibold text-foreground">
          {dDay(value, now, label === "접수" ? "접수 중" : "시험 기간")}
        </span>
      ) : null}
    </span>
  ));
}

/** 칸 하나: 승인·출처가 있으면 값, 아니면 "확인 중" (P-05). 출처는 맨 아래에 모아서 보여 준다 */
function Rows({ items }: { items: RowItem[] }) {
  return (
    <dl className="flex flex-col gap-2 text-[15px] leading-relaxed">
      {items.map(({ label, field, text }) => (
        <div key={label} className="flex gap-3" data-field-status={field.status}>
          <dt className="w-12 shrink-0 text-muted-foreground">{label}</dt>
          <dd className="min-w-0 text-foreground">
            {field.status === "shown" ? text : <span className="font-semibold text-warning-text">{CHECKING_LABEL}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function fullStages(s: Schedule, now: Date | undefined): { common: RowItem[]; stages: StageItem[] } {
  const name = s.stageLabels ?? { written: s.writtenOnly ? "시험" : "필기", practical: "실기" };
  const alwaysOpen = s.alwaysOpen ? toDisplayable(s.alwaysOpen) : null;
  const common = alwaysOpen
    ? [
        row("접수", alwaysOpen, (v) => `상시 접수. ${v}`),
        s.alwaysOpenExam
          ? row("시험일", toDisplayable(s.alwaysOpenExam), (v) => v)
          : row("시험일", alwaysOpen, () => "정해진 시험일이 없어요. 접수할 때 날짜를 골라요."),
      ]
    : [];
  const written: StageItem = {
    title: name.written,
    rows: [
      ...(alwaysOpen
        ? []
        : previousRound(s)
          ? []
          : [dateRow("접수", toDisplayable(s.writtenApply), now), dateRow("시험", toDisplayable(s.writtenExamDate), now)]),
      row("응시료", toDisplayable(s.writtenFee), formatWon),
    ],
    guide: toDisplayable(s.writtenStudy),
  };
  if (s.writtenOnly) return { common, stages: [written] };
  const practical: StageItem = {
    title: name.practical,
    rows: [
      ...(alwaysOpen ? [] : [dateRow("접수", toDisplayable(s.practicalApply), now)]),
      ...(!alwaysOpen && s.practicalExamDate ? [dateRow("시험", toDisplayable(s.practicalExamDate), now)] : []),
      ...(s.practicalFee ? [row("응시료", toDisplayable(s.practicalFee), formatWon)] : []),
    ],
    guide: toDisplayable(s.practicalStudy),
  };
  return { common, stages: [written, practical] };
}

/** 간단 정보만 있는 자격증. 기준일·출처는 요약 카드의 것을 쓴다 */
function simpleStage(cert: Cert, now: Date | undefined): StageItem {
  const known = <T,>(value: T): Displayable<T> =>
    toDisplayable<T>({ value, baseDate: cert.baseDate, source: cert.source, approved: true } satisfies Sourced<T>);
  const checking = { status: "checking" } as const;
  return {
    title: cert.nextExam?.round ?? "시험",
    rows: [
      ...(cert.nextExam
        ? [dateRow("접수", known(cert.nextExam.apply), now), dateRow("시험", known(cert.nextExam.examDate), now)]
        : [row("시험", checking, () => null)]),
      cert.fee ? row("응시료", known(cert.fee), (v) => v) : row("응시료", checking, () => null),
    ],
  };
}

/**
 * 필기 → 실기 순서로 접수, 시험, 응시료, 공부법을 한 칸에 묶는다 (plan-page).
 * 승인된 공부법이 하나도 없으면 칸마다 적지 않고 아래에 한 번만 "확인 중"이라고 알린다.
 */
export function PlanStages({ cert, schedule, now }: { cert: Cert; schedule: Schedule | undefined; now: Date | undefined }) {
  const { common, stages } = schedule ? fullStages(schedule, now) : { common: [], stages: [simpleStage(cert, now)] };
  const applyUrl = toDisplayable(schedule?.applyUrl);
  const site =
    applyUrl.status === "shown"
      ? { kind: "원서접수", href: applyUrl.value }
      : !schedule && cert.officialUrl
        ? { kind: "공식", href: cert.officialUrl }
        : null;
  const previous = previousRound(schedule);
  const hasGuide = stages.some((s) => s.guide?.status === "shown");
  const fields: AnyField[] = [...(previous ? [previous] : []), ...common.map((r) => r.field), ...stages.flatMap((s) => [...s.rows.map((r) => r.field), ...(s.guide ? [s.guide] : [])])];
  const sources = new Set(fields.flatMap((f) => (f.status === "shown" ? [`${f.source} (기준일 ${formatDate(f.baseDate)})`] : [])));

  return (
    <section aria-labelledby="stages-title" className="rounded-2xl border border-border bg-card p-4 lg:p-6">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <h2 id="stages-title" className="text-lg font-bold text-foreground">
          접수부터 시험까지
        </h2>
        {site ? (
          <ExternalLinkDialog href={site.href} aria-label={`${cert.name} ${site.kind} 사이트 열기`} className="-mr-2">
            {site.kind} 사이트 ↗
          </ExternalLinkDialog>
        ) : null}
      </div>
      {common.length > 0 ? (
        <div className="mt-2">
          <Rows items={common} />
        </div>
      ) : null}
      {previous ? <PreviousRoundNote previous={previous.value} /> : null}
      <ol className="mt-4 flex flex-col">
        {stages.map(({ title, rows, guide }, i) => (
          <li key={title} aria-label={title} className="relative flex gap-3 pb-7 last:pb-0">
            {stages.length > 1 ? (
              <>
                {i < stages.length - 1 ? <span aria-hidden className="absolute top-8 bottom-1 left-[13px] w-0.5 bg-sky-600" /> : null}
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background"
                >
                  {i + 1}
                </span>
              </>
            ) : null}
            <div className="min-w-0 flex-1">
              <h3 className="mb-2 text-base leading-7 font-bold text-foreground">{title}</h3>
              <Rows items={rows} />
              {hasGuide && guide ? <Guide guide={guide} /> : null}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm leading-relaxed break-keep text-muted-foreground">
        {hasGuide ? (
          "공부법은 시험 과목을 바탕으로 정리했어요. 합격을 보장하지 않아요."
        ) : (
          <>
            공부법은 아직 <span className="font-semibold text-warning-text">{CHECKING_LABEL}</span>이에요.
          </>
        )}{" "}
        일정은 접수 전에 시행처에서 한 번 더 확인해 주세요.
      </p>
      {sources.size > 0 ? (
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground" data-slot="sources">
          출처: {[...sources].join(", ")}
        </p>
      ) : null}
    </section>
  );
}

/** 지난 회차 참고. 앞으로의 날짜로 읽히지 않게 남은 날을 붙이지 않고, 지난 일정이라고 적는다 (past-schedule) */
function PreviousRoundNote({ previous }: { previous: PreviousRound }) {
  return (
    <div className="mt-3 rounded-xl border border-dashed border-slate-300 p-4 text-[15px] leading-relaxed" data-slot="previous-round">
      <p className="font-semibold text-foreground">
        지난 일정 참고 · {previous.year}년 {previous.round}
      </p>
      <p className="text-muted-foreground">접수 {period(previous.apply)}</p>
      {previous.examDate ? <p className="text-muted-foreground">시험 {formatDate(previous.examDate)}</p> : null}
      <p className="mt-2 text-sm break-keep text-muted-foreground">{previous.year + 1}년 날짜는 이와 다를 수 있어요.</p>
    </div>
  );
}

function Guide({ guide }: { guide: Displayable<StudyGuide> }) {
  return (
    <div className="mt-3 rounded-xl bg-chat p-4" data-field-status={guide.status}>
      <p className="text-sm font-semibold text-link">이렇게 공부해요</p>
      {guide.status === "shown" ? (
        <>
          <h4 className="mt-0.5 text-base font-bold break-keep text-foreground">{guide.value.title}</h4>
          <p className="mt-1 text-[15px] leading-relaxed text-foreground">{guide.value.desc}</p>
        </>
      ) : (
        <p className="mt-0.5 font-semibold text-warning-text">{CHECKING_LABEL}</p>
      )}
    </div>
  );
}
