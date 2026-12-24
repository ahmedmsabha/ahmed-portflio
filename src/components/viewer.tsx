import { useCallback, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Model } from "@/components/model";
import { TextLink } from "@/components/section";
import { courses, terms, type Field, type Mark } from "@/data/courses";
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
  const { kind, list, at } = shown;
  const step = (by: number) => setShown({ kind, list, at: (at + by + list.length) % list.length });
  const onKey = (event: KeyboardEvent) => {
    if (list.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    step((event.key === "ArrowRight") === (dir === "ltr") ? 1 : -1);
  };
  const [Back, Next] = dir === "rtl" ? [ChevronRight, ChevronLeft] : [ChevronLeft, ChevronRight];

  return (
    <ViewerContext value={show}>
      {children}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="viewer-shade" />
          <Dialog.Popup ref={popup} initialFocus={popup} className="viewer" dir={dir} onKeyDown={onKey}>
            <div className="viewer-body">{kind === "course" ? <CourseView index={list[at]} /> : <WorkView index={list[at]} />}</div>
            <div className="viewer-bar">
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
