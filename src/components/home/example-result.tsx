import { needsCheck } from "@/lib/needs-check";
import { cn } from "@/lib/utils";
import { getCert } from "@/mocks/certs";
import { recommendByRules } from "@/mocks/recommend-rules";
import type { RecommendationInput } from "@/mocks/types";

/** 랜딩의 예시와 같은 조건 */
export const EXAMPLE_INPUT: RecommendationInput = {
  major: "경영학",
  target_job: "AI PM",
  education_level: "대학교 졸업(예정)",
  career: "없음",
  user_message: "",
};

/**
 * D0의 추천 결과 예시 (home-refresh). 문구를 따로 쓰지 않고 실제 추천 규칙의 결과를 그대로 보여 준다.
 * 내 결과로 오해하지 않게 "예시" 표시와 조건을 함께 둔다.
 */
export function ExampleResult({ className, wide = false }: { className?: string; /** PC에서 추천과 제외를 나란히 둔다 */ wide?: boolean }) {
  const { recommendations, excluded } = recommendByRules(EXAMPLE_INPUT);
  const out = excluded.find((row) => !needsCheck(row));

  return (
    <section aria-labelledby="example-title" className={cn("flex flex-col rounded-2xl border border-border bg-card p-5 lg:p-6", className)}>
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-foreground px-2.5 py-0.5 text-xs font-semibold text-background">예시</span>
        <h2 id="example-title" className="text-lg font-bold text-foreground">
          이런 결과를 받아요
        </h2>
      </div>
      <p className="mt-1.5 text-sm text-muted-foreground">경영학 전공 · 대학교 졸업 · AI PM 희망</p>

      <div className={cn("mt-3 flex flex-col gap-1", wide && "lg:grid lg:flex-1 lg:grid-cols-2 lg:gap-5")}>
        <ul className="flex flex-col" aria-label="예시로 추천된 자격증">
          {recommendations.map((row) => (
            <li key={row.cert_id} className="flex items-center justify-between gap-3 border-t border-border py-3">
              <span className="text-base font-semibold break-keep text-foreground">{getCert(row.cert_id)?.name}</span>
              <span
                className={cn(
                  "shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                  needsCheck(row) ? "border-warning text-warning-text" : "border-success text-success-text",
                )}
              >
                {needsCheck(row) ? "시행처 확인 필요" : "응시 가능"}
              </span>
            </li>
          ))}
        </ul>

        {out ? (
          <div className="rounded-xl bg-slate-200 p-4">
            <p className="text-sm font-semibold text-foreground">지금은 안 돼요: {getCert(out.cert_id)?.name}</p>
            <p className="mt-0.5 text-sm leading-relaxed break-keep text-slate-700">{out.reason}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
