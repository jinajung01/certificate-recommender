"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { ActiveButton } from "@/components/active-button";
import { appButtonClass } from "@/components/button-styles";
import { ExternalLinkDialog } from "@/components/external-link-dialog";
import { buttonVariants } from "@/components/ui/button";
import { useChat } from "@/hooks/use-chat";
import type { MockBehavior } from "@/lib/ai";
import {
  DELAY_HELP_TEXT,
  DELAY_REASON_TEXT,
  EXAMPLE_HELP_TEXT,
  EXAMPLE_LABEL,
  EXAMPLE_MESSAGES,
  FALLBACK_HELP_TEXT,
  FALLBACK_LINK_TEXT,
  INPUT_PLACEHOLDER,
  QNET_URL,
  type ChatMessage,
} from "@/lib/chat-machine";
import { educationLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { demoScenarios, scenarioToText } from "@/mocks/demo";
import { DemoControls } from "./demo-controls";

type ChatScreenProps = {
  /** 테스트에서 Mock 동작을 직접 정할 때 쓴다. 없으면 [오류 Fallback 체험] 토글을 따른다 */
  getBehavior?: () => MockBehavior;
  /** 시연용 [예시 데이터 채우기]·[오류 Fallback 체험]을 보일지 (D1에서만 켠다, demo-controls) */
  demo?: boolean;
};

// TODO(확인 필요): 입력칸에 글이 있을 때 덮어쓰기 확인 여부 미정. 정해지기 전에는 지우지 않고 안내만 한다 (임시 문구)
const KEEP_TEXT_NOTICE = "입력칸에 쓴 글이 있어 예시를 채우지 않았어요. 입력칸을 비우고 다시 눌러 주세요.";

/**
 * D1L 처리 단계 안내 (2026-12-14 사용자 요청). 기다리는 동안 지금 무엇을 하는지 보여 준다.
 * 실제 AI 처리 순서를 그대로 재는 값이 아니라, 지난 시간에 따라 바꿔 보여 주는 안내다.
 * TODO(확인 필요): Day 10 D1L에 없는 문구. 화면 설계에 반영할지 기획 확인
 */
export const LOADING_STEPS = [
  { afterMs: 0, text: "입력한 전공·학력·경력을 정리하고 있어요" },
  { afterMs: 1000, text: "지금 응시할 수 있는 자격증인지 확인하고 있어요" },
  { afterMs: 2500, text: "추천 이유를 쓰고 있어요" },
] as const;
export const LOADING_HINT = "보통 몇 초 안에 끝나요. 5초가 지나면 다시 시도할 수 있게 알려 드려요.";

function LoadingBubble({ onCancel }: { onCancel: () => void }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timers = LOADING_STEPS.slice(1).map((s, i) => setTimeout(() => setStep(i + 1), s.afterMs));
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <li className="flex justify-start" data-testid="chat-loading">
      <div className="flex max-w-[85%] flex-col gap-2 rounded-2xl rounded-tl-sm bg-chat px-4 py-3">
        <div className="flex items-center gap-2">
          <span aria-hidden className="flex shrink-0 gap-1">
            <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
            <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
            <span className="size-2 animate-bounce rounded-full bg-muted-foreground" />
          </span>
          <p className="text-[15px] leading-relaxed text-foreground" data-testid="loading-step">
            {LOADING_STEPS[step].text}
          </p>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{LOADING_HINT}</p>
        {/* [취소] (2026-12-18 사용자 요청, 13일차 "AI 대기" 기준). TODO(확인 필요): Day 10 D1L에 없는 버튼 */}
        <button
          type="button"
          onClick={onCancel}
          className="h-11 self-start rounded-lg px-2 text-sm font-medium text-link underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          취소
        </button>
      </div>
    </li>
  );
}

/**
 * D1 · AI 챗봇 (D1 / D1-1 추가 질문 / D1L 로딩 / D1-2 지연 안내).
 * 정책: P-02 범위 / P-03 추천 기준 / P-04 학력 질문 / P-07 하루 10회 / P-08 개인정보 / P-12 실패 안내
 */
export function ChatScreen({ getBehavior, demo = false }: ChatScreenProps) {
  // [오류 Fallback 체험]: 기본값 꺼짐, 새로고침하면 꺼진다 (demo-controls design 1)
  const [failMode, setFailMode] = useState(false);
  const failModeRef = useRef(false);
  const readBehavior = useCallback(
    (): MockBehavior => getBehavior?.() ?? (failModeRef.current ? "hang" : "normal"),
    [getBehavior],
  );
  const { state, send, choose, retry, cancel } = useChat({ getBehavior: readBehavior });
  const [text, setText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const nextScenario = useRef(0);
  const lastFilled = useRef<string | null>(null);
  const listEnd = useRef<HTMLDivElement>(null);
  const loading = state.phase === "loading";
  // 예시는 대화를 시작하기 전에만 보인다 (chat-example-tap)
  const showExamples = state.messages.length === 1;
  const lastQuestionId = [...state.messages].reverse().find((m) => m.role === "ai" && m.kind === "question")?.id;

  useEffect(() => {
    listEnd.current?.scrollIntoView?.({ block: "end" });
  }, [state.messages.length, loading]);

  async function handleSend() {
    const result = send(text);
    // 실제로 보냈을 때만 입력칸을 비운다. 10회 초과로 막히면 그대로 둔다 (P-07)
    if (result.accepted) setText("");
    await result.done;
  }

  async function handleFill() {
    // 사용자가 직접 쓴 글은 지우지 않는다. 직전에 채운 예시는 다음 예시로 바꾼다
    if (text.trim() && text !== lastFilled.current) {
      setNotice(KEEP_TEXT_NOTICE);
      return;
    }
    // TODO(확인 필요): 시나리오 고르는 방식 미정 (차례대로 / 목록 선택). 지금은 차례대로 바뀐다
    const scenario = demoScenarios[nextScenario.current % demoScenarios.length];
    nextScenario.current += 1;
    const filled = scenarioToText(scenario);
    lastFilled.current = filled;
    setText(filled);
    setNotice(null);
    // 채우는 동안 잠깐 비활성 (Active). 빠르게 두 번 눌러도 하나만 채운다
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  function handleCancel() {
    const sent = cancel();
    // 입력칸에 새로 쓴 글이 있으면 덮지 않는다
    if (!text.trim()) setText(sent);
  }

  function handleFailMode(on: boolean) {
    failModeRef.current = on;
    setFailMode(on);
  }

  function preventSubmit(event: FormEvent) {
    event.preventDefault();
  }

  return (
    <div className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-[760px]">
      <h1 className="sr-only">추천받기</h1>

      <ol className="flex flex-col gap-3" aria-live="polite">
        {state.messages.map((message) => (
          <li key={message.id} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
            <MessageBubble
              message={message}
              showOptions={state.phase === "needMoreInfo" && message.id === lastQuestionId}
              busy={loading}
              onChoose={(option) => choose(option).done}
              onRetry={retry}
            />
          </li>
        ))}
        {loading ? <LoadingBubble onCancel={handleCancel} /> : null}
      </ol>
      <div ref={listEnd} />

      <div className="sticky bottom-0 mt-auto flex flex-col gap-2 bg-background pt-6 pb-1">
      {demo ? (
        <DemoControls onFill={handleFill} failMode={failMode} onFailModeChange={handleFailMode} notice={notice} />
      ) : null}
      {showExamples ? <ExampleMessages onSend={(example) => send(example).done} /> : null}
      <form onSubmit={preventSubmit} className="flex gap-2">
        <label htmlFor="chat-input" className="sr-only">
          전공과 목표 직무 입력
        </label>
        {/* 글자를 16px보다 작게 하지 않는다. 작으면 아이폰이 입력칸을 누를 때 화면을 확대해 오른쪽이 잘린다 */}
        <input
          id="chat-input"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setNotice(null);
          }}
          placeholder={INPUT_PLACEHOLDER}
          autoComplete="off"
          maxLength={200}
          className="h-12 min-w-0 flex-1 rounded-xl border border-border bg-card px-4 text-base outline-none placeholder:text-muted-foreground focus-visible:border-accent-line focus-visible:ring-2 focus-visible:ring-ring/30"
        />
        <ActiveButton
          type="submit"
          onClick={handleSend}
          disabled={loading || !text.trim()}
          className="w-auto shrink-0 px-5"
        >
          전송
        </ActiveButton>
      </form>
      </div>
    </div>
  );
}

/** 누르면 그 문장이 그대로 보내지는 예시. 직접 쓰는 입력칸보다 눈에 덜 띄게 둔다 */
function ExampleMessages({ onSend }: { onSend: (example: string) => Promise<void> }) {
  return (
    <div role="group" aria-labelledby="chat-examples" className="flex flex-col gap-2 pb-2">
      <p id="chat-examples" className="text-sm font-medium text-foreground">
        {EXAMPLE_LABEL}
      </p>
      <p className="text-xs leading-relaxed text-muted-foreground">{EXAMPLE_HELP_TEXT}</p>
      <div className="flex flex-col items-start gap-2">
        {EXAMPLE_MESSAGES.map((example) => (
          <ActiveButton
            key={example}
            variant="secondary"
            onClick={() => onSend(example)}
            className="h-auto min-h-11 w-auto max-w-full px-3 py-2 text-left text-sm font-normal break-keep whitespace-normal"
          >
            {example}
          </ActiveButton>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  showOptions,
  busy,
  onChoose,
  onRetry,
}: {
  message: ChatMessage;
  showOptions: boolean;
  busy: boolean;
  onChoose: (option: string) => Promise<void>;
  onRetry: () => Promise<void>;
}) {
  if (message.role === "user") {
    return (
      <p className="max-w-[80%] rounded-2xl rounded-tr-sm border border-border bg-card px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground">
        {educationLabel(message.text)}
      </p>
    );
  }

  const bubble = "max-w-[90%] rounded-2xl rounded-tl-sm bg-chat px-4 py-3 text-[15px] leading-relaxed text-foreground";

  if (message.kind === "question") {
    return (
      <div className={cn(bubble, "flex flex-col gap-3")}>
        <p className="whitespace-pre-line">{message.question.text}</p>
        {showOptions && message.question.options.length > 0 ? (
          <div className="flex flex-col gap-2" role="group" aria-label="선택지">
            {message.question.options.map((option) => (
              <ActiveButton
                key={option}
                variant="secondary"
                disabled={busy}
                onClick={() => onChoose(option)}
                className="h-11 bg-card text-[15px]"
              >
                {educationLabel(option)}
              </ActiveButton>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  if (message.kind === "delay") {
    return (
      <div className={cn(bubble, "flex flex-col gap-3")} role="alert">
        <p>{message.text}</p>
        <p className="text-sm leading-relaxed text-muted-foreground" data-testid="delay-help">
          {DELAY_REASON_TEXT[message.reason]} {DELAY_HELP_TEXT}
        </p>
        <ActiveButton onClick={onRetry} className="h-11 text-[15px]">
          다시 시도
        </ActiveButton>
        {/* 대체 수단: AI 없이 시행처에서 직접 찾기 (2026-12-18 사용자 요청, 13일차 "AI 오류 Fallback" 기준)
            TODO(확인 필요): Day 10 D1-2에 없는 버튼. 정책서 P-12·화면 설계에 반영할지 기획 확인 */}
        <p className="text-sm leading-relaxed text-muted-foreground">{FALLBACK_HELP_TEXT}</p>
        <ExternalLinkDialog
          href={QNET_URL}
          className={cn(buttonVariants({ variant: "secondary" }), appButtonClass.secondary, "h-11 border bg-card text-[15px]")}
        >
          {FALLBACK_LINK_TEXT}
          <ArrowUpRight aria-hidden className="size-4" />
        </ExternalLinkDialog>
      </div>
    );
  }

  return <p className={bubble}>{message.text}</p>;
}
