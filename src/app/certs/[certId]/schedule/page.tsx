import { Suspense } from "react";
import { ScheduleDetail, ScheduleNotFound } from "@/components/schedule/schedule-detail";
import { certs, getCert } from "@/mocks/certs";
import { getSchedule } from "@/mocks/schedules";

/** D4 · 일정·비용·공부법 (exam-schedule) */
export function generateStaticParams() {
  return certs.map((cert) => ({ certId: cert.id }));
}

async function ScheduleContent({ params }: { params: Promise<{ certId: string }> }) {
  const { certId } = await params;
  const cert = getCert(certId);
  const schedule = cert ? getSchedule(cert.id) : undefined;
  if (!cert || !schedule) return <ScheduleNotFound certId={certId} certName={cert?.name} />;
  return <ScheduleDetail cert={cert} schedule={schedule} />;
}

export default function SchedulePage({ params }: PageProps<"/certs/[certId]/schedule">) {
  // 주소 값(params)은 Suspense 안에서 읽는다 (Next.js 16)
  return (
    <Suspense fallback={null}>
      <ScheduleContent params={params} />
    </Suspense>
  );
}
