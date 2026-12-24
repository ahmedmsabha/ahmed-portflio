/**
 * A browser port of the line-fitting steps in github.com/ahmedmsabha/shoreline-tracker.
 * Version 1: one least-squares line through every detection.
 * Version 4: robust (Welsch) fit, drop points far from it, fit again, average the
 * last 15 frames, and hold the last stable line when the angle jumps by over 15°.
 * Detections are simulated here; the fitting is not.
 */
export type Line = { slope: number; offset: number };

const FRAMES = 15;
const MAX_JUMP = (15 * Math.PI) / 180;
const WELSCH = 1.1;
/** Stands in for the 25 px limit, in scene units. */
export const KEEP_WITHIN = 1.7;

/** Weighted least squares for x = slope * z + offset. */
export function fitLine(xs: Float32Array, zs: Float32Array, weight: (i: number) => number): Line {
  let sw = 0, sz = 0, sx = 0, szz = 0, szx = 0;
  for (let i = 0; i < xs.length; i++) {
    const w = weight(i);
    sw += w;
    sz += w * zs[i];
    sx += w * xs[i];
    szz += w * zs[i] * zs[i];
    szx += w * zs[i] * xs[i];
  }
  const det = sw * szz - sz * sz;
  if (sw < 1e-6 || Math.abs(det) < 1e-6) return { slope: 0, offset: sw > 0 ? sx / sw : 0 };
  const slope = (sw * szx - sz * sx) / det;
  return { slope, offset: (sx - slope * sz) / sw };
}

const distance = (line: Line, x: number, z: number) =>
  Math.abs(x - line.slope * z - line.offset) / Math.hypot(1, line.slope);

export function createTracker(count: number) {
  const kept = new Uint8Array(count);
  const history: Line[] = [];
  let stable: Line | null = null;

  return {
    kept,
    update(xs: Float32Array, zs: Float32Array) {
      const first = fitLine(xs, zs, () => 1);

      let robust = first;
      for (let pass = 0; pass < 10; pass++) {
        const previous = robust;
        // Start with a wide loss and tighten it, so the fit can walk away from outliers.
        const c = WELSCH * Math.max(1, 4 - pass * 0.5);
        robust = fitLine(xs, zs, (i) => Math.exp(-((distance(previous, xs[i], zs[i]) / c) ** 2)));
      }

      let keptCount = 0;
      for (let i = 0; i < count; i++) {
        kept[i] = distance(robust, xs[i], zs[i]) < KEEP_WITHIN ? 1 : 0;
        keptCount += kept[i];
      }
      const refit = keptCount > 8 ? fitLine(xs, zs, (i) => kept[i]) : robust;

      const jumped = stable && Math.abs(Math.atan(refit.slope) - Math.atan(stable.slope)) > MAX_JUMP;
      if (!jumped) {
        history.push(refit);
        if (history.length > FRAMES) history.shift();
        stable = {
          slope: history.reduce((sum, l) => sum + l.slope, 0) / history.length,
          offset: history.reduce((sum, l) => sum + l.offset, 0) / history.length,
        };
      }
      return { first, stable: stable ?? refit, keptCount };
    },
  };
}
