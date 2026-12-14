"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CHECKING_LABEL, type Displayable } from "@/lib/catalog";
import type { StudyGuide } from "@/mocks/types";
import { SourceNote } from "./source-note";

/** 공부법: 필기·실기 중 한 번에 하나만 펼친다 (design 4) */
export function StudyAccordion({ items }: { items: { key: string; label: string; field: Displayable<StudyGuide> }[] }) {
  return (
    <Accordion className="mt-1">
      {items.map(({ key, label, field }) => (
        <AccordionItem key={key} value={key} className="border-border">
          <AccordionTrigger className="min-h-11 items-center py-2 text-[15px] font-medium text-foreground hover:no-underline">
            {field.status === "shown" ? `${label}: ${field.value.title}` : `${label}: ${CHECKING_LABEL}`}
          </AccordionTrigger>
          <AccordionContent className="text-[15px] leading-relaxed text-foreground">
            {field.status === "shown" ? (
              <>
                <p>{field.value.desc}</p>
                <SourceNote source={field.source} />
              </>
            ) : (
              <p className="font-medium text-warning-text">{CHECKING_LABEL}</p>
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
