import { useEffect, useRef, type RefObject } from "react";
import { useCopy } from "@/i18n/use-copy";
import { isStill, onMotionChange } from "@/lib/motion";
import { useSeen } from "@/lib/use-in-view";
import { pictureOf, type Picture } from "@/lib/pictures";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const noise = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/** Runs `draw` once per frame while the canvas is on screen, until `draw` returns false. */
function useCanvas(
  canvas: RefObject<HTMLCanvasElement | null>,
  make: (canvas: HTMLCanvasElement, pen: CanvasRenderingContext2D) => { draw: (now: number, dt: number) => boolean; stop?: () => void },
  key: string,
) {
  const maker = useRef(make);
  useEffect(() => {
    maker.current = make;
  });
  useEffect(() => {
    const surface = canvas.current;
    const pen = surface?.getContext("2d");
    if (!surface || !pen) return;
    let running = 0;
    let last = 0;
    let visible = false;
    // Made when it first comes into view, so it costs nothing while the page loads.
    let made: ReturnType<typeof make> | undefined;
    const tick = (now: number) => {
      running = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      made ??= maker.current(surface, pen);
      if (made.draw(now / 1000, dt)) wake();
      else last = 0;
    };
    const wake = () => {
      if (!running && visible && !document.hidden) running = requestAnimationFrame(tick);
    };
    const measure = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      surface.width = Math.round(surface.clientWidth * ratio);
      surface.height = Math.round(surface.clientHeight * ratio);
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      wake();
    };
    const size = new ResizeObserver(measure);
    size.observe(surface);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    view.observe(surface);
    const theme = new MutationObserver(wake);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const offMotion = onMotionChange(wake);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("pointermove", wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(running);
      made?.stop?.();
      size.disconnect();
      view.disconnect();
      theme.disconnect();
      offMotion();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [canvas, key]);
}

/**
 * The hero's idea, carried through the page: scattered detections settle onto a line,
 * then most of them lift off and draw what the section is about. Scrolling drives it.
 */
export function Dots({ picture }: { picture: Picture }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { locale } = useCopy();
  useCanvas(
    canvas,
    (surface, pen) => {
      const small = innerWidth < 768;
      const targets = pictureOf(picture, small ? 260 : 460);
      const count = targets.length;
      const pushX = new Float32Array(count);
      const pushY = new Float32Array(count);
      const mouse = { x: -999, y: -999 };
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        mouse.x = event.clientX;
        mouse.y = event.clientY;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      let shown = -1;
      return {
        stop: () => window.removeEventListener("pointermove", onMove),
        draw: (_, dt) => {
          const w = surface.clientWidth;
          const h = surface.clientHeight;
          const box = surface.getBoundingClientRect();
          const still = isStill();
          const target = still ? 1 : clamp(((innerHeight - box.top) / innerHeight - 0.08) / 0.62);
          if (shown < 0 || still) shown = target;
          shown += (target - shown) * (1 - Math.exp(-dt * 6));
          const style = getComputedStyle(surface);
          const [main, other] = [style.getPropertyValue("--primary"), style.getPropertyValue("--foreground")];
          const rtl = locale === "ar";
          const line = 32;
          const tall = small ? 150 : Math.min(h - 40, 270);
          const left = small ? (w - tall) / 2 : rtl ? 0 : w - tall - 8;
          const top = small ? 52 : 40;
          pen.clearRect(0, 0, w, h);

          // The line draws itself once the dots have settled on it.
          const drawn = smooth((shown - 0.28) / 0.22) * w;
          pen.fillStyle = main;
          pen.fillRect(rtl ? w - drawn : 0, line - 1, drawn, 2);

          let restless = Math.abs(target - shown) > 0.0008;
          const mx = mouse.x - box.left;
          const my = mouse.y - box.top;
          for (let i = 0; i < count; i++) {
            const late = noise(i + 7);
            const share = (i + 0.5) / count;
            const along = (rtl ? 1 - share : share) * w;
            const settle = smooth((shown - late * 0.12) / 0.24);
            const lift = smooth((shown - 0.46 - late * 0.24) / 0.28);
            const fromY = line + (noise(i) - 0.5) * (i % 9 === 4 ? 62 : 26) * (1 - settle);
            const [tx, ty] = targets[i];
            const arc = Math.sin(lift * Math.PI) * (noise(i + 31) - 0.5) * 90;
            const x = along + (left + tx * tall - along) * lift;
            const y = fromY + (top + ty * tall - fromY) * lift + arc;
            const [dx, dy] = [x - mx, y - my];
            const near = still ? 0 : Math.max(0, 1 - Math.hypot(dx, dy) / 58) * lift;
            const reach = Math.hypot(dx, dy) || 1;
            const ease = 1 - Math.exp(-dt * 9);
            pushX[i] += ((dx / reach) * near * 26 - pushX[i]) * ease;
            pushY[i] += ((dy / reach) * near * 26 - pushY[i]) * ease;
            restless ||= Math.abs(pushX[i]) + Math.abs(pushY[i]) > 0.15;
            pen.fillStyle = i % 6 === 2 ? other : main;
            pen.globalAlpha = clamp(shown * 9 - late);
            pen.beginPath();
            pen.arc(x + pushX[i], y + pushY[i], small ? 1.9 : 2.5, 0, Math.PI * 2);
            pen.fill();
          }
          pen.globalAlpha = 1;
          return restless;
        },
      };
    },
    `${picture}-${locale}`,
  );
  return <canvas ref={canvas} aria-hidden className="dots" />;
}

/** The edge where the page meets the sea, with a small boat that sails as you scroll. */
export function Tide() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { locale } = useCopy();
  useCanvas(
    canvas,
    (surface, pen) => {
      let time = 2;
      let sailed = -1;
      return {
        draw: (_, dt) => {
          const still = isStill();
          if (!still) time += dt;
          const w = surface.clientWidth;
          const h = surface.clientHeight;
          const box = surface.getBoundingClientRect();
          const style = getComputedStyle(surface);
          const read = (name: string) => style.getPropertyValue(name);
          const goal = clamp((innerHeight - box.top) / (innerHeight * 1.1));
          if (sailed < 0 || still) sailed = goal;
          sailed += (goal - sailed) * (1 - Math.exp(-dt * 3));
          const wave = (x: number, layer: number) =>
            h * (0.5 + layer * 0.14) + Math.sin(x * 0.011 + time * (0.7 - layer * 0.12) + layer * 2) * (9 - layer * 1.5) + Math.sin(x * 0.023 - time * 0.5 + layer) * 4;
          const fill = (layer: number, alpha: number) => {
            pen.globalAlpha = alpha;
            pen.fillStyle = read("--sea");
            pen.beginPath();
            pen.moveTo(0, h + 1);
            for (let x = 0; x <= w + 8; x += 8) pen.lineTo(x, wave(x, layer));
            pen.lineTo(w + 8, h + 1);
            pen.fill();
          };
          pen.clearRect(0, 0, w, h);
          fill(0, 0.22);
          pen.globalAlpha = 1;
          const rtl = locale === "ar";
          const x = (rtl ? 1 - sailed * 0.72 - 0.08 : sailed * 0.72 + 0.08) * w;
          pen.save();
          pen.translate(x, wave(x, 1) - 1);
          pen.rotate(Math.atan2(wave(x + 14, 1) - wave(x - 14, 1), 28) * 0.8);
          if (rtl) pen.scale(-1, 1);
          pen.fillStyle = read("--foreground");
          pen.fill(new Path2D("M-24 -4 H25 C20 7 12 10 0 10 H-12 C-19 9 -22 4 -24 -4Z M-1.2 -52 H1.2 V-4 H-1.2Z"));
          pen.fillStyle = read("--primary");
          pen.fill(new Path2D("M3.5 -50 C17 -38 23 -22 24 -9 H3.5Z"));
          pen.fillStyle = read("--boat");
          pen.fill(new Path2D("M-3.5 -43 C-11 -31 -16 -20 -18 -9 H-3.5Z"));
          pen.restore();
          fill(1, 0.5);
          fill(2, 1);
          pen.globalAlpha = 1;
          return !still || Math.abs(goal - sailed) > 0.001;
        },
      };
    },
    locale,
  );
  return <canvas ref={canvas} aria-hidden className="tide" />;
}

/** Counts a figure up when it comes into view. Readers get the real value from the start. */
export function Count({ value }: { value: string }) {
  const { ref, seen } = useSeen<HTMLSpanElement>(0.6);
  const text = useRef<HTMLSpanElement>(null);
  const [whole] = value.match(/^[\d.]+/) ?? [""];
  useEffect(() => {
    const target = text.current;
    if (!seen || !target || !whole || isStill()) return;
    const digits = whole.split(".")[1]?.length ?? 0;
    const rest = value.slice(whole.length);
    const begun = performance.now();
    let frame = 0;
    target.style.fontVariantNumeric = "tabular-nums";
    const step = (now: number) => {
      const k = clamp((now - begun) / 1100);
      target.textContent = (Number(whole) * (1 - (1 - k) ** 4)).toFixed(digits) + rest;
      if (k < 1) frame = requestAnimationFrame(step);
      else target.style.fontVariantNumeric = "";
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      target.textContent = value;
    };
  }, [seen, value, whole]);
  return (
    <span ref={ref} className="relative">
      <span className="sr-only">{value}</span>
      <span ref={text} aria-hidden>
        {value}
      </span>
    </span>
  );
}
