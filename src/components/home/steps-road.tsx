"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HOME_STEPS } from "./steps";

/** PC의 길. 점은 네 칸(214px + 간격 24px)의 시작점에 맞춘다 */
const ROAD = "M14 44C94 44 172 20 252 20S410 44 490 44S648 20 728 20";
const SPARK = "M0-5C.6-1.6 1.6-.6 5 0 1.6.6.6 1.6 0 5-.6 1.6-1.6.6-5 0-1.6-.6-.6-1.6 0-5Z";

/**
 * 추천에서 교재까지 이어지는 길 (home-refresh). 공부 계획 카드의 길과 같은 모양이다.
 * 화면에 들어오면 빛이 길을 따라가 별에 닿는다. 한 번만 움직이고, 움직임 줄이기를 켠 기기에서는 그림만 보인다 (globals.css의 plan-*, steps-*).
 */
export function StepsRoad() {
  const ref = useRef<HTMLElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlay(true);
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} aria-labelledby="steps-title" className="rounded-2xl bg-foreground p-5 lg:col-span-2 lg:p-6">
      <h2 id="steps-title" className="text-lg font-bold text-background lg:text-xl">
        추천에서 끝나지 않아요
      </h2>

      <svg aria-hidden viewBox="0 0 928 64" fill="none" className="plan-road steps-road mt-3 hidden w-full overflow-visible lg:block" data-play={play}>
        <mask id="steps-road-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="928" height="64">
          <path className="plan-reveal" d={ROAD} pathLength={1} stroke="#fff" strokeWidth="12" />
        </mask>
        <path d={ROAD} stroke="#334155" strokeWidth="8" strokeLinecap="round" />
        <path d={ROAD} stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 9" mask="url(#steps-road-mask)" />
        {[
          [14, 44],
          [252, 20],
          [490, 44],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="9" fill="#0f172a" stroke="#38bdf8" strokeWidth="4" />
        ))}
        <circle className="plan-light" r="5" fill="#e0f2fe" style={{ offsetPath: `path("${ROAD}")` }} />
        <circle cx="728" cy="20" r="17" fill="#0f172a" />
        <path
          className="plan-star"
          d="M728 3c2 11 5 15 16 17-11 2-14 6-16 17-2-11-5-15-16-17 11-2 14-6 16-17Z"
          fill="#38bdf8"
          stroke="#38bdf8"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {[
          [704, 4],
          [750, 38],
          [754, 6],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path className="plan-spark" d={SPARK} fill="#e0f2fe" />
          </g>
        ))}
      </svg>

      <ol
        aria-label="추천받은 뒤 이어지는 순서"
        className="steps-list mt-4 flex flex-col lg:mt-2 lg:grid lg:grid-cols-4 lg:gap-6"
        data-play={play}
      >
        {HOME_STEPS.map((step, i) => {
          const last = i === HOME_STEPS.length - 1;
          return (
            <li key={step.title} className={last ? "relative flex gap-4" : "relative flex gap-4 pb-5 lg:pb-0"}>
              {/* 휴대폰의 길: 칸마다 줄을 잇고 빛이 차례로 내려간다 */}
              {last ? null : (
                <span aria-hidden className="absolute top-3 -bottom-3 left-3 lg:hidden" style={{ "--step": i } as CSSProperties}>
                  <span className="absolute inset-y-0 -left-1 w-2 bg-slate-700" />
                  <span className="steps-line absolute inset-y-0 -left-[1.5px] border-l-[3px] border-dotted border-primary" />
                  <span className="steps-light absolute -left-[5px] size-2.5 rounded-full bg-sky-100" />
                </span>
              )}
              {last ? (
                <svg aria-hidden viewBox="0 0 32 32" className="relative size-6 shrink-0 scale-125 bg-foreground lg:hidden">
                  <path className="steps-star" d="M16 1c2 10 5 13 15 15-10 2-13 5-15 15-2-10-5-13-15-15 10-2 13-5 15-15Z" fill="#38bdf8" />
                </svg>
              ) : (
                <span aria-hidden className="relative size-6 shrink-0 rounded-full border-[5px] border-primary bg-foreground lg:hidden" />
              )}
              <div>
                <h3 className="text-base leading-6 font-bold text-background">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-balance break-keep text-slate-300">{step.desc}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
