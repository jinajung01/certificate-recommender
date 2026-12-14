/**
 * 칸 아래 출처 표시 (P-05, design 2).
 * TODO(확인 필요): KAN-31 출처 표시 위치 미정. 임시로 칸 아래 보조 글자. 정해지면 이 컴포넌트만 고친다
 */
export function SourceNote({ source }: { source: string }) {
  return <p className="mt-1 text-xs text-muted-foreground">출처: {source}</p>;
}
