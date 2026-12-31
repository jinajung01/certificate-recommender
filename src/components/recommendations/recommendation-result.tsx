"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Copy } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { CertTypeBadge } from "@/components/cert/cert-type-badge";
import { buttonVariants } from "@/components/ui/button";
import { useStoredResult } from "@/hooks/use-stored-result";
import { moreRecommendations } from "@/lib/ai";
import { CHECKING_LABEL } from "@/lib/catalog";
import { MAX_RECOMMENDATIONS, resultScreen } from "@/lib/chat-machine";
import { findAvailableWhen } from "@/lib/eligibility-timing";
import type { Conditions } from "@/lib/extract";
import { educationLabel, formatDate } from "@/lib/format";
import { needsCheck } from "@/lib/needs-check";
import { nextExam, type NextExam } from "@/lib/next-exam";
import { saveResult, type StoredResult } from "@/lib/session-store";
import { EVENT_CLICK_MORE_RECOMMENDATIONS, EVENT_CLICK_RECOMMENDATION, EVENT_VIEW_RECOMMENDATIONS, track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { EnglishTests } from "./english-tests";
import { getCert } from "@/mocks/certs";
import { getSchedule } from "@/mocks/schedules";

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

/**
 * D2 · 내 추천 (D2 / D2P / D2N / 결과 없음).
 * 정책: P-03 추천 기준(최대 3개, 제외는 이유와 함께) / P-09 고지
 */
export function RecommendationResult() {
  const stored = useStoredResult();

  if (stored === undefined) return null;
  if (stored === null) return <NoResult />;
  return <ResultView stored={stored} />;
}

/** 추천 결과 없이 D2에 들어옴 (D2의 Error) */
function NoResult() {
  return (
    <section className="flex flex-col gap-4" data-screen="D2-empty-session">
      {/* TODO(확인 필요): 추천 전에 [내 추천]으로 들어올 때의 화면·문구 미정 (Day 10 D0·D2: D2N으로 갈지 확정 필요) */}
      <p className="rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground">
        아직 추천 결과가 없어요. 추천받기에서 전공과 목표 직무를 알려 주시면 골라 드려요.
      </p>
      <Link href="/chat" className={cn(buttonVariants(), appButtonClass.primary, "lg:w-auto lg:self-start lg:px-8")}>
        나에게 맞는 자격증 추천받기
      </Link>
    </section>
  );
}

/** [다른 추천 더 보기]를 한 번 누를 때 더 보여 주는 개수 */
export const MORE_STEP = 3;
export const MORE_LABEL = "다른 추천 더 보기";
export const MORE_DONE = "지금 조건에 맞는 자격증을 모두 보여 드렸어요.";

function ResultView({ stored }: { stored: StoredResult }) {
  const { response, conditions } = stored;
  const screen = resultScreen(response);
  const recommendations = response.recommendations.slice(0, MAX_RECOMMENDATIONS);
  const n = recommendations.length;
  const toCheck = recommendations.filter(needsCheck).length;
  const hasExcluded = response.excluded.length > 0;
  const [now] = useState(() => new Date());

  // 처음 3개(P-03)는 그대로 두고, 이어지는 다른 자격증을 원할 때만 더 보여 준다 (more-recommendations)
  const others = useMemo(() => {
    if (response.recommendations.length === 0) return [];
    const seen = [...response.recommendations.slice(0, MAX_RECOMMENDATIONS), ...response.excluded].map((r) => r.cert_id);
    return moreRecommendations(conditions, seen);
  }, [conditions, response]);
  const more = others.slice(0, stored.moreShown ?? 0);
  const shown = [...recommendations, ...more];

  function showMore() {
    track(EVENT_CLICK_MORE_RECOMMENDATIONS);
    saveResult({ ...stored, moreShown: more.length + MORE_STEP });
  }

  // 추천에서 상세로 넘어간 비율의 분모. 누를 카드가 있는 결과만 센다
  useEffect(() => {
    if (n > 0) track(EVENT_VIEW_RECOMMENDATIONS);
  }, [n]);

  return (
    // PC: 위에 내 조건과 [결과 복사], 아래에 자격증 카드를 나란히. 읽는 순서(DOM)는 휴대폰과 같다 (pc-layout)
    <section
      className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_200px] lg:items-center lg:gap-5"
      data-screen={screen}
    >
      {n > 0 ? (
        <p className="rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground lg:col-span-2">
          {toCheck === 0
            ? `지금 응시할 수 있는 자격증 ${n}개를 골랐어요.`
            : `조건에 맞는 자격증 ${n}개를 골랐어요. "${CARD_CHECK}" 표시가 있으면 응시 자격을 먼저 확인해 주세요.`}
          {hasExcluded ? " 제외된 자격증은 아래에서 이유와 함께 볼 수 있어요." : null}
        </p>
      ) : (
        // TODO(확인 필요): Day 10에 D2N 문구 없음. 정해지기 전 임시 문구
        <p className="rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground lg:col-span-2">
          지금 조건으로는 응시할 수 있는 자격증이 없어요.{" "}
          {hasExcluded ? "아래에서 제외된 이유를 확인하고, " : null}조건을 바꿔 다시 추천받아 보세요.
        </p>
      )}

      <div className="lg:col-start-1 lg:row-start-2">
        <ConditionSummary conditions={conditions} />
      </div>

      <div className="flex flex-col gap-3 lg:col-span-2 lg:row-start-3 lg:gap-4">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-lg font-bold text-foreground lg:text-2xl">추천 결과</h1>
          <p className="text-sm text-muted-foreground">{countText(shown.length, shown.filter(needsCheck).length)}</p>
        </div>
        {n > 0 ? (
          <ul className={cn("grid gap-3 lg:gap-5", n === 2 && "lg:grid-cols-2", n === 3 && "lg:grid-cols-3")} aria-label="추천된 자격증">
            {recommendations.map((item) => (
              <RecommendationCard key={item.cert_id} item={item} now={now} />
            ))}
          </ul>
        ) : null}
        {more.length > 0 ? (
          <>
            <h2 className="mt-2 text-lg font-bold text-foreground lg:text-xl">다른 추천</h2>
            <ul className="grid gap-3 lg:grid-cols-3 lg:gap-5" aria-label="다른 추천 자격증">
              {more.map((item) => (
                <RecommendationCard key={item.cert_id} item={item} now={now} />
              ))}
            </ul>
          </>
        ) : null}
        {more.length < others.length ? (
          <button
            type="button"
            onClick={showMore}
            className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border lg:w-72 lg:self-center")}
          >
            {MORE_LABEL}
            <ChevronDown aria-hidden className="size-5" />
          </button>
        ) : null}
        {more.length > 0 && more.length === others.length ? (
          <p role="status" className="text-center text-sm leading-relaxed text-muted-foreground">
            {MORE_DONE}{" "}
            <Link href="/chat" className="font-medium text-link underline underline-offset-2">
              조건 바꿔 다시 추천받기
            </Link>
          </p>
        ) : null}
        {n === 0 && hasExcluded ? <ExcludedSection excluded={response.excluded} conditions={conditions} /> : null}
      </div>

      {n === 0 ? (
        <div className="lg:col-span-2 lg:row-start-4 lg:w-72">
          <Link href="/chat" className={cn(buttonVariants(), appButtonClass.primary)}>
            {/* TODO(확인 필요): D2N 버튼 문구 미정 (Day 07 시나리오 A "조건 바꿔 다시 추천") */}
            조건 바꿔 다시 추천받기
          </Link>
        </div>
      ) : null}

      {n > 0 && hasExcluded ? (
        <div className="lg:col-span-2 lg:row-start-4">
          <ExcludedSection excluded={response.excluded} conditions={conditions} />
        </div>
      ) : null}

      {n > 0 ? (
        <div className="lg:col-span-2 lg:row-start-5">
          <EnglishTests />
        </div>
      ) : null}

      <div className="lg:col-start-2 lg:row-start-2">
        <CopyResultButton text={resultToText(shown, response.excluded)} />
      </div>
    </section>
  );
}

/** 추천 자격증 카드. 카드 전체가 D3로 가는 링크이고, [자세히 보기]는 남색 버튼 모양이다 (detail-button) */
function RecommendationCard({ item, now }: { item: Row; now: Date }) {
  const cert = getCert(item.cert_id);
  if (!cert) return null;
  const check = needsCheck(item);
  return (
    <li>
      <Link
        href={`/certs/${cert.id}`}
        onClick={() => track(EVENT_CLICK_RECOMMENDATION)}
        className="group flex h-full flex-col rounded-2xl border border-border bg-card p-4 outline-none hover:border-accent-line focus-visible:ring-2 focus-visible:ring-ring lg:p-5"
      >
        <span className="flex flex-wrap items-center gap-1.5">
          <span
            data-testid="card-badge"
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
              check ? "border-warning text-warning-text" : "border-success text-success-text",
            )}
          >
            {check ? CARD_CHECK : CARD_AVAILABLE}
          </span>
          <CertTypeBadge cert={cert} />
        </span>
        <span className="mt-2 block text-xl leading-snug font-bold break-keep text-foreground">{cert.name}</span>
        <span className="mt-1.5 mb-3 block text-sm leading-relaxed text-muted-foreground">{item.reason}</span>
        <NextExamLine exam={nextExam(cert, getSchedule(cert.id), now)} />
        {/* 카드 전체가 링크라 버튼 모양만 둔다. 링크를 하나 더 넣으면 이벤트가 두 번 나갈 수 있다 (detail-button) */}
        <span
          data-slot="detail-cta"
          className={cn(
            appButtonClass.primary,
            "mt-4 flex items-center justify-center gap-1 bg-foreground text-background group-hover:bg-slate-700 hover:bg-slate-700 group-active:bg-slate-700",
          )}
        >
          자세히 보기
          <ChevronRight aria-hidden className="size-5 text-sky-400" />
        </span>
      </Link>
    </li>
  );
}

/** 다음 시험일. 날짜에는 기준일·출처를 함께 둔다 (P-05) */
function NextExamLine({ exam }: { exam: NextExam }) {
  return (
    <span className="mt-auto block border-t border-border pt-3 text-[15px] leading-relaxed text-foreground" data-slot="next-exam">
      {exam.kind === "date" ? (
        <>
          <span className="block font-semibold">
            다음 {exam.label} {exam.exam}
          </span>
          {exam.apply ? <span className="block text-sm">접수 {exam.apply}</span> : null}
        </>
      ) : (
        <span className="block font-semibold">
          {exam.kind === "always" ? (
            exam.text
          ) : (
            <>
              다음 시험{" "}
              <span className="text-warning-text">{exam.kind === "closed" ? NEXT_ROUND_CHECKING : CHECKING_LABEL}</span>
            </>
          )}
        </span>
      )}
      {exam.kind === "date" || exam.kind === "always" ? (
        <span className="mt-1 block text-xs text-muted-foreground">
          기준일 {formatDate(exam.baseDate)} · 출처 {exam.source}
        </span>
      ) : null}
    </span>
  );
}

/**
 * 제외된 자격증. 응시할 수 없다고 판정한 것과, 시행처 확인에 따라 응시할 수도 있는 것을 나눈다.
 * TODO(확인 필요): 제외 행을 눌렀을 때 동작 미정 (Day 10 D2). 정해지기 전에는 이동하지 않는다
 */
function ExcludedSection({ excluded, conditions }: { excluded: Row[]; conditions: Conditions }) {
  const groups = [
    { title: EXCLUDED_TITLE, rows: excluded.filter((r) => !needsCheck(r)) },
    { title: EXCLUDED_CHECK_TITLE, rows: excluded.filter(needsCheck) },
  ].filter((g) => g.rows.length > 0);

  return (
    <section aria-label="제외된 자격증" className="flex flex-col gap-5 rounded-2xl bg-slate-200 p-4 lg:p-5">
      {groups.map((group) => (
        <div key={group.title}>
          <h2 className="text-lg font-bold text-foreground">{group.title}</h2>
          <ul className={cn("mt-2 grid gap-3 lg:gap-6", group.rows.length > 1 && "lg:grid-cols-2")}>
            {group.rows.map((item) => {
              const cert = getCert(item.cert_id);
              if (!cert) return null;
              return (
                <li key={item.cert_id}>
                  <p className="text-base font-semibold text-foreground">제외: {cert.name}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate-700">{item.reason}</p>
                  <AvailableWhenLine certId={item.cert_id} conditions={conditions} />
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

export const EXCLUDED_TITLE = "지금은 안 돼요";
export const EXCLUDED_CHECK_TITLE = "확인이 더 필요해요";

// TODO(확인 필요): 시점 문구 형식("응시 가능 시점: …")과 날짜/조건 표시 방식 미정 (KAN-40)
export const AVAILABLE_WHEN_LABEL = "응시 가능 시점";

/**
 * 제외 행의 응시 가능 시점 (US-06, excluded-eligibility-timing).
 * 검수 규칙에 맞는 승인된 시점이 없으면 "확인 중"(경고 글자색, D3·D4와 같은 규칙).
 */
function AvailableWhenLine({ certId, conditions }: { certId: string; conditions: Conditions }) {
  const when = findAvailableWhen(certId, conditions);
  return (
    <p className="mt-0.5 text-sm leading-relaxed text-slate-700" data-slot="available-when">
      {AVAILABLE_WHEN_LABEL}:{" "}
      {when.kind === "known" ? when.text : <span className="font-medium text-amber-800">{CHECKING_LABEL}</span>}
    </p>
  );
}

/* ---------- AI 결과 장면 보강 (2026-12-18 사용자 요청, 13일차 과제 "AI 3장면" 기준) ---------- */
// TODO(확인 필요): Day 10 D2 화면 설계에 없는 요소(상태 배지·조건 요약·결과 복사). 화면 설계·정책서에 반영할지 기획 확인

/** 카드 배지. AI 응답에 확신도 값이 없어 점수를 지어내지 않고, 응시 가능 여부만 보여 준다 */
export const CARD_AVAILABLE = "응시 가능";
export const CARD_CHECK = "시행처 확인 필요";
export const NEXT_ROUND_CHECKING = "이번 접수는 끝났어요. 다음 회차 확인 중";

function countText(n: number, toCheck: number): string {
  if (n === 0 || toCheck === 0) return `${CARD_AVAILABLE} ${n}개`;
  const check = `확인 필요 ${toCheck}개`;
  return toCheck === n ? check : `${CARD_AVAILABLE} ${n - toCheck}개 · ${check}`;
}

export const NOT_ENTERED = "입력 안 함";

/** 핵심 3줄 요약: 추천에 쓴 내 조건 (전공 / 희망 직무 / 학력·경력). P-08 4개 항목만 */
export function summaryLines(conditions: Conditions): [string, string][] {
  const eduCareer = [conditions.education_level && educationLabel(conditions.education_level), conditions.education_detail, conditions.career].filter(Boolean).join(" · ");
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
      <dl className="mt-2 flex flex-col gap-1 text-sm lg:flex-row lg:flex-wrap lg:gap-x-8">
        {summaryLines(conditions).map(([label, value]) => (
          <div key={label} className="flex gap-3">
            <dt className="w-16 shrink-0 lg:w-auto text-muted-foreground">{label}</dt>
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
