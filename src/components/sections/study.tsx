import { useState, type CSSProperties } from "react";
import { Model } from "@/components/model";
import { certificateGroups, degrees, modules } from "@/data/content";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Section } from "@/components/section";
import { useCopy } from "@/i18n/use-copy";
import { useSeen } from "@/lib/use-in-view";

const SCALE_START = 80;

function Marks({ onPoint }: { onPoint: (index: number) => void }) {
  const { ui, tx } = useCopy();
  const { ref, seen } = useSeen<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className="marks" data-seen={seen}>
      <h3 className="text-2xl font-semibold tracking-tight rtl:tracking-normal">{ui.marksTitle}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{ui.marksScale}</p>
      <ul className="mt-8">
        {modules.map((module, index) => (
          <li
            key={module.name.en}
            onPointerEnter={() => onPoint(index)}
            onPointerLeave={() => onPoint(-1)}
            style={{ "--v": (module.mark - SCALE_START) / (100 - SCALE_START), "--i": index } as CSSProperties}
          >
            <span>{tx(module.name)}</span>
            <span className="tabular-nums">{module.mark}</span>
            <span aria-hidden className="track">
              <i />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Study() {
  const { ui, tx } = useCopy();
  const [book, setBook] = useState(-1);
  const [names, marks] = [modules.map((module) => tx(module.name)), modules.map((module) => module.mark)];
  return (
    <Section id="study" title={ui.studyTitle} intro={ui.studyIntro}>
      <ul className="grid gap-12 md:grid-cols-3 md:gap-10">
          {degrees.map((degree) => (
            <li key={degree.degree.en}>
              <p className="text-5xl font-semibold tracking-tight md:text-6xl" dir="ltr">
                <span className="rtl:block rtl:text-end">{degree.result}</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{tx(degree.note)}</p>
              <h3 className="mt-4 text-xl font-semibold">{tx(degree.degree)}</h3>
              <p>{tx(degree.school)}</p>
              <p className="text-sm text-muted-foreground">{tx(degree.dates)}</p>
            </li>
          ))}
      </ul>
      <div className="mt-20 grid items-center gap-12 md:mt-28 lg:grid-cols-2 lg:gap-16">
        <Model name="books" label={ui.booksLabel} labels={names} values={marks} focus={book} className="model-books" />
        <Marks onPoint={setBook} />
      </div>

      <div className="mt-24 grid gap-6 md:mt-32 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h3 className="text-2xl font-semibold tracking-tight md:text-3xl rtl:tracking-normal">{ui.certTitle}</h3>
          <p className="mt-3 max-w-[36ch] text-sm text-muted-foreground">{ui.certNote}</p>
        </div>
        <Accordion className="lg:col-span-8" defaultValue={[certificateGroups[0].label.en]}>
          {certificateGroups.map((group) => (
            <AccordionItem key={group.label.en} value={group.label.en}>
              <AccordionTrigger className="py-4 text-start text-lg font-semibold">
                {tx(group.label)}
              </AccordionTrigger>
              <AccordionContent>
                <ul className="grid gap-4 pb-4 sm:grid-cols-2">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <p className="font-medium" dir="ltr">
                        <span className="block rtl:text-end">{item.title}</span>
                      </p>
                      <p className="text-muted-foreground">
                        <bdi>{item.issuer}</bdi>, {tx(item.issued)}
                      </p>
                      <p className="text-muted-foreground">
                        {ui.credentialId} <bdi>{item.id}</bdi>
                      </p>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  );
}
