import type { Period } from "@/mocks/types";

const DAY = 86_400_000;
const KST = 9 * 3_600_000;

/** 한국 날짜로 며칠 남았는지. 오늘이면 0, 지났으면 음수 */
export function daysUntil(isoDate: string, now: Date): number {
  return Date.parse(`${isoDate}T00:00:00Z`) / DAY - Math.floor((now.getTime() + KST) / DAY);
}

/** 시작 전이면 "D-12", 시작한 날부터 마지막 날까지는 during(하루짜리면 "D-Day"), 지나면 "끝났어요" */
export function dDay(when: string | Period, now: Date, during: string): string {
  const { start, end } = typeof when === "string" ? { start: when, end: when } : when;
  const left = daysUntil(start, now);
  if (left > 0) return `D-${left}`;
  if (daysUntil(end, now) < 0) return "끝났어요";
  return start === end ? "D-Day" : during;
}
