import { useMemo, useState } from "react";
import { community, ufuq } from "@/data/content";
import { communityStories, groupStarts } from "@/data/stories";
import { useViewer } from "@/components/viewer-context";
import { Section, TextLink } from "@/components/section";
import { Model } from "@/components/model";
import { Count } from "@/components/motion";
import { useCopy } from "@/i18n/use-copy";

function Group({ group, start }: { group: (typeof community)[number]; start: number }) {
  const { ui, tx } = useCopy();
  const { openStory } = useViewer();
  const [focus, setFocus] = useState(-1);
  const figures = useMemo(() => group.items.map((item) => item.figure), [group]);
  return (
    <section aria-label={tx(group.label)}>
      <h3 className="text-2xl font-semibold tracking-tight rtl:tracking-normal">{tx(group.label)}</h3>
      <Model
        name="gather"
        label={ui.groupLabel}
        labels={figures}
        focus={focus}
        onPick={(index) => openStory(communityStories, start + index)}
        onHover={setFocus}
        className="model-group mt-3"
      />
      <p className="model-hint">{focus >= 0 ? tx(group.items[focus].title) : ui.groupHint}</p>
      <ul className="mt-4 grid gap-5">
        {group.items.map((item, index) => (
          <li key={item.title.en} onPointerEnter={() => setFocus(index)} onPointerLeave={() => setFocus(-1)}>
            <h4 className="font-semibold">
              <button
                type="button"
                className="text-link min-h-11 text-start font-semibold"
                onClick={() => openStory(communityStories, start + index)}
                onFocus={() => setFocus(index)}
                onBlur={() => setFocus(-1)}
              >
                {tx(item.title)}
              </button>
            </h4>
            <p className="text-sm text-muted-foreground">{tx(item.dates)}</p>
            <p className="mt-1 max-w-[52ch]">{tx(item.detail)}</p>
            {item.href ? (
              <p className="mt-2">
                <TextLink href={item.href}>{ui.watch}</TextLink>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Community() {
  const { ui, tx } = useCopy();
  return (
    <Section id="community" title={ui.communityTitle}>
      <article className="grid items-center gap-10 rounded-[2rem] bg-wash p-6 md:p-12 lg:grid-cols-2">
        <div>
          <h3 className="text-3xl font-semibold tracking-tight md:text-4xl rtl:tracking-normal">{tx(ufuq.name)}</h3>
          <p className="mt-4 max-w-[46ch] text-lg">{tx(ufuq.summary)}</p>
          <p className="mt-6">
            <TextLink href={ufuq.href}>{ui.readGuides}</TextLink>
          </p>
        <dl className="mt-10 grid gap-4">
          {ufuq.figures.map((figure) => (
            <div key={figure.value} className="grid grid-cols-[3.5rem_1fr] items-baseline gap-4">
              <dd className="text-4xl font-semibold"><Count value={figure.value} /></dd>
              <dt className="order-last">{tx(figure.label)}</dt>
            </div>
          ))}
        </dl>
        </div>
        <Model name="guides" label={ui.guidesLabel} className="max-lg:order-first" />
      </article>

      <div className="mt-20 grid gap-x-12 gap-y-16 md:grid-cols-2">
        {community.map((group, order) => (
          <Group key={group.label.en} group={group} start={groupStarts[order]} />
        ))}
      </div>
    </Section>
  );
}
