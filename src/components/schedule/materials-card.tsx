import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { EVENT_CLICK_MATERIALS, track } from "@/lib/track";
import { cn } from "@/lib/utils";
import type { Cert } from "@/mocks/types";

export const MATERIALS_LABEL = "추천 교재·강의 보기";
export const MATERIALS_PREPARING = "이 자격증에 맞는 교재·강의를 고르고 있어요.";

/**
 * D5(교재·강의)로 가는 입구 (materials-entry). 항목이 없으면 빈 화면으로 보내지 않게 버튼을 두지 않는다.
 * 버튼은 연한 하늘색 + 하늘색 테두리다. 진한 하늘색(공부 계획)·회색(보조) 버튼과 구분한다 (2026-12-29 사용자 요청).
 */
export function MaterialsCard({ cert, hasMaterials }: { cert: Cert; hasMaterials: boolean }) {
  return (
    <section aria-labelledby="materials-title" className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-foreground">
          <BookOpen className="size-5" />
        </span>
        <div>
          <h2 id="materials-title" className="text-lg leading-snug font-bold text-foreground">
            교재·강의
          </h2>
          <p className="mt-0.5 text-sm leading-relaxed break-keep text-muted-foreground">
            {hasMaterials ? "무엇으로 공부할지 골라 보세요." : MATERIALS_PREPARING}
          </p>
        </div>
      </div>
      {hasMaterials ? (
        <Link
          href={`/certs/${cert.id}/materials`}
          onClick={() => track(EVENT_CLICK_MATERIALS)}
          className={cn(buttonVariants(), appButtonClass.primary, "border border-sky-600 bg-sky-100 font-bold text-foreground hover:bg-sky-200")}
        >
          {MATERIALS_LABEL}
          <ArrowRight aria-hidden className="size-5" />
        </Link>
      ) : null}
    </section>
  );
}
