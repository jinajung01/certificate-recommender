import Link from "next/link";
import { appButtonClass } from "@/components/button-styles";
import { DirectAsk } from "@/components/home/direct-ask";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// TODO(확인 필요): [정한 자격증 정보 보기]로 열 자격증을 고르는 방법 미정. 임시로 정보처리기사(Day 07 시나리오 C)
const DECIDED_CERT_ID = "info-processing-engineer";

/** 이미 정한 사람의 길: 자격증 이름으로 바로 묻기 (US-03, KAN-6, cert-direct-ask) */
export function AskCard({ className }: { className?: string }) {
  return (
    <section aria-labelledby="ask-title" className={cn("flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 lg:p-6", className)}>
      <div>
        <h2 id="ask-title" className="text-lg font-bold text-foreground">
          이미 정한 자격증이 있나요?
        </h2>
        <p className="mt-1 text-sm leading-relaxed break-keep text-muted-foreground">이름을 적으면 그 자격증으로 바로 가요.</p>
      </div>
      <DirectAsk />
      <Link
        href={`/certs/${DECIDED_CERT_ID}?from=home`}
        className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary)}
      >
        정한 자격증 정보 보기
      </Link>
    </section>
  );
}
