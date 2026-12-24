import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { useCopy } from "@/i18n/use-copy";
import { isStill, onMotionChange } from "@/lib/motion";
import type { ShoreScene } from "@/scene/shore-scene";

/** Scroll progress at which each caption takes over. 0 is the opening view. */
const STAGES = [0.24, 0.52, 0.75];

async function fetchModel() {
  // Phones get the same model with half-size textures.
  const small = Math.min(window.innerWidth, window.innerHeight) < 768;
  const response = await fetch(small ? "/scene/shore-small.glb" : "/scene/shore.glb");
  if (!response.ok) throw new Error(`Model: ${response.status}`);
  return response.arrayBuffer();
}

/** Resolves once the text has painted and the browser has a spare moment. */
const settled = () =>
  new Promise<void>((resolve) => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => resolve(), { timeout: 1200 });
    else setTimeout(resolve, 150);
  });

export function Hero() {
  const { locale, ui } = useCopy();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const first = useRef<HTMLElement>(null);
  const stable = useRef<HTMLElement>(null);
  const kept = useRef<HTMLElement>(null);
  const [state, setState] = useState<"loading" | "live" | "still">("loading");
  const [stage, setStage] = useState(0);
  const [lifted, setLifted] = useState(false);

  useEffect(() => {
    const section = root.current;
    const surface = canvas.current;
    if (!section || !surface) return;

    let scene: ShoreScene | undefined;
    let cancelled = false;
    let started = false;

    const progress = () => {
      const room = section.offsetHeight - window.innerHeight;
      return room > 0 ? Math.min(1, Math.max(0, -section.getBoundingClientRect().top / room)) : 0;
    };
    const onScroll = () => {
      const p = progress();
      scene?.setProgress(p);
      setLifted(p > 0.035);
      setStage(STAGES.filter((at) => p >= at).length);
    };
    const isNight = () => document.documentElement.classList.contains("dark");
    const themeWatcher = new MutationObserver(() => scene?.setNight(isNight()));
    const viewWatcher = new IntersectionObserver(([entry]) => scene?.setVisible(entry.isIntersecting));

    async function start() {
      started = true;
      try {
        await settled();
        if (cancelled) return;
        const [{ createShoreScene }, model] = await Promise.all([import("@/scene/shore-scene"), fetchModel()]);
        if (cancelled || !surface) return;
        const made = await createShoreScene({
          canvas: surface,
          model,
          mirrored: locale === "ar",
          night: isNight(),
          onReady: () => {
            if (!cancelled) setState("live");
          },
          onStats: (stats) => {
            if (first.current) first.current.textContent = `${stats.first.toFixed(1)}°`;
            if (stable.current) stable.current.textContent = `${stats.stable.toFixed(1)}°`;
            if (kept.current) kept.current.textContent = `${stats.kept}/${stats.total}`;
          },
        });
        if (cancelled) return made.dispose();
        scene = made;
        scene.setNight(isNight());
        if (isStill()) scene.setStill(true);
        onScroll();
        viewWatcher.observe(section!);
      } catch {
        // No WebGL, or the model did not load: the still picture and captions remain.
        if (!cancelled) setState("still");
      }
    }

    if (isStill()) setState("still");
    else void start();
    const stopListening = onMotionChange(() => {
      scene?.setStill(isStill());
      // The live scene is taller than the picture, so swap it in only where the page won’t jump.
      if (started || isStill() || window.scrollY > window.innerHeight * 0.5) return;
      setState("loading");
      void start();
    });

    themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelled = true;
      stopListening();
      window.removeEventListener("scroll", onScroll);
      themeWatcher.disconnect();
      viewWatcher.disconnect();
      scene?.dispose();
    };
  }, [locale]);

  return (
    <section ref={root} id="top" className="shore" data-state={state} data-stage={stage} data-lifted={lifted}>
      <div className="shore-stage">
        <picture className="shore-still">
          <img src="/scene/shore-day.webp" alt={ui.sceneLabel} className="dark:hidden" loading="lazy" />
          <img src="/scene/shore-night.webp" alt={ui.sceneLabel} className="hidden dark:block" loading="lazy" />
        </picture>
        <canvas key={locale} ref={canvas} role="img" aria-label={ui.sceneLabel} className="shore-canvas" />

        <div className="shore-title wrap">
          <h1>
            <span>{ui.heroFirst}</span> <span>{ui.heroLast}</span>
          </h1>
          <p className="shore-lede">{ui.heroLede}</p>
          <p className="shore-actions">
            <a href="#research" className="btn btn-solid">
              {ui.seeWork}
            </a>
            <a href={site.cv} download className="btn btn-quiet">
              {ui.downloadCv}
            </a>
            <a href={`mailto:${site.email}`} className="btn btn-quiet">
              {ui.emailMe}
            </a>
          </p>
        </div>

        <div className="shore-captions wrap">
          <ol>
            {ui.steps.map((step, index) => (
              <li key={step.title} data-on={stage === index + 1}>
                <h2>{step.title}</h2>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <dl className="shore-readout" aria-hidden>
            <div>
              <dt>{ui.firstVersion}</dt>
              <dd ref={first} dir="ltr">0.0°</dd>
            </div>
            <div data-on={stage >= 2}>
              <dt>{ui.keptPoints}</dt>
              <dd ref={kept} dir="ltr">0/64</dd>
            </div>
            <div data-on={stage >= 3} className="is-signal">
              <dt>{ui.fourthVersion}</dt>
              <dd ref={stable} dir="ltr">0.0°</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
