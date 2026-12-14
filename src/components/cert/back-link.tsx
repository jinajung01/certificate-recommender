"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";

/**
 * D3 [←]. D0 [정한 자격증 정보 보기]로 들어오면 ?from=home이 붙어 D0로, 그 밖에는 D2로 돌아간다.
 * TODO(확인 필요): Day 10 D3 [←] 목적지 미정. 정해지기 전에는 들어온 화면으로 돌아간다
 */
export function BackLink() {
  const fromHome = useSearchParams().get("from") === "home";
  return <BackLinkView href={fromHome ? "/" : "/recommendations"} />;
}

export function BackLinkView({ href }: { href: string }) {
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
