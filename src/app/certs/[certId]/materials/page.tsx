import { Suspense } from "react";
import { MaterialsDetail, MaterialsNotFound } from "@/components/materials/materials-detail";
import { selectMaterials } from "@/lib/materials";
import { certs, getCert } from "@/mocks/certs";

/** D5 · 교재·강의 추천 (study-materials) */
export function generateStaticParams() {
  return certs.map((cert) => ({ certId: cert.id }));
}

async function MaterialsContent({ params }: { params: Promise<{ certId: string }> }) {
  const { certId } = await params;
  const cert = getCert(certId);
  if (!cert) return <MaterialsNotFound />;
  return <MaterialsDetail cert={cert} selection={selectMaterials(cert.id)} />;
}

export default function MaterialsPage({ params }: PageProps<"/certs/[certId]/materials">) {
  // 주소 값(params)은 Suspense 안에서 읽는다 (Next.js 16)
  return (
    <Suspense fallback={null}>
      <MaterialsContent params={params} />
    </Suspense>
  );
}
