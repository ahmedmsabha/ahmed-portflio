import { Link } from "react-router-dom";
import { Community } from "@/components/sections/community";
import { Contact } from "@/components/sections/contact";
import { Engineering } from "@/components/sections/engineering";
import { Header } from "@/components/sections/header";
import { Hero } from "@/components/sections/hero";
import { Research } from "@/components/sections/research";
import { Study } from "@/components/sections/study";
import { Seo } from "@/components/seo";
import { ViewerProvider } from "@/components/viewer";
import { useCopy } from "@/i18n/use-copy";

export default function App() {
  const { ui } = useCopy();

  return (
    <ViewerProvider>
      <Seo />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-background focus:px-4 focus:py-3"
      >
        {ui.skip}
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Study />
        <Research />
        <Engineering />
        <Community />
        <Contact />
      </main>
      <footer className="sea-foot">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 py-8 text-sm">
          <p className="max-w-[60ch]">{ui.footer}</p>
          <Link to={ui.langHref} hrefLang={ui.langHref === "/ar" ? "ar" : "en"} className="text-link">
            {ui.langLabel}
          </Link>
        </div>
      </footer>
    </ViewerProvider>
  );
}
