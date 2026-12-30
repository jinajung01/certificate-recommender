/**
 * AI 추천 하루 10회 제한 (P-07). 브라우저(localStorage) 기준, 매일 00:00(KST)에 초기화.
 * 저장하는 값은 날짜와 횟수뿐이다 (P-08).
 * localStorage를 쓰는 이유: 탭을 닫았다 열어도 "하루" 기준이 유지되어야 하기 때문 (design 5)
 */
export const DAILY_LIMIT = 10;
/**
 * 지금은 제한을 끈다 (2026-12-30 사용자 결정). 추천이 Mock이라 호출 비용이 없기 때문이다.
 * 실제 AI를 연결할 때 true로 바꾸면 하루 10회 제한이 그대로 다시 켜진다.
 * 횟수는 꺼져 있어도 계속 세고, 막지만 않는다.
 */
export const DAILY_LIMIT_ENABLED: boolean = false;
export const USAGE_STORAGE_KEY = "cert-recommender.dailyUsage";

type Usage = { date: string; count: number };

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 기기 시간대와 상관없이 한국 날짜(YYYY-MM-DD)를 돌려준다 */
export function kstDate(now: Date = new Date()): string {
  return new Date(now.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function read(now: Date): Usage {
  const today = kstDate(now);
  const raw = storage()?.getItem(USAGE_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<Usage>;
      if (parsed.date === today && typeof parsed.count === "number") {
        return { date: today, count: parsed.count };
      }
    } catch {
      // 깨진 값은 오늘 0회로 본다
    }
  }
  return { date: today, count: 0 };
}

export function getUsageCount(now: Date = new Date()): number {
  return read(now).count;
}

export function canRecommend(now: Date = new Date(), enabled: boolean = DAILY_LIMIT_ENABLED): boolean {
  return !enabled || read(now).count < DAILY_LIMIT;
}

/** D2 추천 결과가 나왔을 때만 부른다. D1-1·범위 밖·실패는 세지 않는다 */
export function recordRecommendation(now: Date = new Date()): number {
  const usage = read(now);
  const next: Usage = { date: usage.date, count: usage.count + 1 };
  storage()?.setItem(USAGE_STORAGE_KEY, JSON.stringify(next));
  return next.count;
}
