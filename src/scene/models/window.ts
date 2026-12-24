import { hue } from "@/lib/hue";
import * as THREE from "three";
import { STILL, at, ball, box, clamp01, easeOut, group, island, paint, rod, scatter, smooth, tag, type Model, type ModelContext, type Paint } from "./kit";
import { makeFigure } from "./moments";
import { pane, screen } from "./products";
import { things } from "./shelf";

type Add = (x: number, y: number, w: number, h: number, material: Paint, z?: number) => THREE.Object3D;
type Sketch = { phone?: boolean; draw: (add: Add, root: THREE.Group) => ((time: number) => void) | void };

/** Drawn windows for projects with no screenshot worth showing. The page says they are drawings. */
const sketches: Record<string, Sketch> = {
  vidly: {
    draw(add, root) {
      add(-0.8, 0.42, 2.7, 1.55, paint.ink);
      add(-0.8, 0.05, 2.5, 0.62, paint.sea, 0.1);
      const sun = at(ball(0.24, paint.amber), -0.2, 0.62, 0.12);
      const play = at(ball(0.3, paint.signal), -0.8, 0.42, 0.28);
      play.scale.z = 0.35;
      const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), paint.white);
      root.add(sun, play, at(arrow, -0.8, 0.42, 0.42));
      add(-0.8, -0.27, 2.5, 0.05, paint.foam, 0.14);
      const done = add(-0.8, -0.27, 2.5, 0.07, paint.signal, 0.16);
      const knob = at(ball(0.075, paint.signal), 0, -0.27, 0.18);
      root.add(knob);
      add(-1.2, -0.62, 1.9, 0.13, paint.ink);
      const ideas = [0, 1, 2].map((i) => add(-1.72 + i * 0.86, -1.02, 0.74, 0.26, i ? paint.foam : paint.amber, 0.08));
      for (let i = 0; i < 4; i++) {
        add(1.02, 0.95 - i * 0.62, 0.72, 0.46, [paint.amber, paint.sea, paint.signal, paint.ink][i], 0.06);
        add(1.78, 1.05 - i * 0.62, 0.6, 0.08, paint.ink);
        add(1.7, 0.86 - i * 0.62, 0.44, 0.06, paint.foam);
      }
      return (t) => {
        const k = 0.1 + ((t * 0.06) % 0.9);
        done.scale.x = k;
        done.position.x = -2.05 + 1.25 * k;
        knob.position.x = -2.05 + 2.5 * k;
        ideas.forEach((idea, i) => (idea.position.z = 0.08 + Math.max(0, Math.sin(t * 1.6 - i * 0.9)) * 0.12));
      };
    },
  },
  penspace: {
    draw(add) {
      add(0, 1.12, 4.1, 0.26, paint.foam);
      for (let i = 0; i < 6; i++) add(-1.85 + i * 0.3, 1.12, 0.17, 0.13, i === 1 ? paint.signal : paint.ink, 0.06);
      add(-0.85, 0.72, 2.3, 0.2, paint.ink);
      const rows = [0, 1, 2, 3, 4].map((i) => ({ w: [2.5, 2.35, 2.55, 2.1, 1.4][i], bar: add(0, 0.38 - i * 0.24, [2.5, 2.35, 2.55, 2.1, 1.4][i], 0.09, paint.foam) }));
      add(1.38, 0.1, 1.25, 1.3, paint.sea);
      add(1.38, -0.25, 1.25, 0.6, paint.amber, 0.09);
      add(-1.6, -1.12, 0.75, 0.28, paint.signal, 0.08);
      const caret = add(0, 0, 0.04, 0.2, paint.signal, 0.08);
      return (t) => {
        const k = (t * 1.2) % 8;
        rows.forEach(({ w, bar }, i) => {
          const typed = Math.max(0.001, smooth(k - i));
          bar.scale.x = typed;
          bar.position.x = -2 + (w * typed) / 2;
          if (k >= i && k < i + 1) caret.position.set(-1.96 + w * typed, bar.position.y, 0.1);
        });
      };
    },
  },
  broadify: {
    draw(add) {
      const cards: Paint[] = [paint.amber, paint.signal, paint.sea];
      for (let c = 0; c < 3; c++) {
        add(-1.42 + c * 1.42, -0.05, 1.3, 2.5, paint.foam);
        add(-1.72 + c * 1.42, 1.04, 0.5, 0.1, paint.ink, 0.06);
        for (let i = 0; i < 3 - c; i++) {
          add(-1.42 + c * 1.42, 0.68 - i * 0.6, 1.12, 0.48, paint.white, 0.07);
          add(-1.75 + c * 1.42, 0.8 - i * 0.6, 0.3, 0.09, cards[(c + i) % 3], 0.13);
          add(-1.55 + c * 1.42, 0.6 - i * 0.6, 0.7, 0.06, paint.foam, 0.13);
        }
      }
      const moving = add(0, 0, 1.12, 0.48, paint.signal, 0.3);
      return (t) => {
        const k = smooth(((t * 0.35) % 1.6) / 1);
        moving.position.set(-1.42 + k * 2.84, -1.1 + k * 1.18, 0.12 + Math.sin(k * Math.PI) * 0.45);
        moving.rotation.z = -Math.sin(k * Math.PI) * 0.12;
      };
    },
  },
  rankify: {
    draw(add) {
      add(-1.15, -0.05, 1.75, 2.45, paint.foam);
      add(-1.6, 0.86, 0.38, 0.38, paint.sea, 0.07);
      add(-0.85, 0.92, 0.75, 0.12, paint.ink, 0.07);
      for (let i = 0; i < 8; i++) add(-1.2 - (i % 3) * 0.06, 0.48 - i * 0.2, 1.35 - (i % 3) * 0.12, 0.07, i % 4 ? paint.white : paint.ink, 0.07);
      const scan = add(-1.15, 0, 1.95, 0.05, paint.signal, 0.2);
      const notes = [0, 1, 2, 3].map((i) => {
        add(1.1, 0.88 - i * 0.62, 1.95, 0.48, paint.foam);
        add(1.25, 0.88 - i * 0.62, 1.3, 0.08, paint.ink, 0.07);
        return add(0.35, 0.88 - i * 0.62, 0.22, 0.22, i === 2 ? paint.amber : paint.green, 0.09);
      });
      return (t) => {
        const k = (t * 0.3) % 1.4;
        scan.position.y = 1.1 - clamp01(k) * 2.3;
        notes.forEach((note, i) => note.scale.setScalar(Math.max(0.001, easeOut((k - 0.2 - i * 0.2) * 5))));
      };
    },
  },
  "academic-compass": {
    draw(add, root) {
      add(-1.85, -0.05, 0.75, 2.5, paint.ink);
      for (let i = 0; i < 6; i++) add(-1.85, 0.95 - i * 0.3, 0.5, 0.08, i === 2 ? paint.amber : paint.foam, 0.07);
      const globe = makeFigure("globe");
      globe.object.scale.setScalar(0.62);
      root.add(at(globe.object, -0.6, -0.25, 0.3));
      for (let i = 0; i < 3; i++) {
        add(1.15, 0.86 - i * 0.62, 1.8, 0.48, paint.foam);
        add(0.5, 0.86 - i * 0.62, 0.28, 0.28, [paint.sea, paint.signal, paint.amber][i], 0.07);
        add(1.32, 0.94 - i * 0.62, 0.95, 0.08, paint.ink, 0.07);
        add(1.18, 0.77 - i * 0.62, 0.66, 0.06, paint.white, 0.07);
      }
      const days = Array.from({ length: 24 }, (_, i) => add(-1.2 + (i % 12) * 0.28, -0.98 - Math.floor(i / 12) * 0.24, 0.2, 0.17, i === 16 ? paint.signal : paint.foam, 0.03));
      return (t) => {
        globe.update?.(t);
        days[16].position.z = 0.1 + Math.max(0, Math.sin(t * 2)) * 0.12;
      };
    },
  },
  "global-temperature-dashboard": {
    draw(add) {
      const cool = new THREE.Color("#2f7fa3");
      const mild = new THREE.Color(hue.foam);
      const hot = new THREE.Color("#d6334f");
      const bars = Array.from({ length: 30 }, (_, i) => {
        const k = clamp01(i / 29 + (scatter(i) - 0.5) * 0.22);
        const color = k < 0.5 ? cool.clone().lerp(mild, k * 2) : mild.clone().lerp(hot, k * 2 - 1);
        const h = 0.35 + k * k * 1.7;
        const bar = add(-1.98 + i * 0.136, 0, 0.118, 1, new THREE.MeshStandardMaterial({ color, roughness: 0.75 }), 0.06);
        return { bar, h, i };
      });
      add(0, -1.16, 4.1, 0.04, paint.ink, 0.06);
      add(-1.45, 1.1, 1.1, 0.12, paint.ink);
      return (t) =>
        bars.forEach(({ bar, h, i }) => {
          const k = Math.max(0.001, easeOut(((t % 9) - i * 0.06) / 0.8)) * h;
          bar.scale.y = k;
          bar.position.y = -1.13 + k / 2;
        });
    },
  },
  "mini-drive": {
    draw(add) {
      add(-1.85, -0.05, 0.75, 2.5, paint.foam);
      add(-1.85, 0.92, 0.55, 0.24, paint.signal, 0.07);
      for (let i = 0; i < 4; i++) add(-1.85, 0.5 - i * 0.26, 0.5, 0.07, paint.ink, 0.06);
      const files = Array.from({ length: 6 }, (_, i) => {
        const [x, y] = [-0.7 + (i % 3) * 1.12, 0.62 - Math.floor(i / 3) * 1.05];
        add(x - 0.25, y + 0.33, 0.36, 0.12, paint.amber, 0.05);
        return add(x, y, 0.9, 0.62, paint.amber, 0.08);
      });
      add(0.42, -1.15, 3.1, 0.09, paint.foam);
      const up = add(0.42, -1.15, 3.1, 0.11, paint.sea, 0.07);
      return (t) => {
        const k = Math.max(0.001, clamp01((t * 0.3) % 1.3));
        up.scale.x = k;
        up.position.x = -1.13 + 1.55 * k;
        files.forEach((file, i) => (file.position.z = 0.08 + Math.max(0, Math.sin(t * 1.4 - i * 0.7)) * 0.14));
      };
    },
  },
  "movie-hub": {
    phone: true,
    draw(add) {
      add(0, 1.1, 1.3, 0.2, paint.foam);
      const colours: Paint[] = [paint.signal, paint.sea, paint.amber, paint.ink, paint.green, paint.sand];
      const posters = colours.map((colour, i) => {
        const [x, y] = [-0.34 + (i % 2) * 0.68, 0.6 - Math.floor(i / 2) * 0.72];
        return add(x, y, 0.58, 0.62, colour, 0.07);
      });
      for (let i = 0; i < 3; i++) add(-0.42 + i * 0.42, -1.28, 0.16, 0.1, i ? paint.foam : paint.signal, 0.07);
      return (t) => posters.forEach((poster, i) => (poster.position.z = 0.07 + Math.max(0, Math.sin(t * 1.5 - i * 0.8)) * 0.2));
    },
  },
};

/**
 * A project as a window standing in the room. Its shelf object lands first, and the window swings open behind it.
 * `labels` are the screenshot's file (or ""), the sketch to draw, and a figure for projects that aren't on the shelf.
 */
export async function windowed({ labels: [image, sketch, figure], values, rtl }: ModelContext): Promise<Model> {
  const side = rtl ? -1 : 1;
  const drawing = image ? undefined : sketches[sketch];
  const map = image ? await screen(`${import.meta.env.BASE_URL}work/${image}.webp`) : undefined;
  const [W, H] = drawing?.phone ? [1.62, 2.95] : [4.5, 2.8125];
  const inside = new THREE.Group();
  const parts: { part: THREE.Object3D; home: number }[] = [];
  const add: Add = (x, y, w, h, material, z = 0.02) => {
    const part = at(box(w, h, 0.07, material, 0.03), x, y, z);
    inside.add(part);
    parts.push({ part, home: z });
    return part;
  };
  const bar = drawing?.phone ? 0 : 0.26;
  const slab = group(
    at(box(W + 0.16, H + bar + 0.16, 0.14, paint.ink, 0.07), 0, bar / 2, 0),
    ...(bar ? [paint.signal, paint.amber, paint.green].map((colour, i) => at(ball(0.055, colour), -side * (W / 2 - 0.1 - i * 0.18), H / 2 + bar / 2 + 0.02, 0.08)) : []),
    map ? at(pane(map, W, H), 0, 0, 0.076) : at(box(W, H, 0.04, paint.white, 0.02), 0, 0, 0.07),
    at(inside, 0, 0, 0.12),
  );
  const move = drawing?.draw(add, inside);
  const shown = figure ? makeFigure(figure) : undefined;
  const thing = shown ? group(shown.object) : things[values[0]]();
  if (shown) shown.object.scale.setScalar(0.5);
  const holder = group(thing);
  const base = H / 2 + 0.24;
  const frame = at(group(slab), 0, base, -0.35);
  const ground = at(island(2.95), 0, 0, 0.2);
  const root = group(ground, frame, holder);
  const corner = side * (W / 2 + (drawing?.phone ? 0.75 : 0.05));
  return {
    root,
    fit: [3.05, 1.95],
    center: [0, 1.6, 0],
    yaw: side * -0.2,
    pitch: 0.13,
    sway: 0.6,
    update({ seen }) {
      const land = easeOut(seen / 0.7);
      const open = easeOut((seen - 0.55) / 1);
      holder.position.set(corner * open, (1 - land) * 2.4 + (1 - open) * 0.5, 1.15 * open + (1 - open) * 1.4);
      holder.scale.setScalar((0.4 + land * 0.6) * (1.9 - open * 1.05));
      holder.rotation.y = (1 - open) * side * 5 + Math.sin(seen * 0.7) * 0.25 * open;
      frame.scale.setScalar(Math.max(0.001, open));
      frame.rotation.y = (1 - open) * side * -1.5;
      parts.forEach(({ part, home }, i) => {
        const settled = easeOut((seen - 1 - i * 0.025) / 0.7);
        part.position.z = home + (1 - settled) * 1.4;
        part.visible = settled > 0.02;
      });
      const time = seen === STILL ? 2.4 : Math.max(0, seen - 1.6);
      if (seen > 1.6 || time) move?.(time);
      shown?.update?.(seen === STILL ? 6.3 : seen);
    },
  };
}

/** Five classifiers, compared by F1. The columns start at 0.85. */
export function scores({ labels, values }: ModelContext): Model {
  const colours: Paint[] = [paint.foam, paint.sand, paint.amber, paint.sea, paint.signal];
  const root = group(island(3.4));
  const columns = values.map((value, i) => {
    const column = box(0.78, 1, 0.78, colours[i % colours.length], 0.04);
    const x = (i - (values.length - 1) / 2) * 1.08;
    const figure = tag((value / 1000).toFixed(3), 0.32, { size: [256, 104], px: 52 });
    const name = tag(labels[i], 0.27, { size: [400, 104], px: 46 });
    root.add(at(column, x, 0, 0), figure, at(name, x, 0.05, 0.95));
    return { column, figure, x, h: ((value - 850) / 150) * 3.1 };
  });
  return {
    root,
    fit: [3.4, 2.2],
    center: [0, 1.6, 0],
    yaw: 0.25,
    pitch: 0.3,
    update({ seen }) {
      columns.forEach(({ column, figure, x, h }, i) => {
        const k = Math.max(0.001, easeOut((seen - 0.2 - i * 0.18) / 1)) * h;
        column.scale.y = k;
        column.position.y = k / 2;
        figure.position.set(x, k + 0.3, 0);
      });
    },
  };
}

/** The controller's real cycle: 5 clocks of red, 10 of green, 3 of yellow. */
export function signal(): Model {
  const CLOCKS = 18;
  const state = (clock: number) => (clock < 5 ? 0 : clock < 15 ? 1 : 2);
  const colours = [hue.signal, hue.green, hue.amber];
  const lamps = colours.map((color) => new THREE.MeshStandardMaterial({ color, emissive: color, roughness: 0.4 }));
  const housing = group(
    at(rod(0.09, 0.12, 1.1, paint.ink), 0, 0.55, 0),
    at(box(0.95, 2.35, 0.6, paint.ink, 0.14), 0, 2.25, 0),
    // Red on top, then yellow, then green, as on the street.
    ...[2.95, 1.55, 2.25].map((y, i) => at(new THREE.Mesh(new THREE.SphereGeometry(0.29, 28, 18), lamps[i]), 0, y, 0.24)),
  );
  const root = group(island(3.3), housing);
  const paints: Paint[] = [paint.signal, paint.green, paint.amber];
  const steps = Array.from({ length: CLOCKS }, (_, i) => {
    const a = Math.PI / 2 - (i / CLOCKS) * Math.PI * 2;
    const step = box(0.6, 0.24, 0.42, paints[state(i)], 0.05);
    const holder = at(group(step), Math.cos(a) * 2.45, 0.12, Math.sin(a) * 2.45, Math.PI / 2 - a);
    root.add(holder);
    return { holder, x: Math.cos(a) * 2.45, z: Math.sin(a) * 2.45 };
  });
  const marker = ball(0.17, paint.white);
  root.add(marker);
  return {
    root,
    fit: [3.45, 2.6],
    center: [0, 1.4, 0],
    yaw: 0.3,
    pitch: 0.42,
    update({ time, seen }) {
      const tick = (time * 2) % CLOCKS;
      const clock = Math.floor(tick);
      const hop = smooth((tick - clock - 0.6) / 0.4);
      steps.forEach(({ holder }, i) => {
        const drop = easeOut((seen - 0.3 - i * 0.05) / 0.7);
        holder.scale.setScalar(Math.max(0.001, drop));
        holder.position.y = 0.12 + (i === clock ? 0.1 : 0) + (1 - drop) * 1.5;
      });
      const [from, to] = [steps[clock], steps[(clock + 1) % CLOCKS]];
      marker.position.set(from.x + (to.x - from.x) * hop, 0.52 + Math.sin(hop * Math.PI) * 0.35, from.z + (to.z - from.z) * hop);
      lamps.forEach((lamp, i) => {
        const on = i === state(clock);
        lamp.emissiveIntensity = on ? 0.9 : 0;
        lamp.color.set(on ? colours[i] : "#2c4d55");
      });
    },
  };
}
