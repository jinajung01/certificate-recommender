"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ChevronRight } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { CHECKING_LABEL, parseAiResponse } from "@/lib/catalog";
import { MAX_RECOMMENDATIONS, resultScreen } from "@/lib/chat-machine";
import { findAvailableWhen } from "@/lib/eligibility-timing";
import type { Conditions } from "@/lib/extract";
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
      <Link href="/chat" className={cn(buttonVariants(), appButtonClass.primary)}>
        전공·직무로 자격증 추천받기
      </Link>
    </section>
  );
}

function ResultView({ response, conditions }: { response: AiResponse; conditions: Conditions }) {
  const screen = resultScreen(response);
  const recommendations = response.recommendations.slice(0, MAX_RECOMMENDATIONS);
  const n = recommendations.length;

  return (
    <section className="flex flex-col gap-4" data-screen={screen}>
      {n > 0 ? (
        <p className="rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground">
          지금 응시할 수 있는 자격증 {n}개를 골랐어요. 제외된 자격증은 아래에서 이유와 함께 볼 수 있어요.
        </p>
      ) : (
        // TODO(확인 필요): Day 10에 D2N 문구 없음. 정해지기 전 임시 문구
        <p className="rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground">
          지금 조건으로는 응시할 수 있는 자격증이 없어요. 아래에서 제외된 이유를 확인하고, 조건을 바꿔 다시 추천받아 보세요.
        </p>
      )}

      <div className="rounded-2xl border border-border bg-card p-4">
        <h1 className="text-lg font-bold text-foreground">추천 결과</h1>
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

        {response.excluded.length > 0 ? (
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

      {n === 0 ? (
        <Link href="/chat" className={cn(buttonVariants(), appButtonClass.primary)}>
          {/* TODO(확인 필요): D2N 버튼 문구 미정 (Day 07 시나리오 A "조건 바꿔 다시 추천") */}
          조건 바꿔 다시 추천받기
        </Link>
      ) : null}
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
