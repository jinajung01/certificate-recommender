"use client";

import { useState, type ReactNode } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { appButtonClass } from "@/components/button-styles";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * 외부 이동 안내 (P-06, cert-detail-postings design 2).
 * [공고 ↗]·[접수 ↗]를 누르면 먼저 이 안내를 띄우고, 확인하면 새 창으로 연다. 닫으면 지금 화면에 남는다.
 * exam-schedule(D4 [접수 ↗])·study-materials(D5 [자세히 보기])도 이 컴포넌트를 쓴다.
 * onConfirm: [이동하기]를 눌렀을 때만 불린다 (D5 클릭 기록). [닫기]에서는 불리지 않는다.
 */
export function ExternalLinkDialog({
  href,
  children,
  className,
  "aria-label": ariaLabel,
  onOpen,
  onConfirm,
}: {
  href: string;
  /** 버튼을 눌러 안내를 열 때 불린다 */
  onOpen?: () => void;
  onConfirm?: () => void;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);

  function go() {
    onConfirm?.();
    window.open(href, "_blank", "noopener,noreferrer");
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={() => {
          onOpen?.();
          setOpen(true);
        }}
        className={cn(
          "inline-flex h-11 shrink-0 items-center rounded-lg px-2 text-[15px] font-medium text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        {children}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="max-w-[360px] gap-5 p-5">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">외부 사이트로 이동해요</DialogTitle>
            <DialogDescription className="text-[15px] leading-relaxed">
              실제 서비스에서는 새 창으로 열려요.
            </DialogDescription>
          </DialogHeader>
          {/* TODO(확인 필요): 안내 창 버튼 문구 미정 (Day 10 D3). 임시로 "이동하기"·"닫기" */}
          <div className="flex gap-2">
            <DialogClose className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "flex-1 border")}>
              닫기
            </DialogClose>
            <button type="button" onClick={go} className={cn(buttonVariants(), appButtonClass.primary, "flex-1")}>
              이동하기
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

