import { toDisplayable, type Displayable } from "@/lib/catalog";
import type { PreviousRound, Schedule } from "@/mocks/types";

/**
 * 다음 일정이 공지되기 전일 때만 지난 회차를 준다 (past-schedule).
 * 다음 접수일이나 시험일이 하나라도 확인되면 지난 일정은 보여 주지 않는다.
 */
export function previousRound(schedule: Schedule | undefined): Extract<Displayable<PreviousRound>, { status: "shown" }> | null {
  if (!schedule) return null;
  const known = [schedule.writtenApply, schedule.writtenExamDate].some((f) => toDisplayable(f).status === "shown");
  const previous = toDisplayable(schedule.previousRound);
  return !known && previous.status === "shown" ? previous : null;
}

export const notAnnouncedText = (previous: PreviousRound) => `${previous.year + 1}년 일정은 아직 공지 전이에요.`;
