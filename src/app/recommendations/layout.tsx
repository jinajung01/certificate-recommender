import { Disclaimer } from "@/components/recommendations/recommendation-result";

/** D2 레이아웃: 고지 문구를 화면 상태와 상관없이 항상 붙인다 (P-09, 출시 게이트) */
export default function RecommendationsLayout({ children }: LayoutProps<"/recommendations">) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      {children}
      <Disclaimer />
    </div>
  );
}
