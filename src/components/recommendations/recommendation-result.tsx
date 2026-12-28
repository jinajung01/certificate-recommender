"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ChevronRight, Copy } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { CHECKING_LABEL, parseAiResponse } from "@/lib/catalog";
import { MAX_RECOMMENDATIONS, resultScreen } from "@/lib/chat-machine";
import { findAvailableWhen } from "@/lib/eligibility-timing";
import type { Conditions } from "@/lib/extract";
import { educationLabel } from "@/lib/format";
import { readResultRaw, subscribeResult, type StoredResult } from "@/lib/session-store";
import { cn } from "@/lib/utils";
import { getCert } from "@/mocks/certs";
import type { AiResponse } from "@/mocks/types";

/** P-09 고지 문구. AI 응답이 아니라 화면이 고정으로 붙인다 */
export const DISCLAIMER = "입력하신 학력·경력으로 판단한 결과예요. 최종 응시 자격은 시행처에서 확인해 주세요.";

/** 고지 문구 (P-09, 미노출 시 출시 불가). D2 레이아웃에 고정으로 넣는다 */
export function Disclaimer() {
  return (
    <p className="rounded-xl border border-border bg-card px-4 py-3 text-sm leading-relaxed text-muted-foreground" data-testid="disclaimer">
      {DISCLAIMER}
    </p>
  );
}

function useStoredResult(): StoredResult | null | undefined {
  // 서버 렌더에서는 undefined(아직 모름), 브라우저에서는 저장된 값 또는 null(없음)
  const raw = useSyncExternalStore(subscribeResult, readResultRaw, () => undefined);
  return useMemo(() => {
    if (raw === undefined) return undefined;
    if (raw === null) return null;
    try {
      const stored = JSON.parse(raw) as StoredResult;
      const parsed = parseAiResponse(stored.response);
      if (!parsed.ok || parsed.response.status !== "recommended") return null;
      return { conditions: stored.conditions ?? {}, response: parsed.response };
    } catch {
      return null;
    }
  }, [raw]);
}

/**
 * D2 · 내 추천 (D2 / D2P / D2N / 결과 없음).
 * 정책: P-03 추천 기준(최대 3개, 제외는 이유와 함께) / P-09 고지
 */
export function RecommendationResult() {
  const stored = useStoredResult();

  if (stored === undefined) return null;
  if (stored === null) return <NoResult />;
  return <ResultView response={stored.response} conditions={stored.conditions} />;
}

/** 추천 결과 없이 D2에 들어옴 (D2의 Error) */
function NoResult() {
  return (
    <section className="flex flex-col gap-4" data-screen="D2-empty-session">
      {/* TODO(확인 필요): 추천 전에 [내 추천]으로 들어올 때의 화면·문구 미정 (Day 10 D0·D2: D2N으로 갈지 확정 필요) */}
      <p className="rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground">
        아직 추천 결과가 없어요. AI 챗봇에 전공과 목표 직무를 알려 주시면 골라 드려요.
      </p>
      <Link href="/chat" className={cn(buttonVariants(), appButtonClass.primary, "lg:w-auto lg:self-start lg:px-8")}>
        전공·직무로 자격증 추천받기
      </Link>
    </section>
  );
}

function ResultView({ response, conditions }: { response: AiResponse; conditions: Conditions }) {
  const screen = resultScreen(response);
  const recommendations = response.recommendations.slice(0, MAX_RECOMMENDATIONS);
  const n = recommendations.length;
  const hasExcluded = response.excluded.length > 0;

  return (
    // PC: 왼쪽에 추천 결과, 오른쪽에 내 조건과 버튼. 읽는 순서(DOM)는 휴대폰과 같다 (desktop-web)
    <section
      className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_auto_1fr] lg:items-start lg:gap-x-6"
      data-screen={screen}
    >
      {n > 0 ? (
        <p className="rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground lg:col-span-2">
          지금 응시할 수 있는 자격증 {n}개를 골랐어요.
          {hasExcluded ? " 제외된 자격증은 아래에서 이유와 함께 볼 수 있어요." : null}
        </p>
      ) : (
        // TODO(확인 필요): Day 10에 D2N 문구 없음. 정해지기 전 임시 문구
        <p className="rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground lg:col-span-2">
          지금 조건으로는 응시할 수 있는 자격증이 없어요.{" "}
          {hasExcluded ? "아래에서 제외된 이유를 확인하고, " : null}조건을 바꿔 다시 추천받아 보세요.
        </p>
      )}

      <ConditionSummary conditions={conditions} />

      <div className="rounded-2xl border border-border bg-card p-4 lg:col-start-1 lg:row-span-2 lg:row-start-2 lg:p-6">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-lg font-bold text-foreground">추천 결과</h1>
          <StatusBadge recommendations={recommendations} />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">응시 가능한 자격증 {n}개</p>

        {n > 0 ? (
          <ul className="mt-3 flex flex-col">
            {recommendations.map((item) => {
              const cert = getCert(item.cert_id);
              if (!cert) return null;
              return (
                <li key={item.cert_id} className="border-t border-border first:border-t-0">
                  <Link
                    href={`/certs/${cert.id}`}
                    className="-mx-2 flex items-center gap-2 rounded-lg px-2 py-3 outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex-1">
                      <span className="block text-base font-semibold text-foreground">{cert.name}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{item.reason}</span>
                    </span>
                    <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : null}

        {hasExcluded ? (
          <>
            <hr className="my-3 border-border" />
            {/* TODO(확인 필요): 제외 행을 눌렀을 때 동작 미정 (Day 10 D2). 정해지기 전에는 이동하지 않는다 */}
            <ul className="flex flex-col gap-3" aria-label="제외된 자격증">
              {response.excluded.map((item) => {
                const cert = getCert(item.cert_id);
                if (!cert) return null;
                return (
                  <li key={item.cert_id}>
                    <p className="text-[15px] font-medium text-muted-foreground">제외: {cert.name}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{item.reason}</p>
                    <AvailableWhenLine certId={item.cert_id} conditions={conditions} />
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 lg:col-start-2">
      <CopyResultButton text={resultToText(recommendations, response.excluded)} />

      {n === 0 ? (
        <Link href="/chat" className={cn(buttonVariants(), appButtonClass.primary)}>
          {/* TODO(확인 필요): D2N 버튼 문구 미정 (Day 07 시나리오 A "조건 바꿔 다시 추천") */}
          조건 바꿔 다시 추천받기
        </Link>
      ) : null}
      </div>
    </section>
  );
}

// TODO(확인 필요): 시점 문구 형식("응시 가능 시점: …")과 날짜/조건 표시 방식 미정 (KAN-40)
export const AVAILABLE_WHEN_LABEL = "응시 가능 시점";

/**
 * 제외 행의 응시 가능 시점 (US-06, excluded-eligibility-timing).
 * 검수 규칙에 맞는 승인된 시점이 없으면 "확인 중"(경고 글자색, D3·D4와 같은 규칙).
 */
function AvailableWhenLine({ certId, conditions }: { certId: string; conditions: Conditions }) {
  const when = findAvailableWhen(certId, conditions);
  return (
    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground" data-slot="available-when">
      {AVAILABLE_WHEN_LABEL}:{" "}
      {when.kind === "known" ? when.text : <span className="font-medium text-warning-text">{CHECKING_LABEL}</span>}
    </p>
  );
}

/* ---------- AI 결과 장면 보강 (2026-12-18 사용자 요청, 13일차 과제 "AI 3장면" 기준) ---------- */
// TODO(확인 필요): Day 10 D2 화면 설계에 없는 요소(상태 배지·조건 요약·결과 복사). 화면 설계·정책서에 반영할지 기획 확인

/** 상태 배지. AI 응답에 확신도 값이 없어 점수를 지어내지 않고, 응시 가능 여부만 보여 준다 */
export const BADGE_AVAILABLE = "응시 자격 확인됨";
export const BADGE_CHECK = "일부 확인 필요";
export const BADGE_NONE = "응시 가능 없음";

/** 추천 이유가 시행처 확인을 안내하면(관련 학과·경력 인정) "확인됨"이라고 하지 않는다 */
function badgeText(recommendations: Row[]): string {
  if (recommendations.length === 0) return BADGE_NONE;
  return recommendations.some((r) => r.reason.includes("시행처에서")) ? BADGE_CHECK : BADGE_AVAILABLE;
}

function StatusBadge({ recommendations }: { recommendations: Row[] }) {
  const text = badgeText(recommendations);
  return (
    <span
      data-testid="status-badge"
      className={cn(
        "shrink-0 rounded-full border bg-card px-2.5 py-0.5 text-xs font-semibold",
        text === BADGE_AVAILABLE ? "border-success text-success-text" : "border-warning text-warning-text",
      )}
    >
      {text}
    </span>
  );
}

export const NOT_ENTERED = "입력 안 함";

/** 핵심 3줄 요약: 추천에 쓴 내 조건 (전공 / 희망 직무 / 학력·경력). P-08 4개 항목만 */
export function summaryLines(conditions: Conditions): [string, string][] {
  const eduCareer = [conditions.education_level && educationLabel(conditions.education_level), conditions.career].filter(Boolean).join(" · ");
  return [
    ["전공", conditions.major || NOT_ENTERED],
    ["희망 직무", conditions.target_job || NOT_ENTERED],
    ["학력·경력", eduCareer || NOT_ENTERED],
  ];
}

function ConditionSummary({ conditions }: { conditions: Conditions }) {
  return (
    <section aria-label="추천에 쓴 내 조건" className="rounded-2xl border border-border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">이 조건으로 골랐어요</h2>
      <dl className="mt-2 flex flex-col gap-1 text-sm">
        {summaryLines(conditions).map(([label, value]) => (
          <div key={label} className="flex gap-3">
            <dt className="w-16 shrink-0 text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type Row = { cert_id: string; reason: string };

/** [결과 복사]로 클립보드에 넣는 글. 고지 문구(P-09)를 항상 붙인다 */
export function resultToText(recommendations: Row[], excluded: Row[]): string {
  const name = (id: string) => getCert(id)?.name;
  const lines = ["[자격핏 추천 결과]"];
  recommendations.forEach((r, i) => {
    if (name(r.cert_id)) lines.push(`${i + 1}. ${name(r.cert_id)} - ${r.reason}`);
  });
  if (recommendations.length === 0) lines.push("지금 조건으로 응시할 수 있는 자격증이 없어요.");
  for (const e of excluded) if (name(e.cert_id)) lines.push(`제외: ${name(e.cert_id)} - ${e.reason}`);
  lines.push("", DISCLAIMER);
  return lines.join("\n");
}

export const COPY_DONE = "추천 결과를 복사했어요";
export const COPY_FAILED = "복사하지 못했어요. 다시 눌러 주세요.";
export const TOAST_MS = 2000;

/** 클립보드 API가 막힌 브라우저(권한·내장 브라우저)에서는 예전 방식(execCommand)으로 한 번 더 시도한다 */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = typeof document.execCommand === "function" && document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

function CopyResultButton({ text }: { text: string }) {
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    setToast((await copyText(text)) ? COPY_DONE : COPY_FAILED);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), TOAST_MS);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border")}
      >
        <Copy aria-hidden className="size-4" />
        결과 복사
      </button>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {toast ? (
          <p role="status" className="rounded-xl bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-lg">
            {toast}
          </p>
        ) : null}
      </div>
    </>
  );
}
