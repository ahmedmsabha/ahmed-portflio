import { hue } from "@/lib/hue";
import * as THREE from "three";
import { at, ball, box, clamp01, group, island, paint, peg, rod, scatter, settle, shade, smooth, textTexture, tube, type Model, type ModelContext } from "./kit";

export const COVERS: [THREE.Material, string][] = [
  [paint.ink, "#ffffff"],
  [paint.amber, hue.ink],
  [paint.sea, "#ffffff"],
  [paint.white, hue.ink],
  [paint.signal, "#ffffff"],
];

/** One book per module, its mark on the spine, highest on top, under a graduation cap. */
export function books({ labels, values, rtl }: ModelContext): Model {
  const root = new THREE.Group();
  const thick = 0.44;
  const stack = labels.map((label, i) => {
    const [cover, text] = COVERS[i % COVERS.length];
    const w = 4.7 - scatter(i + 3) * 0.45;
    const d = 3 - scatter(i + 7) * 0.3;
    const spine = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.94, thick * 0.84),
      new THREE.MeshBasicMaterial({
        map: textTexture(label, { size: [1024, 92], color: text, end: String(values[i]), rtl, px: 52 }),
        transparent: true,
      }),
    );
    spine.position.set(0, 0, d / 2 + 0.012);
    const book = group(
      at(box(w, 0.06, d, cover, 0.03), 0, thick / 2 - 0.04, 0),
      at(box(w, 0.06, d, cover, 0.03), 0, -thick / 2 + 0.04, 0),
      at(box(w, thick - 0.03, 0.1, cover, 0.04), 0, 0, d / 2 - 0.045),
      at(box(w - 0.14, thick - 0.12, d - 0.2, i % 5 === 3 ? paint.foam : paint.white, 0.01), 0, 0, -0.03),
      spine,
    );
    const holder = at(group(book), (scatter(i) - 0.5) * 0.3, (labels.length - 1 - i) * thick + thick / 2, 0, (scatter(i + 20) - 0.5) * 0.13);
    root.add(holder);
    return { holder, book, out: 0 };
  });

  const top = labels.length * thick;
  const strands = group(at(rod(0.05, 0.11, 0.42, paint.amber, 12), 0, -0.98, 0), tube([[0, 0, 0], [0.02, -0.4, 0], [0, -0.8, 0]], 0.025, paint.amber));
  const tassel = at(strands, 1.22, 0.05, 1.22);
  const cap = group(
    at(rod(0.88, 0.95, 0.5, paint.ink, 40), 0, 0.25, 0),
    at(box(2.6, 0.09, 2.6, paint.ink, 0.04), 0, 0.54, 0),
    at(ball(0.09, paint.amber), 0, 0.61, 0),
    at(tube([[0, 0, 0], [0.6, 0.03, 0.6], [1.22, 0, 1.22]], 0.025, paint.amber), 0, 0.61, 0),
    at(group(tassel), 0, 0.57, 0),
  );
  at(cap, 0.15, top, -0.1, 0.3);
  cap.rotation.z = 0.06;
  const hat = at(group(cap), 0, 0, 0);
  root.add(island(3.7), hat);

  const place = settle([...stack.map((item) => item.holder).reverse(), hat], 0.07, 3.4);
  return {
    root,
    picks: stack.map((item) => item.holder),
    fit: [3.6, 3.35],
    center: [0, top / 2 + 0.25, 0],
    yaw: 0.28,
    pitch: 0.2,
    update({ time, seen, focus }) {
      place(seen);
      stack.forEach((item, i) => {
        item.out += ((i === focus ? 0.85 : 0) - item.out) * 0.14;
        item.book.position.z = item.out;
      });
      tassel.rotation.z = Math.sin(time * 1.7) * 0.13;
      tassel.rotation.x = Math.cos(time * 1.3) * 0.09;
    },
  };
}

/** Fifteen guides make the stairs, and the eighteen students of the pilot cohort climb them. */
export function guides({ rtl }: ModelContext): Model {
  const root = new THREE.Group();
  const side = rtl ? -1 : 1;
  const STEPS = 15;
  const run = 0.42;
  const rise = 0.2;
  const x = (i: number) => side * (i - (STEPS - 1) / 2) * run;
  const steps = Array.from({ length: STEPS }, (_, i) => {
    const [cover] = COVERS[(i * 2) % COVERS.length];
    const h = (i + 1) * rise;
    const step = group(
      at(box(run - 0.02, 0.07, 1.9, cover, 0.02), 0, h - 0.035, 0),
      at(box(run - 0.06, h - 0.07, 1.8, i % 5 === 4 ? paint.foam : paint.white, 0.01), 0, (h - 0.07) / 2, 0),
    );
    at(step, x(i), 0, 0);
    root.add(step);
    return step;
  });
  const sun = shade(new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.12, 64).rotateX(Math.PI / 2), paint.amber));
  sun.castShadow = false;
  root.add(island(4.1), sun);
  const colours = [paint.sea, paint.signal, paint.ink, paint.white, paint.green];
  const people = Array.from({ length: 18 }, (_, i) => {
    const person = peg(colours[i % colours.length], 0.6 + scatter(i) * 0.12);
    root.add(person);
    return { person, lane: (scatter(i + 30) - 0.5) * 1.35, start: i / 18 };
  });
  const place = settle(steps, 0.05, 2);
  return {
    root,
    fit: [4.2, 2.9],
    center: [0, 1.45, 0],
    yaw: side * -0.42,
    pitch: 0.3,
    update({ time, seen }) {
      place(seen);
      const arrived = clamp01((seen - 1.2) / 1);
      sun.position.set(side * 2.9, 1.2 + smooth((seen - 0.8) / 2.4) * 2.1, -1.3);
      people.forEach(({ person, lane, start }) => {
        const walk = ((start + time * 0.012) % 1) * (STEPS + 1) - 0.5;
        const step = Math.floor(walk);
        const part = walk - step;
        const move = smooth((part - 0.55) / 0.45);
        const level = Math.min(STEPS - 1, step + move);
        const height = (Math.min(STEPS, step + 1 + move)) * rise;
        person.position.set(x(level), Math.max(0, height) + Math.sin(move * Math.PI) * 0.16, lane);
        const edge = Math.min(1, walk + 0.5, STEPS + 0.5 - walk);
        person.scale.setScalar(Math.max(0.001, arrived * smooth(edge)));
      });
    },
  };
}
