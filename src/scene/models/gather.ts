import { hue } from "@/lib/hue";
import * as THREE from "three";
import { STILL, at, box, easeOut, group, island, paint, scatter, smooth, tag, textTexture, type Model, type ModelContext, type Paint } from "./kit";
import { makeFigure } from "./moments";
import { things } from "./shelf";

/** Lifts and turns whichever figure the visitor points at. */
function stand(names: string[], size: number) {
  return names.map((name) => {
    const figure = makeFigure(name);
    figure.object.scale.setScalar(size);
    // An unseen box makes thin figures easy to tap.
    const reach = at(new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.5, 1.6)), 0, 1.2, 0);
    reach.visible = false;
    figure.object.add(reach);
    return { ...figure, holder: group(figure.object), out: 0 };
  });
}
type Standing = ReturnType<typeof stand>[number];
function point(item: Standing, on: boolean, seen: number) {
  item.out += ((on ? 1 : 0) - item.out) * (seen === STILL ? 1 : 0.15);
  item.object.position.y = item.out * 0.22;
  item.object.rotation.y = item.out * -0.35;
}
const clock = (seen: number, offset = 0) => (seen === STILL ? 6.3 : seen + offset);

/** The figures of one group, side by side on a strip of sand. */
export function gather({ labels, rtl }: ModelContext): Model {
  const side = rtl ? -1 : 1;
  // Four in a row would be tiny, so they stand in a zigzag.
  const zigzag = labels.length > 3;
  const GAP = zigzag ? 1.2 : 1.72;
  const items = stand(labels, 0.55);
  const half = (items.length * GAP) / 2 + (zigzag ? 0.3 : 0);
  const ground = island(1);
  ground.scale.set(half + 0.3, 1, zigzag ? 1.75 : 1.25);
  const root = group(ground, ...items.map((item) => item.holder));
  return {
    root,
    picks: items.map((item) => item.holder),
    fit: [half + 0.35, zigzag ? 1.62 : 1.2],
    center: [0, zigzag ? 0.3 : 0.5, 0],
    yaw: side * 0.16,
    pitch: zigzag ? 0.42 : 0.24,
    sway: 0.4,
    update({ seen, focus }) {
      items.forEach((item, i) => {
        const drop = easeOut((seen - i * 0.16) / 0.9);
        item.holder.position.set(side * (i - (items.length - 1) / 2) * GAP, (1 - drop) * 1.8, zigzag ? (i % 2 ? 0.7 : -0.7) : 0);
        item.holder.scale.setScalar(Math.max(0.001, drop));
        point(item, i === focus, seen);
        item.update?.(clock(seen, i * 1.3));
      });
    },
  };
}

/**
 * The internships on a ruler of months, so gaps and overlaps show as they were.
 * `labels` are the figures; `values` hold a start month and a length for each, counted from June 2024.
 */
export function timeline({ labels, values, rtl }: ModelContext): Model {
  const side = rtl ? -1 : 1;
  const MONTHS = 28;
  const root = new THREE.Group();
  const colours: Paint[] = [paint.signal, paint.amber, paint.sea, paint.green, paint.ink];
  const items = stand(labels, 1).map((item, i) => {
    const [start, length] = [values[i * 2], values[i * 2 + 1]];
    // Two of them overlap: one takes the back lane, and their figures stand at opposite ends.
    const clash = values.some((other, k) => k % 2 === 0 && k / 2 !== i && other < start + length && start < other + values[k + 1]);
    const early = values.some((other, k) => k % 2 === 0 && k / 2 !== i && other > start && other < start + length);
    const block = box(1, 0.34, 0.8, colours[i % colours.length], 0.05);
    const holder = group(block, item.holder);
    root.add(holder);
    return { ...item, holder, block, inner: item.holder, start, length, lane: clash ? (early ? -0.5 : 0.5) : 0, lean: clash ? (early ? -1 : 1) : 0 };
  });
  const ruler = box(1, 0.16, 2.3, paint.sand, 0.06);
  root.add(at(ruler, 0, -0.08, 0));
  const ticks = Array.from({ length: MONTHS + 1 }, (_, i) => {
    const year = (i + 5) % 12 === 0;
    const tick = box(0.03, 0.03, year ? 2.2 : 0.28, paint.ink, 0.005);
    root.add(tick);
    return { tick, i, year };
  });
  const years = [2024, 2025, 2026].map((year, i) => {
    const sign = tag(String(year), 0.42, { size: [256, 128], px: 70 });
    root.add(sign);
    return { sign, month: [3, 13, 23.5][i] };
  });
  let unit = 0;
  const arrange = (next: number, size: number) => {
    unit = next;
    ruler.scale.x = MONTHS * unit + 0.5;
    ticks.forEach(({ tick, i, year }) => at(tick, side * (i - MONTHS / 2) * unit, 0.005, year ? 0 : 0.98));
    years.forEach(({ sign, month }) => sign.position.set(side * (month - MONTHS / 2) * unit, 0.02, 1.5));
    items.forEach((item) => {
      item.block.scale.x = item.length * unit - 0.06;
      item.inner.position.set(side * item.lean * (item.length * unit * 0.46), 0.17, 0);
      item.object.scale.setScalar(size);
    });
  };
  return {
    root,
    picks: items.map((item) => item.holder),
    fit: [6.4, 1.7],
    center: [0, 0.75, 0],
    yaw: side * 0.12,
    pitch: 0.34,
    sway: 0.3,
    layout(aspect) {
      const wide = aspect > 1.6;
      const next = wide ? 0.44 : 0.235;
      if (next !== unit) arrange(next, wide ? 0.62 : 0.4);
      return wide ? { fit: [6.75, 1.75], center: [0, 0.75, 0] } : { fit: [3.6, 2], center: [0, 0.5, 0] };
    },
    update({ seen, focus }) {
      items.forEach((item, i) => {
        const drop = easeOut((seen - (items.length - 1 - i) * 0.2) / 1);
        item.holder.position.set(side * (item.start + item.length / 2 - MONTHS / 2) * unit, 0.17 + (1 - drop) * 2.6, item.lane);
        item.holder.scale.setScalar(Math.max(0.001, drop));
        point(item, i === focus, seen);
        item.update?.(clock(seen, i));
      });
    },
  };
}

const INKS: [Paint, string][] = [
  [paint.sea, "#ffffff"],
  [paint.amber, hue.ink],
  [paint.signal, "#ffffff"],
];

/** Every tool as a brick in one wall. `values` give each brick's group. */
export function wall({ labels, values, rtl }: ModelContext): Model {
  const side = rtl ? -1 : 1;
  const [TALL, DEEP] = [0.56, 0.62];
  const root = new THREE.Group();
  const bricks = labels.map((label, i) => {
    const [material, ink] = INKS[values[i]];
    const w = 0.62 + label.length * 0.145;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.96, TALL * 0.86),
      new THREE.MeshBasicMaterial({ map: textTexture(label, { size: [Math.round((w * 0.96 * 104) / (TALL * 0.86)), 104], px: 50, color: ink }), transparent: true }),
    );
    const brick = group(box(w - 0.05, TALL - 0.05, DEEP, material, 0.06), at(face, 0, 0, DEEP / 2 + 0.006));
    const holder = group(brick);
    root.add(holder);
    return { holder, brick, w, home: new THREE.Vector3(), out: 0 };
  });
  const base = box(1, 0.2, 1.3, paint.sand, 0.06);
  root.add(at(base, 0, -0.1, 0));
  let room = 0;
  let size = { width: 0, height: 0 };
  const arrange = (width: number) => {
    room = width;
    const rows: number[][] = [];
    // The last group is the foundation. Within a group the bricks keep the list's order.
    for (const kind of [2, 1, 0]) {
      const own = bricks.flatMap((_, i) => (values[i] === kind ? [i] : []));
      const total = own.reduce((sum, i) => sum + bricks[i].w, 0);
      const count = Math.ceil(total / width);
      const layers: number[][] = Array.from({ length: count }, () => []);
      let row = 0;
      let used = 0;
      for (const i of own) {
        if (used && used + bricks[i].w / 2 > total / count && row < count - 1) [row, used] = [row + 1, 0];
        layers[row].push(i);
        used += bricks[i].w;
      }
      rows.push(...layers.reverse());
    }
    let widest = 0;
    rows.forEach((row, r) => {
      const long = row.reduce((sum, i) => sum + bricks[i].w, 0);
      widest = Math.max(widest, long);
      let x = -long / 2;
      for (const i of row) {
        bricks[i].home.set(side * (x + bricks[i].w / 2), (r + 0.5) * TALL, (scatter(i) - 0.5) * 0.08);
        x += bricks[i].w;
      }
    });
    base.scale.x = widest + 0.7;
    size = { width: widest, height: rows.length * TALL };
  };
  return {
    root,
    picks: bricks.map((brick) => brick.holder),
    fit: [6, 2],
    center: [0, 1.5, 0],
    yaw: side * -0.14,
    pitch: 0.16,
    sway: 0.35,
    layout(aspect) {
      const width = aspect > 1.6 ? 9.4 : 4.5;
      if (width !== room) arrange(width);
      return { fit: [size.width / 2 + 0.45, size.height / 2 + 0.3], center: [0, size.height / 2 - 0.05, 0] };
    },
    update({ seen, focus }) {
      bricks.forEach((item, i) => {
        const drop = easeOut((seen - item.home.y * 0.22 - scatter(i) * 0.3) / 0.8);
        item.out += ((i === focus ? 1 : 0) - item.out) * (seen === STILL ? 1 : 0.18);
        item.holder.position.copy(item.home);
        item.holder.position.y += (1 - drop) * 3;
        item.holder.rotation.z = (1 - drop) * (scatter(i + 4) - 0.5) * 1.6;
        item.holder.scale.setScalar(Math.max(0.001, drop));
        item.brick.position.z = item.out * 0.5;
      });
    },
  };
}

/** One figure on its own, large. */
export function scene({ labels: [name], rtl }: ModelContext): Model {
  const side = rtl ? -1 : 1;
  const figure = makeFigure(name);
  const holder = group(figure.object);
  return {
    root: group(island(2.15), holder),
    fit: [2.2, 1.75],
    center: [0, 1.05, 0],
    yaw: side * 0.2,
    pitch: 0.24,
    sway: 0.8,
    update({ seen }) {
      const land = easeOut(seen / 0.9);
      holder.position.y = (1 - land) * 2.6;
      holder.rotation.y = (1 - land) * side * -4;
      holder.scale.setScalar(Math.max(0.001, 0.3 + land * 0.7));
      figure.update?.(clock(Math.max(0, seen === STILL ? seen : seen - 0.5)));
    },
  };
}

/**
 * One tool, with the projects that use it standing around its brick.
 * `labels[0]` is the tool; the rest name figures, or "shelf:3" for an object from the shelf. `values[0]` is its group.
 */
export function tool({ labels: [name, ...used], values, rtl }: ModelContext): Model {
  const side = rtl ? -1 : 1;
  const [material, ink] = INKS[values[0]];
  const w = 1.5 + name.length * 0.17;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.94, 0.8), new THREE.MeshBasicMaterial({ map: textTexture(name, { size: [Math.round(w * 220), 188], px: 96, color: ink }), transparent: true }));
  const brick = group(box(w, 1, 0.9, material, 0.1), at(face, 0, 0, 0.456));
  const moved = used.map((key) => {
    const figure = key.startsWith("shelf:") ? { object: things[Number(key.slice(6))](), update: undefined } : makeFigure(key);
    if (!key.startsWith("shelf:")) figure.object.scale.setScalar(0.42);
    const reach = at(new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, 1)), 0, 0.6, 0);
    reach.visible = false;
    return { ...figure, holder: group(figure.object, reach), out: 0 };
  });
  const ground = island(3);
  const root = group(ground, brick, ...moved.map((item) => item.holder));
  return {
    root,
    picks: moved.map((item) => item.holder),
    fit: [3.1, 2.1],
    center: [0, 0.75, 0],
    yaw: side * 0.08,
    pitch: 0.42,
    sway: 0.5,
    update({ seen, focus }) {
      const land = easeOut(seen / 0.8);
      const lifted = used.length ? 1.55 : 0.5;
      brick.position.set(0, lifted + (1 - land) * 2.5 + (used.length ? Math.sin(clock(seen) * 1.1) * 0.05 : 0), used.length ? -0.5 : 0);
      brick.rotation.x = (1 - land) * -1.5;
      moved.forEach((item, i) => {
        const out = easeOut((seen - 0.5 - i * 0.12) / 0.8);
        // They stand on an arc in front of the brick, then close the ring behind it.
        const spread = Math.min(Math.PI * 1.35, (moved.length - 1) * 0.62);
        const a = Math.PI / 2 + side * (spread / 2 - (moved.length > 1 ? (i / (moved.length - 1)) * spread : 0));
        item.holder.position.set(Math.cos(a) * 2.2 * out, smooth(1 - out) * 1.4, Math.sin(a) * 2 * out - 0.1);
        item.out += ((i === focus ? 1 : 0) - item.out) * (seen === STILL ? 1 : 0.15);
        item.holder.scale.setScalar(Math.max(0.001, out * (0.85 + item.out * 0.18)));
        item.update?.(clock(seen, i));
      });
    },
  };
}
