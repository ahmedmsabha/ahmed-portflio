import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { useCopy } from "@/i18n/use-copy";
import type { ModelName } from "@/scene/models/builders";
import type { ModelHandle } from "@/scene/models/stage";

const NOTHING: ReadonlySet<number> = new Set();
const NO_LABELS: string[] = [];
const NO_VALUES: number[] = [];

/** A 3D model of one piece of work. Its code and files load when the visitor gets near it. */
export function Model({
  name,
  label,
  labels = NO_LABELS,
  values = NO_VALUES,
  focus = -1,
  kept = NOTHING,
  onPick,
  onHover,
  className,
}: {
  name: ModelName;
  label: string;
  labels?: string[];
  values?: number[];
  focus?: number;
  kept?: ReadonlySet<number>;
  /** Called with the part that was clicked. */
  onPick?: (index: number) => void;
  onHover?: (index: number) => void;
  className?: string;
}) {
  const { locale } = useCopy();
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<ModelHandle | undefined>(undefined);
  const latest = useRef({ focus, kept, labels, values, onPick, onHover });
  const [state, setState] = useState<"waiting" | "live" | "failed">("waiting");

  useEffect(() => {
    latest.current = { focus, kept, labels, values, onPick, onHover };
    handle.current?.setFocus(focus);
    handle.current?.setKept(kept);
  }, [focus, kept, labels, values, onPick, onHover]);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("@/scene/models/stage")
          .then(async ({ mountModel }) => {
            if (gone) return;
            const { labels, values } = latest.current;
            const made = await mountModel(
              surface,
              name,
              { rtl: locale === "ar", labels, values },
              latest.current.onPick && {
                onPick: (index) => latest.current.onPick?.(index),
                onHover: (index) => latest.current.onHover?.(index),
              },
            );
            if (gone) return made.dispose();
            handle.current = made;
            made.setFocus(latest.current.focus);
            made.setKept(latest.current.kept);
            setState("live");
          })
          .catch(() => {
            // No WebGL: the text beside it says everything the model shows.
            if (!gone) setState("failed");
          });
      },
      { rootMargin: "70% 0px" },
    );
    near.observe(surface);
    return () => {
      gone = true;
      near.disconnect();
      handle.current?.dispose();
      handle.current = undefined;
    };
  }, [name, locale]);

  return (
    <div className={cn("model", className)} data-state={state}>
      <canvas key={locale} ref={canvas} role="img" aria-label={label} />
    </div>
  );
}
