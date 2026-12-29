import { DirectAsk } from "@/components/home/direct-ask";
import { cn } from "@/lib/utils";

/**
 * 이미 정한 사람의 길: 자격증 이름으로 바로 묻기 (US-03, KAN-6, cert-direct-ask).
 * 같은 일을 하던 [정한 자격증 정보 보기]는 늘 정보처리기사로만 가서 뺐다 (home-refresh, 2026-12-29)
 */
export function AskCard({ className }: { className?: string }) {
  return (
    <section
      aria-labelledby="ask-title"
      className={cn("flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 lg:justify-between lg:p-6", className)}
    >
      <div>
        <h2 id="ask-title" className="text-lg font-bold text-foreground">
          이미 정한 자격증이 있나요?
        </h2>
        <p className="mt-1 text-sm leading-relaxed break-keep text-muted-foreground">
          자격증 이름을 적으면 응시 자격과 공부 계획을 볼 수 있는 화면으로 바로 가요.
        </p>
      </div>
      <DirectAsk />
    </section>
  );
}
