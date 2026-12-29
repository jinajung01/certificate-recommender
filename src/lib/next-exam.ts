import { toDisplayable } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import type { Cert, Period, Schedule, Sourced } from "@/mocks/types";

/**
 * 추천 카드의 "다음 시험" 한 줄 (study-plan-button).
 * 데이터에 있는 회차만 보여 주고, 없거나 승인 전이면 "확인 중"으로 둔다. 날짜를 추정하지 않는다 (P-05).
 */
export type NextExam =
  /** 접수할 수 있는 회차가 있음 */
  | { kind: "date"; label: string; exam: string; /** 시험 첫날 (ISO) */ examStart: string; apply?: string; baseDate: string; source: string }
  /** 상시 접수라 정해진 날짜가 없음 */
  | { kind: "always"; text: string; baseDate: string; source: string }
  /** 알고 있는 회차의 접수가 끝남. 다음 회차는 데이터에 없다 */
  | { kind: "closed" }
  | { kind: "checking" };

export const ALWAYS_OPEN = "상시 접수, 접수할 때 날짜를 골라요";
export const ALWAYS_OPEN_FIXED_DAY = "상시 접수, 시험일은 시행처가 정해요";

const period = (p: Period) => `${formatDate(p.start)}~${formatDate(p.end)}`;
/** 그날(한국 시간)이 끝났는지 */
const isOver = (isoDate: string, now: Date) => now.getTime() > Date.parse(`${isoDate}T23:59:59+09:00`);

/** now가 없으면(서버에서 미리 그릴 때) 접수가 끝났는지 따지지 않는다 */
export function nextExam(cert: Cert, schedule: Schedule | undefined, now?: Date): NextExam {
  if (schedule) {
    const always = toDisplayable(schedule.alwaysOpen);
    if (always.status === "shown") {
      const { baseDate, source } = always;
      return { kind: "always", text: schedule.alwaysOpenExam ? ALWAYS_OPEN_FIXED_DAY : ALWAYS_OPEN, baseDate, source };
    }
    const label = schedule.writtenOnly ? "시험" : `${schedule.stageLabels?.written ?? "필기"} 시험`;
    return fromRound(label, schedule.writtenExamDate, schedule.writtenApply, now);
  }
  if (cert.nextExam) {
    const sourced = <T>(value: T): Sourced<T> => ({ value, baseDate: cert.baseDate, source: cert.source, approved: true });
    return fromRound("시험", sourced(cert.nextExam.examDate), sourced(cert.nextExam.apply), now);
  }
  return { kind: "checking" };
}

function fromRound(
  label: string,
  examField: Sourced<string | Period> | undefined,
  applyField: Sourced<Period> | undefined,
  now?: Date,
): NextExam {
  const exam = toDisplayable(examField);
  if (exam.status === "checking") return { kind: "checking" };
  const apply = toDisplayable(applyField);
  const lastDay = apply.status === "shown" ? apply.value.end : typeof exam.value === "string" ? exam.value : exam.value.end;
  if (now && isOver(lastDay, now)) return { kind: "closed" };
  return {
    kind: "date",
    label,
    exam: typeof exam.value === "string" ? formatDate(exam.value) : period(exam.value),
    examStart: typeof exam.value === "string" ? exam.value : exam.value.start,
    apply: apply.status === "shown" ? period(apply.value) : undefined,
    baseDate: exam.baseDate,
    source: exam.source,
  };
}

/** 날짜를 보여 줄 수 없을 때의 한 줄 */
export function noDateText(exam: Exclude<NextExam, { kind: "date" }>): string {
  if (exam.kind === "always") {
    return exam.text === ALWAYS_OPEN_FIXED_DAY ? "상시 접수예요. 시험일은 시행처가 정해요." : "상시 접수예요. 시험일은 접수할 때 골라요.";
  }
  if (exam.kind === "closed") return "이번 회차 접수는 끝났어요. 다음 회차는 확인 중이에요.";
  return "다음 시험일은 아직 확인 중이에요.";
}
