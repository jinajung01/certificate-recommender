"use client";

import { ActiveButton } from "@/components/active-button";

/**
 * 시연용 조작 도구 (demo-controls, KAN-49). D1 안에만 둔다. 배포본에서도 보인다 (CLAUDE.md 4).
 * 보조 버튼 스타일로 두어 전송(주 버튼)보다 눈에 띄지 않게 한다 (design 3).
 */
export function DemoControls({
  onFill,
  failMode,
  onFailModeChange,
  notice,
}: {
  onFill: () => Promise<void>;
  failMode: boolean;
  onFailModeChange: (on: boolean) => void;
  notice: string | null;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border bg-card/60 p-2" data-testid="demo-controls">
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        <span className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 text-xs font-semibold text-muted-foreground">시연용</span>
        <ActiveButton
          variant="secondary"
          onClick={onFill}
          className="h-11 w-auto border px-3 text-sm"
        >
          예시 데이터 채우기
        </ActiveButton>
        <label className="ml-auto flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-1 text-sm text-foreground">
          <input
            type="checkbox"
            role="switch"
            aria-checked={failMode}
            checked={failMode}
            onChange={(e) => onFailModeChange(e.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden
            className="relative inline-flex h-6 w-10 items-center rounded-full border border-muted-foreground bg-secondary transition-colors peer-checked:border-accent-line peer-checked:bg-accent-line peer-focus-visible:ring-2 peer-focus-visible:ring-ring after:absolute after:left-0.5 after:size-5 after:rounded-full after:bg-card after:shadow after:transition-transform peer-checked:after:translate-x-4"
          />
          오류 Fallback 체험
        </label>
      </div>
      {notice ? (
        <p role="status" className="px-1 text-xs text-muted-foreground">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
