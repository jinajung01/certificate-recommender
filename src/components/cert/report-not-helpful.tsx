"use client";

import { useEffect, useRef, useState } from "react";
import { ActiveButton } from "@/components/active-button";
import { appButtonClass } from "@/components/button-styles";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { buttonVariants } from "@/components/ui/button";
import { FEEDBACK_REASONS, reportFeedback, type FeedbackReason } from "@/lib/feedback";
import { cn } from "@/lib/utils";
import type { CertId } from "@/mocks/types";

// TODO(확인 필요): 감사 안내 1.5초의 근거 미정 (Day 10 D3)
export const THANKS_MS = 1500;
export const THANKS_TEXT = "알려주셔서 고마워요. 운영자가 확인할게요.";

/**
 * D3 [도움 안 됨] → D3-1 신고 사유 → D3-2 감사 안내 (US-07, P-11).
 * 보조 버튼으로 두어 실수로 누르기 어렵게 한다 (design 4). 위치는 D3 하단 버튼 영역 (Day 08 관찰 P1).
 */
export function ReportNotHelpful({ certId }: { certId: CertId }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"reason" | "thanks">("reason");
  const [submitting, setSubmitting] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    if (step !== "thanks") return;
    const timer = setTimeout(() => setOpen(false), THANKS_MS);
    return () => clearTimeout(timer);
  }, [step]);

  function openDialog() {
    lock.current = false;
    setSubmitting(false);
    setStep("reason");
    setOpen(true);
  }

  async function choose(reason: FeedbackReason) {
    // 세 사유 버튼이 잠금 하나를 같이 쓴다: 다른 사유를 연달아 눌러도 한 건만 기록 (design 3)
    if (lock.current) return;
    lock.current = true;
    setSubmitting(true);
    try {
      await reportFeedback({ certId, reason });
      setStep("thanks");
    } catch {
      // TODO(확인 필요): 신고 기록 실패 시 안내 미정. 지금은 다시 고를 수 있게만 돌려놓는다
      lock.current = false;
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "border")}
      >
        도움 안 됨
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false} className="max-w-[360px] gap-4 p-5">
          {step === "reason" ? (
            <>
              <DialogTitle className="text-lg font-bold">어떤 점이 아쉬웠나요?</DialogTitle>
              <DialogDescription className="sr-only">사유를 고르면 운영자에게 전달돼요.</DialogDescription>
              <div className="flex flex-col gap-2" role="group" aria-label="신고 사유">
                {FEEDBACK_REASONS.map((reason) => (
                  <ActiveButton
                    key={reason}
                    variant="secondary"
                    disabled={submitting || step !== "reason"}
                    onClick={() => choose(reason)}
                    className="border text-[15px]"
                  >
                    {reason}
                  </ActiveButton>
                ))}
              </div>
              {/* TODO(확인 필요): 팝업 닫기 버튼 문구 미정 (Day 10 D3-1) */}
              <DialogClose className="h-11 rounded-lg text-[15px] font-medium text-muted-foreground outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring">
                닫기
              </DialogClose>
            </>
          ) : (
            <>
              <DialogTitle className="sr-only">신고 접수</DialogTitle>
              <DialogDescription role="status" className="py-2 text-center text-base leading-relaxed text-foreground">
                {THANKS_TEXT}
              </DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
