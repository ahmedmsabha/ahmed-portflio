import type { ReactNode } from "react";
import { cn } from "cn";
import { FitRule } from "@/components/motion";

export function Section({
  id,
  title,
  intro,
  children,
  className,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("wrap scroll-mt-16 pt-24 md:pt-36", className)}>
      <FitRule />
      <h2 id={`${id}-title`} className="mt-10 max-w-[17ch] text-4xl font-semibold tracking-tight md:text-6xl rtl:tracking-normal">
        {title}
      </h2>
      {intro ? <p className="mt-5 max-w-[58ch] text-lg text-muted-foreground">{intro}</p> : null}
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
