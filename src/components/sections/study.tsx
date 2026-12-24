import { useState, type CSSProperties } from "react";
import { Model } from "@/components/model";
import { Count } from "@/components/motion";
import { useMark } from "@/components/viewer";
import { useViewer } from "@/components/viewer-context";
import { certificateFields, certificates } from "@/data/certificates";
import { degrees } from "@/data/content";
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
            <Count value={String(courses[course].mark)} />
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

const certificateLabels = [...certificates.map((item) => item.title), ...certificates.map((item) => item.issuer)];
const certificateKinds = certificates.map((item) => item.group);

function Certificates() {
  const { ui, tx } = useCopy();
  const { openCertificate } = useViewer();
  const [focus, setFocus] = useState(-1);
  return (
    <div className="mt-24 md:mt-32">
      <h3 className="text-2xl font-semibold tracking-tight md:text-3xl rtl:tracking-normal">{ui.certTitle}</h3>
      <p className="mt-3 max-w-[58ch] text-muted-foreground">{ui.certNote}</p>
      <Model
        name="gallery"
        label={ui.galleryLabel}
        labels={certificateLabels}
        values={certificateKinds}
        focus={focus}
        onPick={openCertificate}
        onHover={setFocus}
        className="model-gallery mt-6"
      />
      <p className="model-hint">{focus >= 0 ? <bdi>{certificates[focus].title}</bdi> : ui.galleryHint}</p>
      <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
        {certificateFields.map((field, group) => (
          <section key={field.en} aria-label={tx(field)}>
            <h4 className="text-lg font-semibold">{tx(field)}</h4>
            <ul className="mt-2">
              {certificates.map((item, index) =>
                item.group === group ? (
                  <li
                    key={item.id}
                    className="relative border-b border-border py-3"
                    onPointerEnter={() => setFocus(index)}
                    onPointerLeave={() => setFocus(-1)}
                  >
                    <button
                      type="button"
                      className="row-button font-medium"
                      onClick={() => openCertificate(index)}
                      onFocus={() => setFocus(index)}
                      onBlur={() => setFocus(-1)}
                    >
                      <bdi lang="en">{item.title}</bdi>
                    </button>
                    <p className="text-sm text-muted-foreground">
                      <bdi lang="en">{item.issuer}</bdi>
                      {ui.comma}
                      {tx(item.issued)}
                    </p>
                  </li>
                ) : null,
              )}
            </ul>
          </section>
        ))}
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
                <span className="rtl:block rtl:text-end"><Count value={degree.result} /></span>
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

      <Certificates />
    </Section>
  );
}
