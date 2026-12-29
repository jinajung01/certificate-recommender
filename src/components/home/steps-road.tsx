"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { HOME_STEPS } from "./steps";

const SPARK = "M0-5C.6-1.6 1.6-.6 5 0 1.6.6.6 1.6 0 5-.6 1.6-1.6.6-5 0-1.6-.6-.6-1.6 0-5Z";

/**
 * 추천에서 교재까지 이어지는 길 (home-refresh). 공부 계획 카드의 길과 별을 세로로 놓은 모양이다.
 * 화면에 들어오면 빛이 칸마다 차례로 내려가 별에 닿고 별이 반짝인다. 한 번만 움직이고,
 * 움직임 줄이기를 켠 기기에서는 다 그려진 그림만 보인다 (globals.css의 steps-*).
 */
export function StepsRoad() {
  const ref = useRef<HTMLOListElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlay(true);
        observer.disconnect();
      },
      { threshold: 0.8 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <ol ref={ref} aria-label="추천받은 뒤 이어지는 순서" className="steps-list flex flex-col" data-play={play}>
      {HOME_STEPS.map((step, i) => {
        const last = i === HOME_STEPS.length - 1;
        return (
          <li key={step.title} className={cn("relative flex gap-4", !last && "pb-5 lg:pb-6")}>
            {last ? (
              <svg aria-hidden viewBox="0 0 32 32" className="relative size-6 shrink-0 scale-125 overflow-visible">
                <path className="steps-star" d="M16 1c2 10 5 13 15 15-10 2-13 5-15 15-2-10-5-13-15-15 10-2 13-5 15-15Z" fill="#38bdf8" />
                {[
                  [-3, 4],
                  [36, 2],
                  [33, 31],
                ].map(([x, y]) => (
                  <g key={x} transform={`translate(${x} ${y})`}>
                    <path className="steps-spark" d={SPARK} fill="#e0f2fe" />
                  </g>
                ))}
              </svg>
            ) : (
              <>
                <span aria-hidden className="absolute top-3 -bottom-2 left-3" style={{ "--step": i } as CSSProperties}>
                  <span className="absolute inset-y-0 -left-1 w-2 bg-slate-700" />
                  <span className="steps-line absolute inset-y-0 -left-[1.5px] border-l-[3px] border-dotted border-primary" />
                  <span className="steps-light absolute -left-[5px] size-2.5 rounded-full bg-sky-100" />
                </span>
                <span aria-hidden className="relative size-6 shrink-0 rounded-full border-[5px] border-primary bg-foreground" />
              </>
            )}
            <div>
              <h2 className="text-base leading-6 font-bold text-background lg:text-lg lg:leading-6">{step.title}</h2>
              <p className="mt-1 text-sm leading-relaxed break-keep text-slate-300">{step.desc}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
