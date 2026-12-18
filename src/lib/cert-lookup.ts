import { certAliases, outOfScopeNames } from "@/mocks/cert-aliases";
import type { CertId } from "@/mocks/types";

/**
 * D0 바로 묻기: 입력 한 줄 → 결과 하나 (cert-direct-ask design 2).
 * 입력과 사전 이름을 "공백 제거 + 소문자"로 바꿔 문장 안에 들어 있는지 본다.
 * 순서: Mock 자격증 이름 → (2개 이상이면 multiple) → 범위 밖 사전 → 못 찾음.
 * TODO(확인 필요): KAN-24 우선순위(여러 개일 때, 범위 밖 이름과 겹칠 때) 미정
 */
export type LookupResult =
  | { kind: "found"; certId: CertId }
  | { kind: "multiple" }
  | { kind: "out_of_scope" }
  | { kind: "not_found" }
  | { kind: "empty" };

function normalize(text: string): string {
  return text.replace(/\s+/gu, "").toLowerCase();
}

type Entry = { key: string; certId: CertId };

/** 긴 이름부터 보아, 긴 이름이 맞은 구간에서 짧은 이름을 다시 세지 않는다 */
const ENTRIES: Entry[] = certAliases
  .flatMap(({ certId, names }) => names.map((name) => ({ key: normalize(name), certId })))
  .sort((a, b) => b.key.length - a.key.length);

const OUT_OF_SCOPE_KEYS = outOfScopeNames.map(normalize);

export function lookupCert(input: string): LookupResult {
  let text = normalize(input);
  if (!text) return { kind: "empty" };

  const found = new Set<CertId>();
  for (const { key, certId } of ENTRIES) {
    if (key && text.includes(key)) {
      found.add(certId);
      // 맞은 구간을 지워 짧은 이름이 같은 글자로 다시 맞지 않게 한다
      text = text.split(key).join("\u0000");
    }
  }

  if (found.size === 1) return { kind: "found", certId: [...found][0] };
  if (found.size > 1) return { kind: "multiple" };
  if (OUT_OF_SCOPE_KEYS.some((key) => text.includes(key))) return { kind: "out_of_scope" };
  return { kind: "not_found" };
}
