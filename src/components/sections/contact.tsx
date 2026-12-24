import { Tide } from "@/components/motion";
import { site } from "@/data/site";
import { useCopy } from "@/i18n/use-copy";

export function Contact() {
  const { ui } = useCopy();
  const links = [
    { label: ui.github, href: site.github, value: "ahmedmsabha" },
    { label: ui.linkedin, href: site.linkedin, value: "ahmedmsabha" },
    { label: ui.phone, href: site.phoneHref, value: site.phone },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="sea-end">
      <Tide />
      <div className="wrap py-24 md:py-36">
        <h2 id="contact-title" className="text-5xl font-semibold tracking-tight md:text-7xl rtl:tracking-normal">
          {ui.contactTitle}
        </h2>
        <p className="mt-6 max-w-[54ch] text-lg opacity-90">{ui.contactIntro}</p>
        <p className="mt-12">
          <a href={`mailto:${site.email}`} className="mail" dir="ltr" aria-label={`${ui.email}: ${site.email}`}>
            {site.email}
          </a>
        </p>
        <p className="mt-10">
          <a href={site.cv} download className="btn btn-foam">
            {ui.downloadCv}
          </a>
        </p>
        <dl className="mt-14 flex flex-wrap gap-x-14 gap-y-6">
          {links.map((link) => (
            <div key={link.href}>
              <dt className="text-sm opacity-80">{link.label}</dt>
              <dd className="mt-1">
                <a
                  href={link.href}
                  dir="ltr"
                  className="text-link"
                  {...(link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {link.value}
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
