import { useState, type CSSProperties } from "react";
import { Model } from "@/components/model";
import { useMark } from "@/components/viewer";
import { useViewer } from "@/components/viewer-context";
import { certificateGroups, degrees } from "@/data/content";
import { courses, FIELDS, featured, shelved, terms } from "@/data/courses";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Section } from "@/components/section";
import { useCopy } from "@/i18n/use-copy";
import { useSeen } from "@/lib/use-in-view";

const SCALE_START = 80;
const shelves = shelved.map((index) => FIELDS.indexOf(courses[index].field));

function Marks({ onPoint }: { onPoint: (index: number) => void }) {
  const { ui, tx } = useCopy();
  const { openCourse } = useViewer();
  const { ref, seen } = useSeen<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className="marks" data-seen={seen}>
      <h3 className="text-2xl font-semibold tracking-tight rtl:tracking-normal">{ui.marksTitle}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{ui.marksScale}</p>
      <ul className="mt-8">
        {featured.map((course, index) => (
          <li
            key={courses[course].id}
            onPointerEnter={() => onPoint(index)}
            onPointerLeave={() => onPoint(-1)}
            style={{ "--v": (Number(courses[course].mark) - SCALE_START) / (100 - SCALE_START), "--i": index } as CSSProperties}
          >
            <button
              type="button"
              className="row-button"
              onClick={() => openCourse(featured, index)}
              onFocus={() => onPoint(index)}
              onBlur={() => onPoint(-1)}
            >
              {tx(courses[course].name)}
            </button>
            <span className="tabular-nums">{courses[course].mark}</span>
            <span aria-hidden className="track">
              <i />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Every course twice over: a bookcase sorted by field, and a list sorted by term. */
function Library() {
  const { ui, tx, locale } = useCopy();
  const { openCourse } = useViewer();
  const say = useMark();
  const [book, setBook] = useState(-1);
  const pointed = book >= 0 ? courses[shelved[book]] : undefined;
  return (
    <div className="mt-24 md:mt-32">
      <h3 className="text-2xl font-semibold tracking-tight md:text-3xl rtl:tracking-normal">{ui.coursesTitle}</h3>
      <p className="mt-3 max-w-[58ch] text-muted-foreground">{ui.coursesIntro.replace("{n}", String(courses.length))}</p>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="lg:sticky lg:top-20">
          <Model
            name="bookcase"
            label={ui.bookcaseLabel}
            labels={names[locale]}
            values={shelves}
            focus={book}
            onPick={(index) => openCourse(shelved, index)}
            onHover={setBook}
            className="model-case"
          />
          <p className="mt-3 min-h-12 text-center text-sm text-muted-foreground">
            {pointed ? (
              <>
                {tx(pointed.name)}, <bdi>{say(pointed.mark)}</bdi>
                <br />
                {ui.fields[pointed.field]}
              </>
            ) : (
              ui.booksHint
            )}
          </p>
        </div>
        <Accordion defaultValue={[8]}>
          {terms.map((term, order) => (
            <AccordionItem key={order} value={order}>
              <AccordionTrigger className="py-3.5 text-start text-base font-semibold">
                <span>
                  {tx(term.name)}
                  <span className="block text-sm font-normal text-muted-foreground">{term.online ? ui.schoolOnline : ui.schoolGaza}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="pb-3">
                  {courses.map((course, index) =>
                    course.term === order ? (
                      <li
                        key={course.id}
                        className="relative flex items-center justify-between gap-4"
                        onPointerEnter={() => setBook(shelved.indexOf(index))}
                        onPointerLeave={() => setBook(-1)}
                      >
                        <button
                          type="button"
                          className="row-button min-h-11 text-base"
                          onClick={() => openCourse(shelved, shelved.indexOf(index))}
                          onFocus={() => setBook(shelved.indexOf(index))}
                          onBlur={() => setBook(-1)}
                        >
                          {tx(course.name)}
                        </button>
                        <span className="shrink-0 tabular-nums">
                          <bdi>{say(course.mark)}</bdi>
                        </span>
                      </li>
                    ) : null,
                  )}
                </ul>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}

const names = { en: shelved.map((index) => courses[index].name.en), ar: shelved.map((index) => courses[index].name.ar) };
const spines = { en: featured.map((index) => courses[index].name.en), ar: featured.map((index) => courses[index].name.ar) };
const marks = featured.map((index) => Number(courses[index].mark));

export function Study() {
  const { ui, tx, locale } = useCopy();
  const { openCourse } = useViewer();
  const [book, setBook] = useState(-1);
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
        <div>
          <Model
            name="books"
            label={ui.booksLabel}
            labels={spines[locale]}
            values={marks}
            focus={book}
            onPick={(index) => openCourse(featured, index)}
            onHover={setBook}
            className="model-books"
          />
          <p className="text-center text-sm text-muted-foreground">{ui.booksHint}</p>
        </div>
        <Marks onPoint={setBook} />
      </div>
      <Library />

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
