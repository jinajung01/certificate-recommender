import { Suspense } from "react";
import { BackLink, BackLinkView } from "@/components/cert/back-link";
import { CertDetail, CertNotFound } from "@/components/cert/cert-detail";
import { certs, getCert } from "@/mocks/certs";
import { getPostings } from "@/mocks/postings";

/** D3 · 자격증 상세 (cert-detail-postings) */
export function generateStaticParams() {
  return certs.map((cert) => ({ certId: cert.id }));
}

async function CertDetailContent({ params }: { params: Promise<{ certId: string }> }) {
  const { certId } = await params;
  const cert = getCert(certId);
  // [←]는 ?from=home을 읽는다. 주소 값은 Suspense 안에서 읽는다 (Next.js 16)
  const back = (
    <Suspense fallback={<BackLinkView href="/recommendations" />}>
      <BackLink />
    </Suspense>
  );
  if (!cert) return <CertNotFound back={back} />;
  return <CertDetail cert={cert} postings={getPostings(cert.id)} back={back} />;
}

export default function CertDetailPage({ params }: PageProps<"/certs/[certId]">) {
  return (
    <Suspense fallback={null}>
      <CertDetailContent params={params} />
    </Suspense>
  );
}
