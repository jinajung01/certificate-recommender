import Link from "next/link";
import { BookOpen, ChevronLeft, PlayCircle } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { isExampleMaterial, type MaterialsSelection } from "@/lib/materials";
import { cn } from "@/lib/utils";
import type { Material } from "@/mocks/materials";
import type { Cert } from "@/mocks/types";
import { MaterialLink } from "./material-link";

/** P-10 제휴 안내 문구 (Day 10 D5). 목록이 하나라도 보이면 항상 노출 */
export const AFFILIATE_NOTICE = "이 링크로 구매하면 서비스가 수수료를 받을 수 있어요.";
export const AFFILIATE_BADGE = "제휴";
export const EXAMPLE_NOTICE = "지금은 화면을 보여 주는 예시 목록이에요. 실제 교재·강의는 고르고 있어요.";
// TODO(확인 필요): D5N 화면·문구 없음 (Day 10 D5, KAN-36). 임시 문구
export const EMPTY_TEXT = "아직 이 자격증에 연결된 교재·강의가 없어요.";

function Back({ href }: { href: string }) {
  return (
    <Link
      href={href}
      aria-label="뒤로"
      className="-ml-2 inline-flex size-11 items-center justify-center rounded-lg text-foreground outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ChevronLeft aria-hidden className="size-6" />
    </Link>
  );
}

/** 표지·썸네일 자리. 외부 이미지를 불러오지 않는다 */
// TODO(확인 필요): 실제 표지·썸네일 이미지 사용 여부 미정
function Thumb({ kind }: { kind: Material["kind"] }) {
  const Icon = kind === "book" ? BookOpen : PlayCircle;
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-md bg-secondary text-muted-foreground",
        kind === "book" ? "h-14 w-10" : "h-10 w-16",
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}

function MaterialList({ title, items }: { title: string; items: Material[] }) {
  return (
    <section aria-label={title} className="rounded-2xl border border-border bg-card p-4">
      <h2 className="text-base font-bold text-foreground">{title}</h2>
      <ul className="mt-2 flex flex-col">
        {items.map((m) => (
          <li key={m.id} className="flex items-center gap-3 border-t border-border py-3 first:border-t-0" data-material-id={m.id}>
            <Thumb kind={m.kind} />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] leading-snug font-medium text-foreground">{m.title}</p>
              {/* "제휴" 표시는 강조색을 쓰지 않는다 (P-10, CLAUDE.md 3). 위치·모양 TODO(확인 필요) */}
              {m.affiliate ? (
                <span className="mt-1 inline-block rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
                  {AFFILIATE_BADGE}
                </span>
              ) : null}
            </div>
            <MaterialLink material={m} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * D5 · 교재·강의 추천 (D5 / D5P / D5N, study-materials).
 * 구성(Day 10 D5): 제휴 안내 문구 → 뒤로 → 교재 목록 → 강의 목록
 * 정책: P-10 제휴 표시, 순서는 수수료와 분리
 */
export function MaterialsDetail({ cert, selection }: { cert: Cert; selection: MaterialsSelection }) {
  const { state, books, courses } = selection;
  const hasExample = [...books, ...courses].some(isExampleMaterial);
  const back = `/certs/${cert.id}`;

  return (
    <div className="flex flex-1 flex-col gap-4" data-screen={state}>
      {state !== "D5N" ? (
        <p className="text-sm leading-relaxed text-muted-foreground" data-testid="affiliate-notice">
          {AFFILIATE_NOTICE}
        </p>
      ) : null}
      <div className="-mt-2">
        <Back href={back} />
      </div>
      {hasExample ? (
        <p className="rounded-xl bg-secondary px-4 py-3 text-[15px] leading-relaxed break-keep text-foreground">{EXAMPLE_NOTICE}</p>
      ) : null}
      {/* Day 10 D5 구성에 제목이 없어 화면에는 보이지 않게 둔다(화면 읽기용) */}
      <h1 className="sr-only">{cert.name} 교재·강의 추천</h1>

      {state === "D5N" ? (
        <p className="text-[15px] leading-relaxed text-muted-foreground">{EMPTY_TEXT}</p>
      ) : null}
      <div className="contents lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      {books.length > 0 ? <MaterialList title="교재" items={books} /> : null}
      {courses.length > 0 ? <MaterialList title="강의" items={courses} /> : null}
      </div>
    </div>
  );
}

/** 목록에 없는 자격증 ID로 D5를 엶 */
export function MaterialsNotFound() {
  return (
    <div className="flex flex-1 flex-col gap-4" data-screen="D5-error">
      <div className="-mt-2">
        <Back href="/" />
      </div>
      {/* TODO(확인 필요): D5 Error 화면·문구 미정 (Day 10). 임시 문구 */}
      <h1 className="text-xl font-bold text-foreground">교재·강의 추천</h1>
      <p className="text-[15px] leading-relaxed text-muted-foreground">자격증을 찾을 수 없어요.</p>
      <Link href="/" className={cn(buttonVariants(), appButtonClass.primary)}>
        홈으로 가기
      </Link>
    </div>
  );
}
