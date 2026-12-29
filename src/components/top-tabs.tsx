"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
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

/** 밑줄이 옆 탭으로 가는 시간. 화면 이동은 기다리지 않고 밑줄만 뒤따라 움직인다 */
const SLIDE_MS = 250;
const FADE_MS = 150;

/**
 * 현재 탭이 바뀌면 밑줄이 이전 탭 자리에서 새 탭으로 미끄러진다.
 * 탭이 아닌 화면(상세·공부 계획·교재)으로 가거나 돌아올 때는 갈 곳이 없으므로 제자리에서 흐려지고 나타난다.
 * 밑줄은 늘 새 탭 안에 있고 움직임만 덧입히므로, 움직임 줄이기를 켠 기기에서는 바로 바뀐다.
 */
function useSlidingUnderline(currentIndex: number) {
  const underlines = useRef<(HTMLSpanElement | null)[]>([]);
  const previousIndex = useRef(currentIndex);

  useLayoutEffect(() => {
    const from = underlines.current[previousIndex.current];
    const to = underlines.current[currentIndex];
    if (previousIndex.current === currentIndex) return;
    previousIndex.current = currentIndex;

    // 움직이는 도중에 다른 탭을 눌러도 지금 보이는 자리에서 이어지도록, 멈추기 전에 자리를 잰다
    const start = from?.getBoundingClientRect();
    for (const line of underlines.current) line?.getAnimations?.().forEach((a) => a.cancel());

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (from && !to) {
      from.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, easing: "ease-out" });
    } else if (to && !from) {
      to.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: "ease-out" });
    } else if (to && start) {
      const end = to.getBoundingClientRect();
      if (!end.width) return;
      to.animate?.(
        [
          { transform: `translateX(${start.left - end.left}px) scaleX(${start.width / end.width})` },
          { transform: "none" },
        ],
        { duration: SLIDE_MS, easing: "cubic-bezier(0.3, 0, 0.1, 1)" },
      );
    }
  }, [currentIndex]);

  return underlines;
}

export function TopTabs() {
  const pathname = usePathname() ?? "/";
  const underlines = useSlidingUnderline(TABS.findIndex((tab) => tab.match(pathname)));

  return (
    <nav
      aria-label="주요 화면"
      className="flex-1"
    >
      <ul className="flex">
        {TABS.map((tab, index) => {
          const current = tab.match(pathname);
          return (
            <li key={tab.href} className="flex-1 lg:flex-none">
              <Link
                href={tab.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative flex h-12 items-center justify-center border-b-2 border-transparent text-[15px] transition-colors duration-200 outline-none motion-reduce:transition-none focus-visible:bg-secondary lg:h-16 lg:px-5",
                  current
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
                <span
                  ref={(line) => {
                    underlines.current[index] = line;
                  }}
                  aria-hidden="true"
                  data-underline
                  className={cn(
                    "pointer-events-none absolute inset-x-0 -bottom-0.5 h-0.5 origin-left bg-accent-line",
                    !current && "opacity-0",
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
