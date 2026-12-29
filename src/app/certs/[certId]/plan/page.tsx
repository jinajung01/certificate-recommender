import { Suspense } from "react";
import { BackLinkView } from "@/components/cert/back-link";
import { CertNotFound } from "@/components/cert/cert-detail";
import { StudyPlan } from "@/components/schedule/study-plan";
import { certs, getCert } from "@/mocks/certs";

/** D4 · 공부 계획: 시험 일정·응시료·공부법·교재를 시험 순서로 모은 화면 (plan-page) */
export function generateStaticParams() {
  return certs.map((cert) => ({ certId: cert.id }));
}

async function PlanContent({ params }: { params: Promise<{ certId: string }> }) {
  const { certId } = await params;
  const cert = getCert(certId);
  if (!cert) return <CertNotFound back={<BackLinkView href="/recommendations" />} />;
  return <StudyPlan cert={cert} />;
}

export default function PlanPage({ params }: PageProps<"/certs/[certId]/plan">) {
  return (
    <Suspense fallback={null}>
      <PlanContent params={params} />
    </Suspense>
  );
}
