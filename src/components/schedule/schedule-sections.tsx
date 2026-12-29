import type { ReactNode } from "react";
import { ExternalLinkDialog } from "@/components/external-link-dialog";
import { CHECKING_LABEL, toDisplayable, type Displayable } from "@/lib/catalog";
import { formatDate, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Cert, Period, Schedule, StudyGuide } from "@/mocks/types";

const period = (p: Period) => `${formatDate(p.start)}~${formatDate(p.end)}`;
const dateOrPeriod = (d: string | Period) => (typeof d === "string" ? formatDate(d) : period(d));
const sectionClass = "rounded-2xl border border-border bg-card p-4 lg:p-6";

type AnyField = Displayable<unknown>;
type RowItem = { label: string; field: AnyField; text: ReactNode };

function row<T>(label: string, field: Displayable<T>, render: (value: T) => ReactNode): RowItem {
  return { label, field, text: field.status === "shown" ? render(field.value) : null };
}

/** 칸 하나: 승인·출처가 있으면 값, 아니면 "확인 중" (P-05). 출처는 SourceList가 모아서 보여 준다 */
function Rows({ items }: { items: RowItem[] }) {
  return (
    <dl className="flex flex-col gap-1.5 text-[15px] leading-relaxed">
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

/** 보이는 값의 출처와 기준일. 같은 출처는 한 번만 적는다 (P-05) */
function SourceList({ fields }: { fields: AnyField[] }) {
  const notes = new Set(fields.flatMap((f) => (f.status === "shown" ? [`${f.source} (기준일 ${formatDate(f.baseDate)})`] : [])));
  if (notes.size === 0) return null;
  return (
    <p className="mt-4 text-xs leading-relaxed text-muted-foreground" data-slot="sources">
      출처: {[...notes].join(", ")}
    </p>
  );
}

function Stage({ title, items }: { title: string; items: RowItem[] }) {
  return (
    <section aria-label={title} className="rounded-xl bg-secondary p-4">
      <h3 className="mb-2 text-[15px] font-bold text-foreground">{title}</h3>
      <Rows items={items} />
    </section>
  );
}

function SiteLink({ cert, href, kind }: { cert: Cert; href: string; kind: "원서접수" | "공식" }) {
  return (
    <ExternalLinkDialog href={href} aria-label={`${cert.name} ${kind} 사이트 열기`} className="-mr-2">
      {kind} 사이트 ↗
    </ExternalLinkDialog>
  );
}

/** 시험 일정과 비용. 예전 D4의 원서접수·시험 일정·비용 칸을 D3에 바로 보여 준다 (pc-layout) */
export function ScheduleSection({ cert, schedule }: { cert: Cert; schedule: Schedule | undefined }) {
  return (
    <section aria-labelledby="schedule-title" className={sectionClass}>
      {schedule ? <FullSchedule cert={cert} schedule={schedule} /> : <SimpleSchedule cert={cert} />}
    </section>
  );
}

function Heading({ children }: { children?: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2">
      <h2 id="schedule-title" className="text-lg font-bold text-foreground">
        시험 일정과 비용
      </h2>
      {children}
    </div>
  );
}

function FullSchedule({ cert, schedule: s }: { cert: Cert; schedule: Schedule }) {
  const applyUrl = toDisplayable(s.applyUrl);
  const name = s.stageLabels ?? { written: "필기", practical: "실기" };
  const alwaysOpen = s.alwaysOpen ? toDisplayable(s.alwaysOpen) : null;

  const common: RowItem[] = alwaysOpen
    ? [
        row("접수", alwaysOpen, (v) => `상시 접수. ${v}`),
        s.alwaysOpenExam
          ? row("시험일", toDisplayable(s.alwaysOpenExam), (v) => v)
          : row("시험일", alwaysOpen, () => "정해진 시험일이 없어요. 접수할 때 날짜를 골라요."),
      ]
    : [];
  const written: RowItem[] = [
    ...(alwaysOpen
      ? []
      : [row("접수", toDisplayable(s.writtenApply), period), row("시험", toDisplayable(s.writtenExamDate), dateOrPeriod)]),
    row("응시료", toDisplayable(s.writtenFee), formatWon),
  ];
  const practical: RowItem[] = s.writtenOnly
    ? []
    : [
        ...(alwaysOpen ? [] : [row("접수", toDisplayable(s.practicalApply), period)]),
        ...(!alwaysOpen && s.practicalExamDate ? [row("시험", toDisplayable(s.practicalExamDate), dateOrPeriod)] : []),
        ...(s.practicalFee ? [row("응시료", toDisplayable(s.practicalFee), formatWon)] : []),
      ];

  return (
    <>
      <Heading>{applyUrl.status === "shown" ? <SiteLink cert={cert} href={applyUrl.value} kind="원서접수" /> : null}</Heading>
      <div className="mt-2 flex flex-col gap-3">
        {common.length > 0 ? <Rows items={common} /> : null}
        <div className={cn("grid gap-3", practical.length > 0 && "lg:grid-cols-2")}>
          <Stage title={name.written} items={written} />
          {practical.length > 0 ? <Stage title={name.practical} items={practical} /> : null}
        </div>
      </div>
      <SourceList fields={[...common, ...written, ...practical].map((r) => r.field)} />
    </>
  );
}

/** 간단 정보만 있는 자격증. 기준일·출처는 요약 카드의 것을 쓴다 */
function SimpleSchedule({ cert }: { cert: Cert }) {
  const known = <T,>(value: T): Displayable<T> =>
    toDisplayable({ value, baseDate: cert.baseDate, source: cert.source, approved: true });
  const items: RowItem[] = [
    ...(cert.nextExam
      ? [
          row("회차", known(cert.nextExam.round), (v) => v),
          row("접수", known(cert.nextExam.apply), period),
          row("시험", known(cert.nextExam.examDate), formatDate),
        ]
      : [row("시험", { status: "checking" }, () => null)]),
    cert.fee ? row("응시료", known(cert.fee), (v) => v) : row("응시료", { status: "checking" }, () => null),
  ];
  return (
    <>
      <Heading>{cert.officialUrl ? <SiteLink cert={cert} href={cert.officialUrl} kind="공식" /> : null}</Heading>
      <div className="mt-2">
        <Rows items={items} />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">접수 전에 시행처에서 한 번 더 확인해 주세요.</p>
      <SourceList fields={items.map((r) => r.field)} />
    </>
  );
}

/** 공부 시작하기. 필기·실기를 접지 않고 바로 보여 준다 */
export function StudySection({ schedule }: { schedule: Schedule | undefined }) {
  const name = schedule?.stageLabels ?? { written: "필기", practical: "실기" };
  const guides: { label: string; field: Displayable<StudyGuide> }[] = schedule
    ? [
        { label: name.written, field: toDisplayable(schedule.writtenStudy) },
        ...(schedule.writtenOnly ? [] : [{ label: name.practical, field: toDisplayable(schedule.practicalStudy) }]),
      ]
    : [];
  const hasGuide = guides.some((g) => g.field.status === "shown");

  return (
    <section aria-labelledby="study-title" className={sectionClass}>
      <h2 id="study-title" className="text-lg font-bold text-foreground">
        공부 시작하기
      </h2>
      {hasGuide ? (
        <>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">시험 과목을 바탕으로 정리했어요. 합격을 보장하지 않아요.</p>
          <div className={cn("mt-4 grid gap-4", guides.length > 1 && "lg:grid-cols-2 lg:gap-6")}>
            {guides.map(({ label, field }) => (
              <div key={label}>
                <p className="text-sm font-semibold text-link">{label}</p>
                {field.status === "shown" ? (
                  <>
                    <h3 className="mt-0.5 text-base font-bold break-keep text-foreground">{field.value.title}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-foreground">{field.value.desc}</p>
                  </>
                ) : (
                  <p className="mt-0.5 font-semibold text-warning-text">{CHECKING_LABEL}</p>
                )}
              </div>
            ))}
          </div>
          <SourceList fields={guides.map((g) => g.field)} />
        </>
      ) : (
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          공부법은 아직 <span className="font-semibold text-warning-text">{CHECKING_LABEL}</span>이에요.
        </p>
      )}
    </section>
  );
}
