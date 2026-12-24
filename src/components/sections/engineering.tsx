import { useMemo, useState } from "react";
import { AnimatePresence, LazyMotion, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { almulhim, builds, earlier, roles, type ProjectTag } from "@/data/content";
import { roleStories } from "@/data/stories";
import { toolGroups, tools } from "@/data/tools";
import { Section, TextLink } from "@/components/section";
import { Model } from "@/components/model";
import { WorkCard } from "@/components/sections/research";
import { useViewer } from "@/components/viewer-context";
import { useCopy } from "@/i18n/use-copy";

const roleFigures = roles.map((role) => role.figure);
const roleSpans = roles.flatMap((role) => role.span);
const toolNames = tools.map((tool) => tool.name);
const toolKinds = tools.map((tool) => tool.group);

function Internships() {
  const { ui, tx } = useCopy();
  const { openStory } = useViewer();
  const [focus, setFocus] = useState(-1);
  const pointed = focus >= 0 ? roles[focus] : undefined;
  return (
    <div className="mt-24 md:mt-32">
      <h3 className="text-2xl font-semibold tracking-tight md:text-3xl rtl:tracking-normal">{ui.rolesTitle}</h3>
      <p className="mt-3 max-w-[58ch] text-muted-foreground">{ui.rolesNote}</p>
      <Model
        name="timeline"
        label={ui.timelineLabel}
        labels={roleFigures}
        values={roleSpans}
        focus={focus}
        onPick={(index) => openStory(roleStories, index)}
        onHover={setFocus}
        className="model-time mt-6"
      />
      <p className="model-hint">{pointed ? `${tx(pointed.role)}, ${tx(pointed.dates)}` : ui.timelineHint}</p>
      <ol className="mt-8 grid gap-x-12 md:grid-cols-2">
        {roles.map((role, index) => (
          <li
            key={role.dates.en}
            className="border-b border-border py-5"
            onPointerEnter={() => setFocus(index)}
            onPointerLeave={() => setFocus(-1)}
          >
            <h4 className="text-lg font-semibold">
              <button
                type="button"
                className="text-link min-h-11 text-start font-semibold"
                onClick={() => openStory(roleStories, index)}
                onFocus={() => setFocus(index)}
                onBlur={() => setFocus(-1)}
              >
                {tx(role.role)}
              </button>
            </h4>
            <p className="text-muted-foreground">{tx(role.org)}</p>
            <p className="text-sm text-muted-foreground">{tx(role.dates)}</p>
            <p className="mt-2 max-w-[60ch] text-sm">{tx(role.summary)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Tools() {
  const { ui, tx } = useCopy();
  const { openTool } = useViewer();
  const [focus, setFocus] = useState(-1);
  return (
    <div className="mt-24 md:mt-32">
      <h3 className="text-2xl font-semibold tracking-tight md:text-3xl rtl:tracking-normal">{ui.skillsTitle}</h3>
      <Model
        name="wall"
        label={ui.wallLabel}
        labels={toolNames}
        values={toolKinds}
        focus={focus}
        onPick={openTool}
        onHover={setFocus}
        className="model-wall mt-6"
      />
      <p className="model-hint">{ui.wallHint}</p>
      <dl className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_1.1fr_0.8fr] lg:gap-12">
        {toolGroups.map((group) => (
          <div key={group.label.en}>
            <dt className="font-semibold">{tx(group.label)}</dt>
            <dd className="mt-3">
              <ul className="flex flex-wrap gap-2">
                {group.tools.map((index) => (
                  <li key={tools[index].name} onPointerEnter={() => setFocus(index)} onPointerLeave={() => setFocus(-1)}>
                    <button type="button" className="tool-chip" onClick={() => openTool(index)} onFocus={() => setFocus(index)} onBlur={() => setFocus(-1)}>
                      <bdi>{tools[index].name}</bdi>
                    </button>
                  </li>
                ))}
              </ul>
              {group.note ? <p className="mt-3 text-sm text-muted-foreground">{tx(group.note)}</p> : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

type Filter = "all" | ProjectTag;

/** The filter's animation code downloads only when the visitor gets near this section. */
const loadMotion = () =>
  new Promise<void>((resolve) => {
    const section = document.getElementById("engineering");
    if (!section) return resolve();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        resolve();
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(section);
  }).then(() => import("@/lib/motion-features").then((module) => module.default));

function Earlier() {
  const { ui, tx } = useCopy();
  const { openWork } = useViewer();
  const calm = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("all");
  const [focus, setFocus] = useState(-1);
  const visible = earlier.filter((project) => filter === "all" || project.tags.includes(filter));
  const kept = useMemo(
    () => new Set(earlier.flatMap((project, index) => (filter === "all" || project.tags.includes(filter) ? [index] : []))),
    [filter],
  );

  return (
    <div className="mt-24 md:mt-32">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-2xl font-semibold tracking-tight md:text-3xl rtl:tracking-normal">{ui.earlierTitle}</h3>
        <div role="group" aria-label={ui.filterLabel} className="flex flex-wrap gap-1">
          {ui.filters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className="chip"
            >
              {filter === item.id ? (
                <m.span
                  layoutId="chip"
                  className="chip-back"
                  transition={calm ? { duration: 0 } : { type: "spring", duration: 0.35, bounce: 0.12 }}
                />
              ) : null}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
      <Model name="shelf" label={ui.shelfLabel} focus={focus} kept={kept} onPick={(index) => openWork(earlier[index].name)} onHover={setFocus} className="model-shelf mt-8" />
      <p className="mt-3 text-center text-sm text-muted-foreground">{focus >= 0 ? earlier[focus].name : ui.shelfHint}</p>
      <m.ul layout={!calm} className="mt-8 grid gap-x-12 md:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project) => (
            <m.li
              key={project.name}
              layout={calm ? false : "position"}
              initial={calm ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={calm ? undefined : { opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="border-b border-border py-5"
              onPointerEnter={() => setFocus(earlier.indexOf(project))}
              onPointerLeave={() => setFocus(-1)}
              onFocus={() => setFocus(earlier.indexOf(project))}
              onBlur={() => setFocus(-1)}
            >
              <div className="flex items-baseline justify-between gap-4">
                <h4 className="text-lg font-semibold">
                  <button type="button" className="text-link min-h-11 text-start font-semibold" onClick={() => openWork(project.name)}>
                    {project.name}
                  </button>
                </h4>
                {project.href ? (
                  <span className="shrink-0">
                    <TextLink href={project.href}>{ui.viewCode}</TextLink>
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{tx(project.summary)}</p>
            </m.li>
          ))}
        </AnimatePresence>
      </m.ul>
    </div>
  );
}

export function Engineering() {
  const { ui, tx } = useCopy();
  const { openWork } = useViewer();
  return (
    <Section id="engineering" title={ui.engineeringTitle} intro={ui.engineeringIntro}>
      <article className="sea-panel">
        <figure>
          <Model name="devices" label={ui.devicesLabel} onPick={() => openWork(almulhim.name)} className="model-panel" />
          <figcaption className="mt-3 max-w-[70ch] text-sm opacity-80">{ui.devicesNote}</figcaption>
        </figure>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <h3 className="text-4xl font-semibold tracking-tight md:text-5xl rtl:tracking-normal">{tx(almulhim.name)}</h3>
            <p className="mt-3 text-sm opacity-80">{tx(almulhim.role)}</p>
            <p className="mt-6 max-w-[52ch]">{tx(almulhim.summary)}</p>
            <button type="button" className="text-link mt-4 min-h-11" onClick={() => openWork(almulhim.name)}>
              {ui.openThis}
              <span className="sr-only">: {tx(almulhim.name)}</span>
            </button>
          </div>
          <div className="grid content-between gap-8">
            <dl className="flex flex-wrap gap-x-10 gap-y-5">
              {almulhim.figures.map((figure) => (
                <div key={figure.value} className="flex flex-col-reverse">
                  <dt className="text-sm opacity-80">{tx(figure.label)}</dt>
                  <dd className="text-4xl font-semibold" dir="ltr">
                    <span className="rtl:block rtl:text-end">{figure.value}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-sm opacity-80">{tx(almulhim.next)}</p>
          </div>
        </div>
      </article>

      <ul className="mt-16 grid gap-12 md:grid-cols-2">
        {builds.map((work) => (
          <li key={work.name.en}>
            <WorkCard work={work} />
          </li>
        ))}
      </ul>

      <Internships />
      <Tools />

      <LazyMotion features={loadMotion} strict>
        <Earlier />
      </LazyMotion>
    </Section>
  );
}
