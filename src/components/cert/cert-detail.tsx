"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { appButtonClass } from "@/components/button-styles";
import { ExternalLinkDialog } from "@/components/external-link-dialog";
import { ScheduleSection, StudySection } from "@/components/schedule/schedule-sections";
import { MaterialsCard } from "./materials-card";
import { ReportNotHelpful } from "./report-not-helpful";
import { StudyPlanCard } from "./study-plan-card";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { selectMaterials } from "@/lib/materials";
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
 * 구성: [←] → 이름·안내 → 요약 → 시험 일정과 비용 → 공부 계획 카드 → 교재·강의 → 공부 시작하기 → 우대 공고 → 하단 버튼
 * 교재·강의는 연결할 항목이 있을 때만 D5로 가는 버튼을 둔다 (materials-entry)
 * 정책: P-06 우대 공고 노출 (출처 있는 공고만, 외부 이동 안내, 적으면 "근거 부족")
 */
export function CertDetail({ cert, postings, back }: { cert: Cert; postings: Posting[]; back: ReactNode }) {
  // 페이지는 배포할 때 미리 그려지므로, 마감 여부는 브라우저 시각으로 계산한다
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, () => undefined);
  const now = minute === undefined ? undefined : new Date(minute * MINUTE);
  const { visible, state } = selectPostings(postings, now);

  // 공부 계획 버튼을 누른 비율의 분모
  useEffect(() => track(EVENT_VIEW_CERT_DETAIL), [cert.id]);

  const schedule = getSchedule(cert.id);

  return (
    // PC: 왼쪽 넓은 칸에 정보, 오른쪽 좁은 칸에 공부 계획 카드가 따라온다. 읽는 순서(DOM)는 휴대폰과 같다 (pc-layout)
    <div
      className="flex flex-1 flex-col gap-4 lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-x-8 lg:gap-y-5"
      data-screen={state}
    >
      <div className="-mt-2 lg:col-span-2 lg:-mb-3">{back}</div>

      <header className="lg:col-start-1">
        <p className="text-sm font-medium text-muted-foreground">
          {cert.certType} · {cert.grade}
        </p>
        <h1 className="mt-1 text-2xl leading-snug font-bold break-keep text-foreground lg:text-4xl lg:leading-tight">{cert.name}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          {state === "D3N" ? `${cert.name} 요약이에요.` : `${cert.name} 요약과 이 자격증이 도움이 되는 채용 공고를 정리했어요.`}
        </p>
      </header>

      <section aria-label={`${cert.name} 요약`} className="rounded-2xl border border-border bg-card p-4 lg:col-start-1 lg:p-6">
        <h2 className="text-lg font-bold text-foreground">응시 자격과 시험</h2>
        <dl className="mt-3 flex flex-col gap-2 text-[15px] leading-relaxed text-foreground">
          <Row label="응시자격" value={cert.eligibility} />
          <Row label="시험" value={cert.examType} />
          <Row label="합격" value={cert.passRule} />
          <Row label="직무" value={cert.jobs.join(", ")} />
          <Row label="시행" value={cert.organizer} />
        </dl>
        {/* Mock 값은 예시라 기준일·출처를 함께 둔다 (CLAUDE.md 4) */}
        <p className="mt-4 text-xs text-muted-foreground">
          출처: {cert.source} (기준일 {formatDate(cert.baseDate)})
        </p>
      </section>

      <div className="lg:col-start-1">
        <ScheduleSection cert={cert} schedule={schedule} />
      </div>

      {/* 6칸(제목부터 하단 버튼까지)에 걸쳐 두어, 왼쪽을 내리는 동안 카드가 따라온다 */}
      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-6 lg:row-start-2">
        <StudyPlanCard cert={cert} exam={nextExam(cert, schedule, now)} />
        <MaterialsCard cert={cert} hasMaterials={selectMaterials(cert.id).state !== "D5N"} />
      </div>

      <div className="lg:col-start-1">
        <StudySection schedule={schedule} />
      </div>

      <section aria-labelledby="postings-title" className="rounded-2xl border border-border bg-card p-4 lg:col-start-1 lg:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 id="postings-title" className="text-lg font-bold text-foreground">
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
      <div className="mt-auto flex flex-col gap-3 pt-4 lg:col-start-1 lg:mt-0 lg:grid lg:grid-cols-2 lg:pt-0" data-slot="d3-bottom-actions">
        <Link
          href="/recommendations"
          className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border")}
        >
          다른 자격증 보기
        </Link>
        <ReportNotHelpful certId={cert.id} />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-16 shrink-0 text-muted-foreground">{label}</dt>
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
