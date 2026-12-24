import { useEffect, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { Menu, Moon, Pause, Play, Sun } from "lucide-react";
import { useCopy } from "@/i18n/use-copy";
import { setStill, useStill } from "@/lib/motion";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

function applyTheme(next: "light" | "dark") {
  document.documentElement.classList.toggle("dark", next === "dark");
  localStorage.setItem("theme", next);
}

export function Header() {
  const { locale, ui } = useCopy();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const still = useStill();
  const motionLabel = still ? ui.playMotion : ui.pauseMotion;
  const MotionIcon = still ? Play : Pause;
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(`#${entry.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const section of document.querySelectorAll("main > section[id]")) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    if (still || !document.startViewTransition) return applyTheme(next);
    const box = event.currentTarget.getBoundingClientRect();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document
      .startViewTransition(() => applyTheme(next))
      .ready.then(() =>
        document.documentElement.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.77, 0, 0.175, 1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {});
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${
        scrolled
          ? "border-border bg-background/85 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <a href="#top" className="flex min-h-11 items-center text-sm font-semibold whitespace-nowrap sm:text-base">
          {ui.name}
        </a>
        <nav aria-label={ui.navLabel} className="hidden items-center gap-5 lg:flex">
          {ui.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link"
              aria-current={current === item.href ? "true" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Link
            to={ui.langHref}
            hrefLang={locale === "ar" ? "en" : "ar"}
            className="flex min-h-11 items-center rounded-full px-3 text-sm hover:bg-muted"
          >
            {ui.langLabel}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="hidden size-11 rounded-full lg:inline-flex"
            aria-label={motionLabel}
            title={motionLabel}
            onClick={() => setStill(!still)}
          >
            <MotionIcon />
          </Button>
          <Button variant="ghost" size="icon" className="size-11 rounded-full" aria-label={ui.theme} title={ui.theme} onClick={toggleTheme}>
            <Sun className="hidden dark:block" />
            <Moon className="block dark:hidden" />
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={<Button variant="ghost" size="icon" className="size-11 rounded-full lg:hidden" aria-label={ui.openMenu} />}
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side={locale === "ar" ? "left" : "right"} className="w-72" closeLabel={ui.close}>
              <SheetHeader>
                <SheetTitle >{ui.menu}</SheetTitle>
              </SheetHeader>
              <nav aria-label={ui.mobileNav} className="flex flex-col gap-1 px-4">
                {ui.nav.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-2 py-3 text-base hover:bg-muted"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className="border-t border-border px-4 pt-3">
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-base hover:bg-muted"
                  onClick={() => setStill(!still)}
                >
                  <MotionIcon className="size-4" aria-hidden />
                  {motionLabel}
                </button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
