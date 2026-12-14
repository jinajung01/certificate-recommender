"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { appButtonClass } from "@/components/button-styles";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ActiveButtonProps = {
  /** 요청을 보내는 함수. Promise가 끝날 때(성공·실패)까지 버튼이 비활성으로 바뀐다 */
  onClick: (event: MouseEvent<HTMLButtonElement>) => unknown;
  children: ReactNode;
  /** 처리 중에 보일 글자. 없으면 원래 글자를 유지하고 회전 아이콘만 붙인다 */
  pendingLabel?: ReactNode;
  variant?: keyof typeof appButtonClass;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
  "aria-label"?: string;
};

/**
 * Active(중복 클릭 방지) 공통 버튼 (app-shell, CLAUDE.md 2).
 * 누른 순간부터 응답이 오거나 실패할 때까지 비활성 + 처리 중 표시.
 * 같은 렌더 안에서 빠르게 두 번 눌러도 ref 잠금으로 한 번만 실행한다.
 */
export function ActiveButton({
  onClick,
  children,
  pendingLabel,
  variant = "primary",
  disabled,
  className,
  type = "button",
  ...rest
}: ActiveButtonProps) {
  const lock = useRef(false);
  const [pending, setPending] = useState(false);

  async function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    try {
      await onClick(event);
    } catch {
      // 실패 처리는 onClick을 넘긴 화면이 맡는다. 버튼은 다시 누를 수 있게만 돌려놓는다
    } finally {
      lock.current = false;
      setPending(false);
    }
  }

  return (
    <Button
      type={type}
      variant={variant === "primary" ? "default" : "secondary"}
      className={cn(appButtonClass[variant], className)}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      data-pending={pending || undefined}
      onClick={handleClick}
      {...rest}
    >
      {pending ? <Loader2 aria-hidden className="animate-spin" /> : null}
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  );
}
