import type { CSSProperties } from "react";
import { cn } from "cn";
import { classifier, diseaseMap, research, type Work } from "@/data/content";
import { Section, TextLink } from "@/components/section";
import { useCopy } from "@/i18n/use-copy";
import { useSeen } from "@/lib/use-in-view";

const CASES = 42;
const MISSED = 30;

function Caught() {
  const { ui } = useCopy();
  const { ref, seen } = useSeen<HTMLElement>(0.5);
  return (
    <figure ref={ref} className="caught" data-seen={seen}>
      <div aria-hidden>
        {Array.from({ length: CASES }, (_, i) => (
          <i key={i} data-missed={i === MISSED || undefined} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <figcaption className="mt-5 max-w-[40ch] text-sm text-muted-foreground">{ui.caught}</figcaption>
    </figure>
  );
}

export function WorkText({ work, large }: { work: Work; large?: boolean }) {
  const { ui, tx } = useCopy();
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
      {work.href ? (
        <p className="mt-4">
          <TextLink href={work.href}>{work === diseaseMap ? ui.openMap : ui.viewCode}</TextLink>
        </p>
      ) : null}
    </>
  );
}

export function Research() {
  const { locale, ui } = useCopy();
  return (
    <Section id="research" title={ui.researchTitle} intro={ui.researchIntro}>
      <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <WorkText work={diseaseMap} large />
        </div>
        <a
          href={diseaseMap.href}
          target="_blank"
          rel="noopener noreferrer"
          className="shot lg:col-span-7"
          tabIndex={-1}
          aria-hidden
        >
          <img
            src={`/work/disease-map-${locale}.webp`}
            alt={ui.mapAlt}
            width={1400}
            height={900}
            loading="lazy"
            decoding="async"
          />
        </a>
      </article>

      <article className="mt-20 grid items-center gap-10 rounded-[2rem] bg-wash p-6 md:mt-28 md:p-12 lg:grid-cols-2">
        <Caught />
        <div>
          <WorkText work={classifier} large />
        </div>
      </article>

      <ul className="mt-20 grid gap-x-12 gap-y-14 md:mt-28 md:grid-cols-2">
        {research.map((work, index) => (
          <li key={work.name.en} className={index === 0 ? "md:col-span-2 md:mb-4" : undefined}>
            <WorkText work={work} large={index === 0} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
