import type { ReactNode } from "react";
import { cn } from "cn";
import type { Picture } from "@/lib/pictures";
import { Dots } from "@/components/motion";

export function Section({
  id,
  title,
  intro,
  children,
  className,
}: {
  id: Picture;
  title: string;
  intro?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("wrap scroll-mt-16 pt-24 md:pt-36", className)}>
      <div className="section-head">
      <Dots picture={id} />
      <h2 id={`${id}-title`} className="max-w-[17ch] text-4xl font-semibold tracking-tight md:text-6xl rtl:tracking-normal">
        {title}
      </h2>
      {intro ? <p className="mt-5 max-w-[58ch] text-lg text-muted-foreground">{intro}</p> : null}
      </div>
      <div className="mt-12 md:mt-16">{children}</div>
    </section>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a href={href} className="text-link" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}
