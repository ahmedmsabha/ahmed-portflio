import { useCallback, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, Undo2, X } from "lucide-react";
import { Model } from "@/components/model";
import { TextLink } from "@/components/section";
import { courses, terms, type Field, type Mark } from "@/data/courses";
import { certificateFields, certificates, proof, proofSite } from "@/data/certificates";
import { stories } from "@/data/stories";
import { toolGroups, tools } from "@/data/tools";
import { exhibits } from "@/data/works";
import { ViewerContext, type Shown } from "@/components/viewer-context";
import { useCopy } from "@/i18n/use-copy";

const COVER: Record<Field, number> = { computing: 0, science: 1, hardware: 2, general: 3, online: 4 };

export function useMark() {
  const { ui } = useCopy();
  return (mark: Mark) => (mark === "pass" ? ui.markPass : mark === "transfer" ? ui.markTransfer : mark === "now" ? ui.markNow : String(mark));
}

function CourseView({ index }: { index: number }) {
  const { ui, tx, locale } = useCopy();
  const say = useMark();
  const course = courses[index];
  const term = terms[course.term];
  const labels = useMemo(
    () => [course.name[locale], course.motif, course.id, say(course.mark)],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [course, locale],
  );
  const values = useMemo(() => [COVER[course.field]], [course]);
  return (
    <>
      <Model key={course.id} name="openbook" label={ui.openBookLabel} labels={labels} values={values} className="viewer-model" />
      <div className="viewer-text">
        <Dialog.Title className="viewer-title">{tx(course.name)}</Dialog.Title>
        <Dialog.Description className="mt-4 max-w-[46ch] text-lg">{tx(course.about)}</Dialog.Description>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
          <div>
            <dt className="text-sm text-muted-foreground">{ui.markLabel}</dt>
            <dd className="text-3xl font-semibold tabular-nums">
              <bdi>{say(course.mark)}</bdi>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">{ui.codeLabel}</dt>
            <dd className="text-lg font-medium">
              <bdi>{course.id}</bdi>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">{ui.termLabel}</dt>
            <dd className="font-medium">{tx(term.name)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">{ui.schoolLabel}</dt>
            <dd className="font-medium">{term.online ? ui.schoolOnline : ui.schoolGaza}</dd>
          </div>
        </dl>
      </div>
    </>
  );
}

function WorkView({ index }: { index: number }) {
  const { ui, tx, locale } = useCopy();
  const item = exhibits[index];
  return (
    <>
      <figure className="viewer-model">
        <Model key={item.id} name={item.model} label={tx(item.shows)} labels={item.labels[locale]} values={item.values} />
      </figure>
      <div className="viewer-text">
        <Dialog.Title className="viewer-title">{tx(item.name)}</Dialog.Title>
        {item.meta.map((line) => (
          <p key={line.en} className="mt-2 text-sm text-muted-foreground">
            {tx(line)}
          </p>
        ))}
        <Dialog.Description className="mt-4 max-w-[56ch]">{tx(item.summary)}</Dialog.Description>
        {item.points.length ? (
          <ul className="mt-5 grid list-disc gap-2 ps-5 marker:text-primary">
            {item.points.map((point) => (
              <li key={point.en}>{tx(point)}</li>
            ))}
          </ul>
        ) : null}
        {item.stack.length ? (
          <p className="mt-5 text-sm text-muted-foreground" dir="ltr">
            <span className="rtl:block rtl:text-end">{item.stack.join(", ")}</span>
          </p>
        ) : null}
        {item.live || item.code ? (
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {item.live ? <TextLink href={item.live}>{ui.openSite}</TextLink> : null}
            {item.code ? <TextLink href={item.code}>{item.code.includes("github.io") ? ui.openMap : ui.viewCode}</TextLink> : null}
          </p>
        ) : null}
        <p className="mt-6 text-sm text-muted-foreground">{tx(item.caption)}</p>
      </div>
    </>
  );
}

function StoryView({ index }: { index: number }) {
  const { ui, tx } = useCopy();
  const story = stories[index];
  const labels = useMemo(() => [story.figure], [story]);
  return (
    <>
      <figure className="viewer-model">
        <Model key={story.figure} name="scene" label={tx(story.shows)} labels={labels} />
      </figure>
      <div className="viewer-text">
        <Dialog.Title className="viewer-title">{tx(story.title)}</Dialog.Title>
        {story.meta.map((line) => (
          <p key={typeof line === "string" ? line : line.en} className="mt-2 text-muted-foreground">
            {tx(line)}
          </p>
        ))}
        <Dialog.Description className="mt-5 max-w-[46ch] text-lg">{tx(story.detail)}</Dialog.Description>
        {story.href ? (
          <p className="mt-5">
            <TextLink href={story.href}>{ui.watch}</TextLink>
          </p>
        ) : null}
      </div>
    </>
  );
}

function CertificateView({ index }: { index: number }) {
  const { ui, tx } = useCopy();
  const item = certificates[index];
  const labels = useMemo(() => [item.title, item.issuer, item.figure], [item]);
  const values = useMemo(() => [item.group], [item]);
  return (
    <>
      <figure className="viewer-model">
        <Model key={item.id} name="certificate" label={ui.certificateLabel.replace("{scene}", tx(item.shows))} labels={labels} values={values} />
      </figure>
      <div className="viewer-text">
        <Dialog.Title className="viewer-title">
          <bdi lang="en">{item.title}</bdi>
        </Dialog.Title>
        <p className="mt-2 text-muted-foreground">
          <bdi lang="en">{item.issuer}</bdi>
          <br />
          {tx(item.issued)}
          {ui.comma}
          {tx(certificateFields[item.group])}
        </p>
        <Dialog.Description className="mt-5 max-w-[46ch] text-lg">{tx(item.about)}</Dialog.Description>
        <h3 className="mt-6 font-semibold">{item.heading ? tx(item.heading) : ui.certCovers}</h3>
        <ul className="mt-2 grid list-disc gap-2 ps-5 marker:text-primary">
          {item.points.map((point) => (
            <li key={point.en}>{tx(point)}</li>
          ))}
        </ul>
        <p className="mt-6">
          <TextLink href={proof(item)}>{ui.certProof.replace("{site}", proofSite(item))}</TextLink>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {ui.credentialId} <bdi>{item.id}</bdi>
        </p>
      </div>
    </>
  );
}

/** More objects than this would crowd the island. The list beside it names every project. */
const AROUND = 7;

function ToolView({ index, onProject }: { index: number; onProject: (at: number) => void }) {
  const { ui, tx } = useCopy();
  const tool = tools[index];
  const labels = useMemo(() => [tool.name, ...tool.projects.slice(0, AROUND).map((project) => exhibits[project].token)], [tool]);
  const values = useMemo(() => [tool.group], [tool]);
  const [focus, setFocus] = useState(-1);
  return (
    <>
      <figure className="viewer-model">
        <Model key={tool.name} name="tool" label={ui.toolLabel} labels={labels} values={values} focus={focus} onPick={onProject} onHover={setFocus} />
      </figure>
      <div className="viewer-text">
        <Dialog.Title className="viewer-title">
          <bdi>{tool.name}</bdi>
        </Dialog.Title>
        <p className="mt-2 text-muted-foreground">{tx(toolGroups[tool.group].label)}</p>
        <Dialog.Description className="mt-6 font-semibold">{tool.projects.length ? ui.usedIn : ui.usedNowhere}</Dialog.Description>
        <ul className="mt-1">
          {tool.projects.map((project, at) => (
            <li key={exhibits[project].id} onPointerEnter={() => setFocus(at)} onPointerLeave={() => setFocus(-1)}>
              <button type="button" className="text-link min-h-11 text-start" onClick={() => onProject(at)} onFocus={() => setFocus(at)} onBlur={() => setFocus(-1)}>
                {tx(exhibits[project].name)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/** One window for the whole page. Any book or project on it can open here. */
export function ViewerProvider({ children }: { children: ReactNode }) {
  const { ui, dir } = useCopy();
  const [shown, setShown] = useState<Shown>({ kind: "work", list: [0], at: 0 });
  const [open, setOpen] = useState(false);
  const popup = useRef<HTMLDivElement>(null);
  const show = useCallback((next: Shown) => {
    setShown(next);
    setOpen(true);
  }, []);
  const { kind, list, at, from } = shown;
  const step = (by: number) => setShown({ kind, list, from, at: (at + by + list.length) % list.length });
  const onKey = (event: KeyboardEvent) => {
    if (list.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    step((event.key === "ArrowRight") === (dir === "ltr") ? 1 : -1);
  };
  /** Going deeper or back swaps the content, so the button that was pressed is gone. Keep focus in the window. */
  const move = (next: Shown) => {
    setShown(next);
    popup.current?.focus();
  };
  const [Back, Next] = dir === "rtl" ? [ChevronRight, ChevronLeft] : [ChevronLeft, ChevronRight];

  return (
    <ViewerContext value={show}>
      {children}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="viewer-shade" />
          <Dialog.Popup ref={popup} initialFocus={popup} className="viewer" dir={dir} onKeyDown={onKey}>
            <div className="viewer-body">
              {kind === "course" ? (
                <CourseView index={list[at]} />
              ) : kind === "work" ? (
                <WorkView index={list[at]} />
              ) : kind === "story" ? (
                <StoryView index={list[at]} />
              ) : kind === "certificate" ? (
                <CertificateView index={list[at]} />
              ) : (
                <ToolView key={list[at]} index={list[at]} onProject={(project) => move({ kind: "work", list: tools[list[at]].projects, at: project, from: shown })} />
              )}
            </div>
            <div className="viewer-bar">
              {from ? (
                <button type="button" className="viewer-back" onClick={() => move(from)}>
                  <Undo2 aria-hidden className="size-4 rtl:-scale-x-100" />
                  <span>{ui.backTo.replace("{name}", tools[from.list[from.at]].name)}</span>
                </button>
              ) : null}
              {list.length > 1 ? (
                <>
                  <button type="button" className="viewer-button" onClick={() => step(-1)}>
                    <Back aria-hidden className="size-5" />
                    <span className="sr-only">{ui.previous}</span>
                  </button>
                  <button type="button" className="viewer-button" onClick={() => step(1)}>
                    <Next aria-hidden className="size-5" />
                    <span className="sr-only">{ui.next}</span>
                  </button>
                  <span className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
                    <bdi>
                      {at + 1} / {list.length}
                    </bdi>
                  </span>
                </>
              ) : null}
              <Dialog.Close className="viewer-button ms-auto">
                <X aria-hidden className="size-5" />
                <span className="sr-only">{ui.close}</span>
              </Dialog.Close>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </ViewerContext>
  );
}
