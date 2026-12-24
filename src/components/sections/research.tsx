import { cn } from "cn";
import { classifier, diseaseMap, research, type Work } from "@/data/content";
import { Section, TextLink } from "@/components/section";
import { useCopy } from "@/i18n/use-copy";
import { Model } from "@/components/model";
import { useViewer } from "@/components/viewer-context";

export function WorkText({ work, large }: { work: Work; large?: boolean }) {
  const { ui, tx } = useCopy();
  const { openWork } = useViewer();
  return (
    <>
      <h3 className={cn("font-semibold tracking-tight rtl:tracking-normal", large ? "text-3xl md:text-4xl" : "text-xl md:text-2xl")}>
        {tx(work.name)}
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">{tx(work.dates)}</p>
      <p className="mt-1 text-sm font-medium text-secondary-foreground">{tx(work.status)}</p>
      <p className="mt-4 max-w-[62ch]">{tx(work.summary)}</p>
      {work.stack.length ? (
        <p className="mt-4 text-sm text-muted-foreground" dir="ltr">
          <span className="rtl:block rtl:text-end">{work.stack.join(", ")}</span>
        </p>
      ) : null}
      <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="button" className="text-link min-h-11" onClick={() => openWork(work.name)}>
          {ui.openThis}
          <span className="sr-only">: {tx(work.name)}</span>
        </button>
        {work.href ? <TextLink href={work.href}>{work === diseaseMap ? ui.openMap : ui.viewCode}</TextLink> : null}
      </p>
    </>
  );
}

/** A project with its model beside it on wide screens and above it on phones. */
export function WorkFeature({ work, note, flip }: { work: Work; note?: string; flip?: boolean }) {
  const { tx } = useCopy();
  const { openWork } = useViewer();
  return (
    <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
      <figure className={cn("lg:col-span-7", !flip && "lg:order-last")}>
        <Model name={work.model} label={tx(work.shows)} onPick={() => openWork(work.name)} className={work.model === "relay" ? "model-long" : undefined} />
        {note ? <figcaption className="mx-auto mt-3 max-w-[56ch] text-sm text-muted-foreground">{note}</figcaption> : null}
      </figure>
      <div className="lg:col-span-5">
        <WorkText work={work} large />
      </div>
    </article>
  );
}

export function WorkCard({ work }: { work: Work }) {
  const { tx } = useCopy();
  const { openWork } = useViewer();
  return (
    <>
      <Model name={work.model} label={tx(work.shows)} onPick={() => openWork(work.name)} className="mb-6" />
      <WorkText work={work} />
    </>
  );
}

export function Research() {
  const { ui } = useCopy();
  const [medrelay, ...rest] = research;
  return (
    <Section id="research" title={ui.researchTitle} intro={ui.researchIntro}>
      <div className="grid gap-20 md:gap-28">
        <WorkFeature work={diseaseMap} note={ui.mapNote} />
        <WorkFeature work={classifier} note={ui.caught} flip />
        <WorkFeature work={medrelay} note={ui.relayNote} />
        <ul className="grid gap-x-12 gap-y-16 md:grid-cols-2">
          {rest.map((work) => (
            <li key={work.name.en}>
              <WorkCard work={work} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
