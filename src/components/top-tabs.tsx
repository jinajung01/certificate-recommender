"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** 상단 탭: 홈(D0) / AI 챗봇(D1) / 내 추천(D2). 현재 탭에 밑줄 (app-shell) */
export const TABS = [
  { href: "/", label: "홈", match: (path: string) => path === "/" },
  { href: "/chat", label: "AI 챗봇", match: (path: string) => path.startsWith("/chat") },
  {
    href: "/recommendations",
    label: "내 추천",
    match: (path: string) => path.startsWith("/recommendations"),
  },
] as const;

export function TopTabs() {
  const pathname = usePathname() ?? "/";

  return (
    <nav
      aria-label="주요 화면"
      className="sticky top-0 z-10 border-b border-border bg-background"
    >
      <ul className="flex">
        {TABS.map((tab) => {
          const current = tab.match(pathname);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex h-12 items-center justify-center border-b-2 text-[15px] outline-none focus-visible:bg-secondary",
                  current
                    ? "border-accent-line font-semibold text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
