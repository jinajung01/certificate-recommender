"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { appButtonClass } from "@/components/button-styles";
import { ExternalLinkDialog } from "@/components/external-link-dialog";
import { ReportNotHelpful } from "./report-not-helpful";
import { StudyPlanCard } from "./study-plan-card";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { nextExam } from "@/lib/next-exam";
import { selectPostings } from "@/lib/postings";
import { EVENT_VIEW_CERT_DETAIL, track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { POSTINGS_CHECKED_ON } from "@/mocks/postings";
import { getSchedule } from "@/mocks/schedules";
import type { Cert, Posting } from "@/mocks/types";

const MINUTE = 60_000;
const subscribeMinute = (onChange: () => void) => {
  const timer = setInterval(onChange, MINUTE);
  return () => clearInterval(timer);
};
const currentMinute = () => Math.floor(Date.now() / MINUTE);

/**
 * D3 · 자격증 상세 (D3 / D3P / D3N). Day 10 D3 노출 문구를 따른다.
 * 구성: [←] → AI 안내 → 요약 카드 → [일정·비용·공부법 보기] → 공부 계획 카드 → 우대 공고 → 하단 버튼
 * 정책: P-06 우대 공고 노출 (출처 있는 공고만, 외부 이동 안내, 적으면 "근거 부족")
 */
export function CertDetail({ cert, postings, back }: { cert: Cert; postings: Posting[]; back: ReactNode }) {
  // 페이지는 배포할 때 미리 그려지므로, 마감 여부는 브라우저 시각으로 계산한다
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, () => undefined);
  const now = minute === undefined ? undefined : new Date(minute * MINUTE);
  const { visible, state } = selectPostings(postings, now);

  // 공부 계획 버튼을 누른 비율의 분모
  useEffect(() => track(EVENT_VIEW_CERT_DETAIL), [cert.id]);

  return (
    <div className="flex flex-1 flex-col" data-screen={state}>
      <div className="-mt-2">{back}</div>

      <h1 className="sr-only">{cert.name}</h1>
      <p className="mt-2 rounded-2xl rounded-tl-sm bg-chat p-4 text-[15px] leading-relaxed text-foreground">
        {state === "D3N" ? `${cert.name} 요약이에요.` : `${cert.name} 요약과 이 자격증이 도움이 되는 채용 공고를 정리했어요.`}
      </p>

      {/* PC: 왼쪽 요약·일정, 오른쪽 공고·하단 버튼. 휴대폰에서는 contents라 묶음이 없는 것과 같다 (desktop-web) */}
      <div className="contents lg:mt-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      <div className="contents lg:block">
      <section aria-label={`${cert.name} 요약`} className="mt-4 rounded-2xl border border-border bg-card p-4 lg:mt-0 lg:p-6">
        <p className="text-lg font-bold text-foreground">{cert.name}</p>
        <dl className="mt-2 flex flex-col gap-1.5 text-[15px] leading-relaxed text-foreground">
          <dt className="sr-only">종류·등급</dt>
          <dd className="text-muted-foreground">
            {cert.certType} · {cert.grade}
          </dd>
          <Row label="시행" value={cert.organizer} />
          <Row label="응시자격" value={cert.eligibility} />
          <Row label="시험" value={cert.examType} />
          <Row label="합격" value={cert.passRule} />
          <Row label="직무" value={cert.jobs.join(", ")} />
          {cert.fee ? <Row label="응시료" value={cert.fee} /> : null}
          {cert.nextExam ? (
            <Row
              label="일정"
              value={`${cert.nextExam.round} 접수 ${formatDate(cert.nextExam.apply.start)}~${formatDate(cert.nextExam.apply.end)}, 시험 ${formatDate(cert.nextExam.examDate)}`}
            />
          ) : null}
        </dl>
        {/* Mock 값은 예시라 기준일·출처를 함께 둔다 (CLAUDE.md 4) */}
        <p className="mt-3 text-xs text-muted-foreground">
          기준일 {cert.baseDate} · 출처 {cert.source}
        </p>
      </section>

      {cert.officialUrl ? (
        // 간단 정보만 있는 자격증 (2026-12-27): 빈 D4로 보내지 않고 시행처로 안내한다
        <div className="mt-4 rounded-2xl border border-border bg-card p-4" data-slot="d3-official-site">
          <p className="text-[15px] leading-relaxed text-foreground">
            {cert.fee || cert.nextExam ? "자세한 일정과 공부법은" : "일정·비용·공부법은"} 아직 준비하고 있어요. 접수 전에 시행처에서 확인해 주세요.
          </p>
          <div className="mt-1 -ml-2">
            <ExternalLinkDialog href={cert.officialUrl} aria-label={`${cert.name} 공식 사이트 열기`}>
              공식 사이트 ↗
            </ExternalLinkDialog>
          </div>
        </div>
      ) : (
        <Link
          href={`/certs/${cert.id}/schedule`}
          className={cn(buttonVariants(), appButtonClass.primary, "mt-4")}
        >
          일정·비용·공부법 보기
        </Link>
      )}

      <StudyPlanCard cert={cert} exam={nextExam(cert, getSchedule(cert.id), now)} />

      </div>
      <div className="contents lg:block">
      <section aria-labelledby="postings-title" className="mt-6 rounded-2xl border border-border bg-card p-4 lg:mt-0 lg:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 id="postings-title" className="text-base font-bold text-foreground">
            이 자격증을 우대하는 공고
          </h2>
          {state !== "D3" ? (
            <span
              className="shrink-0 rounded-full border border-warning bg-card px-2.5 py-0.5 text-sm font-semibold text-warning-text"
              data-testid="evidence-low"
            >
              근거 부족
            </span>
          ) : null}
        </div>

        {visible.length > 0 ? (
          <ul className="mt-2 flex flex-col">
            {visible.map((p) => (
              <li key={p.id} className="flex items-center gap-2 border-t border-border py-2 first:border-t-0">
                <div className="flex-1 text-[15px] leading-relaxed">
                  <p className="text-foreground">
                    {p.job} · {p.company} · {p.career} · 마감 {formatDate(p.deadline)}
                    {p.deadlineTime ? ` ${p.deadlineTime}` : ""}
                  </p>
                  {p.benefit ? <p className="text-sm text-muted-foreground">{p.benefit}</p> : null}
                </div>
                <ExternalLinkDialog href={p.url} aria-label={`${p.company} ${p.job} 공고 원문 보기`}>
                  공고 ↗
                </ExternalLinkDialog>
              </li>
            ))}
          </ul>
        ) : (
          // TODO(확인 필요): D3N 안내 문구 미정 (Day 10에 D3N 화면 없음). 정해지기 전 임시 문구
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
            지금 접수 중인 공고 가운데 이 자격증을 우대하는 곳을 아직 찾지 못했어요.
          </p>
        )}
        {visible.length > 0 ? (
          <p className="mt-2 text-xs text-muted-foreground">
            확인일 {formatDate(POSTINGS_CHECKED_ON)} · 출처 {visible[0].source}. 지원하기 전에 공고 원문을 확인해 주세요.
          </p>
        ) : null}
      </section>

      {/* 하단 버튼: [←]와 떨어진 위치 (design 3, Day 08 관찰 P1). [도움 안 됨]도 이 영역에 둔다 (report-not-helpful) */}
      <div className="mt-auto flex flex-col gap-3 pt-8 lg:pt-4" data-slot="d3-bottom-actions">
        <Link
          href="/recommendations"
          className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border")}
        >
          다른 자격증 보기
        </Link>
        <ReportNotHelpful certId={cert.id} />
      </div>
      </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-1">
      <dt className="shrink-0 text-muted-foreground">{label}:</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** 목록에 없는 자격증 주소 (D3의 Error) */
export function CertNotFound({ back }: { back: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col" data-screen="D3-error">
      <div className="-mt-2">{back}</div>
      {/* TODO(확인 필요): D3 Error 화면·문구 미정 (Day 10). 정해지기 전 임시 문구 */}
      <h1 className="mt-2 text-xl font-bold text-foreground">자격증 정보를 찾지 못했어요</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        주소가 바뀌었거나 지금은 다루지 않는 자격증이에요.
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Link href="/recommendations" className={cn(buttonVariants(), appButtonClass.primary)}>
          내 추천으로 가기
        </Link>
        <Link href="/" className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border")}>
          홈으로 가기
        </Link>
      </div>
    </div>
  );
}
