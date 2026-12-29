"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ActiveButton } from "@/components/active-button";
import { lookupCert } from "@/lib/cert-lookup";

/**
 * D0 하단 채팅칸: 자격증 이름으로 바로 묻기 (US-03, KAN-6, cert-direct-ask design 3).
 * 찾으면 D3(?from=home → [←]가 D0), 못 찾으면 D0에 머물며 안내. 입력은 상태에만 두고 저장하지 않는다 (P-08).
 */
export const OUT_OF_SCOPE_TEXT = "지금은 국가기술자격과 국가공인 민간자격을 다뤄요";
// TODO(확인 필요): D0E 문구 미정 (Day 10 D0, KAN-26). 임시 문구
export const NOT_FOUND_TEXT = "자격증을 찾지 못했어요. 정확한 자격증 이름으로 다시 적거나, 전공·직무로 추천받아 보세요.";
// TODO(확인 필요): 이름이 여러 개일 때 문구 미정 (KAN-24·KAN-26). 임시 문구
export const MULTIPLE_TEXT = "자격증 이름을 하나만 적어 주세요.";

type Notice = "out_of_scope" | "not_found" | "multiple" | null;

export function DirectAsk() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  // 이동이 시작되면 풀지 않는다 (이동 중 중복 방지, Active)
  const [navigating, setNavigating] = useState(false);

  async function handleSend() {
    if (navigating) return;
    const result = lookupCert(text);
    switch (result.kind) {
      case "empty":
        return;
      case "found":
        setNavigating(true);
        router.push(`/certs/${result.certId}?from=home`);
        return;
      default:
        setNotice(result.kind);
    }
  }

  function preventSubmit(event: FormEvent) {
    event.preventDefault();
  }

  return (
    <div className="flex flex-col gap-2" data-slot="d0-ask">
      {notice ? (
        <p id="d0-ask-notice" role="status" className="text-sm leading-relaxed text-muted-foreground">
          {notice === "out_of_scope" ? OUT_OF_SCOPE_TEXT : null}
          {notice === "multiple" ? MULTIPLE_TEXT : null}
          {notice === "not_found" ? (
            <>
              {NOT_FOUND_TEXT}{" "}
              <Link href="/chat" className="font-medium text-link underline underline-offset-2">
                나에게 맞는 자격증 추천받기
              </Link>
            </>
          ) : null}
        </p>
      ) : null}
      <form onSubmit={preventSubmit} className="flex gap-2">
        <label htmlFor="d0-ask" className="sr-only">
          자격증 이름으로 묻기
        </label>
        {/* 글자를 16px보다 작게 하지 않는다. 작으면 아이폰이 입력칸을 누를 때 화면을 확대해 오른쪽이 잘린다 */}
        <input
          id="d0-ask"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setNotice(null);
          }}
          aria-describedby={notice ? "d0-ask-notice" : undefined}
          placeholder="예: 정보처리기사 준비하려고요"
          autoComplete="off"
          maxLength={100}
          className="h-12 min-w-0 flex-1 rounded-xl border border-border bg-card px-4 text-base outline-none placeholder:text-muted-foreground focus-visible:border-accent-line focus-visible:ring-2 focus-visible:ring-ring/30"
        />
        <ActiveButton type="submit" onClick={handleSend} disabled={navigating} className="w-auto shrink-0 px-5">
          전송
        </ActiveButton>
      </form>
    </div>
  );
}
