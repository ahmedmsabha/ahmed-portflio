import type { CSSProperties } from "react";
import { useSeen } from "@/lib/use-in-view";

const DOTS = 56;

/** Same idea as the hero: scattered detections settle, then a line is drawn through them. */
export function FitRule() {
  const { ref, seen } = useSeen<HTMLDivElement>(1);
  return (
    <div ref={ref} aria-hidden className="fit-rule" data-seen={seen}>
      {Array.from({ length: DOTS }, (_, i) => {
        const jitter = Math.sin(i * 12.9898) * 43758.5453;
        const y = (jitter - Math.floor(jitter) - 0.5) * (i % 9 === 4 ? 64 : 26);
        return <i key={i} style={{ "--y": `${y.toFixed(1)}px`, "--i": i } as CSSProperties} />;
      })}
    </div>
  );
}
