import { certTypeLabel } from "@/lib/cert-type";
import { cn } from "@/lib/utils";
import type { Cert } from "@/mocks/types";

/** 자격증 종류 딱지. "응시 가능"보다 눈에 덜 띄게 테두리 없이 회색으로 둔다 (cert-type-badge) */
export function CertTypeBadge({ cert, className }: { cert: Cert; className?: string }) {
  const label = certTypeLabel(cert);
  if (!label) return null;
  return (
    <span
      data-testid="cert-type"
      className={cn("rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground", className)}
    >
      {label}
    </span>
  );
}
