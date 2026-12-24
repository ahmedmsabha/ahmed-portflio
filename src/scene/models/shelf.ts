import { hue } from "@/lib/hue";
import * as THREE from "three";
import { STILL, at, ball, box, easeOut, group, paint, rod, shade, tube, type Model } from "./kit";

const star = (r: number, depth: number) => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const k = i % 2 ? r * 0.46 : r;
    s[i ? "lineTo" : "moveTo"](Math.cos(a) * k, Math.sin(a) * k);
  }
  return shade(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }).translate(0, 0, -depth / 2), paint.amber));
};
const triangle = (r: number, depth: number, material: THREE.Material) =>
  shade(new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), material));

/** One object for each project in `earlier`, in the same order. Every object stands on y = 0. */
export const things: (() => THREE.Object3D)[] = [
  // Academic Compass
  () => {
    const needle = group(shade(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.46, 4).translate(0, 0.23, 0), paint.signal)), shade(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.46, 4).rotateX(Math.PI).translate(0, -0.23, 0), paint.ink)));
    needle.rotation.z = -0.6;
    needle.position.z = 0.14;
    const dial = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.05, 48).rotateX(Math.PI / 2), paint.white));
    const rim = shade(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.08, 14, 48), paint.amber));
    return at(group(rim, dial, needle, at(ball(0.06, paint.amber), 0, 0, 0.16)), 0, 0.68, 0);
  },
  // Vidly
  () => group(at(box(1.4, 0.95, 0.24, paint.signal, 0.12), 0, 0.55, 0), at(triangle(0.3, 0.12, paint.white), 0, 0.55, 0.14)),
  // PenSpace
  () => {
    const pen = group(at(rod(0.1, 0.1, 0.85, paint.sea), 0, 0.75, 0), at(shade(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 28).rotateX(Math.PI), paint.amber)), 0, 0.18, 0));
    pen.rotation.z = -0.5;
    const page = group(box(1.15, 0.05, 1, paint.white, 0.02));
    for (let i = 0; i < 3; i++) page.add(at(box(0.8 - i * 0.18, 0.02, 0.06, paint.foam, 0.01), -0.06 - i * 0.08, 0.03, -0.25 + i * 0.2));
    return group(at(page, 0, 0.03, 0), at(pen, 0.05, 0.08, 0.15));
  },
  // Broadify
  () => {
    const board = group(box(1.45, 1.05, 0.08, paint.ink, 0.05));
    [[3, paint.amber], [2, paint.signal], [1, paint.sea]].forEach(([count, colour], c) => {
      for (let i = 0; i < (count as number); i++) board.add(at(box(0.36, 0.22, 0.06, colour as THREE.Material, 0.03), -0.45 + c * 0.45, 0.33 - i * 0.29, 0.06));
    });
    return at(board, 0, 0.55, 0);
  },
  // Rankify
  () => {
    const page = group(box(0.85, 1.15, 0.05, paint.white, 0.02), at(ball(0.11, paint.sea), -0.22, 0.38, 0.03));
    for (let i = 0; i < 4; i++) page.add(at(box(0.6, 0.06, 0.02, paint.foam, 0.01), 0, 0.12 - i * 0.16, 0.035));
    const lens = group(shade(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 12, 36), paint.ink)), at(rod(0.05, 0.05, 0.42, paint.wood), 0, -0.48, 0));
    lens.rotation.z = 0.6;
    return group(at(page, 0, 0.6, 0), at(lens, 0.2, 0.55, 0.22));
  },
  // Tell Me a Story
  () => {
    const half = (s: number) => {
      const leaf = group(box(0.72, 0.08, 1, paint.signal, 0.02), at(box(0.66, 0.09, 0.92, paint.white, 0.02), 0, 0.05, 0));
      leaf.rotation.z = s * 0.24;
      return at(leaf, s * 0.35, 0.13, 0);
    };
    return group(half(1), half(-1), at(star(0.3, 0.08), 0, 0.78, 0), at(star(0.13, 0.05), 0.42, 0.98, -0.1), at(star(0.11, 0.05), -0.4, 0.92, 0.05));
  },
  // AI Novelist
  () => {
    const quill = group(tube([[0, 0, 0], [0.06, 0.5, 0], [0.3, 1.05, 0]], 0.025, paint.ink));
    const plume = shade(new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 14), paint.white));
    plume.scale.set(0.3, 1, 0.1);
    plume.rotation.z = -0.4;
    quill.add(at(plume, 0.23, 0.82, 0));
    return group(at(rod(0.3, 0.38, 0.42, paint.ink), 0, 0.21, 0), at(rod(0.17, 0.17, 0.14, paint.sea), 0, 0.48, 0), at(quill, 0.02, 0.35, 0));
  },
  // Global Temperature Dashboard
  () => {
    const bars = group();
    const colours = ["#2f7fa3", "#69b3c4", hue.foam, "#f6c98a", "#ee8d5c", "#d6334f"];
    colours.forEach((colour, i) => bars.add(at(box(0.18, 0.3 + i * 0.14, 0.4, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.75 }), 0.03), -0.55 + i * 0.2, (0.3 + i * 0.14) / 2, 0)));
    return group(bars, at(rod(0.06, 0.06, 0.95, paint.white), 0.72, 0.6, 0), at(ball(0.15, paint.signal), 0.72, 0.15, 0));
  },
  // Dishify
  () => {
    const bowl = shade(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.26, 0], [0.3, 0.06], [0.52, 0.24], [0.62, 0.48], [0.56, 0.48], [0.44, 0.28], [0, 0.2]].map(([x, y]) => new THREE.Vector2(x, y)), 40), paint.sea));
    const spoon = tube([[0.2, 0.4, 0], [0.55, 0.8, -0.1], [0.8, 1.1, -0.15]], 0.035, paint.wood);
    return group(bowl, spoon, at(ball(0.17, paint.signal), -0.2, 0.5, 0.12), at(ball(0.15, paint.amber), 0.1, 0.5, 0.2), at(ball(0.17, paint.green), -0.02, 0.52, -0.18));
  },
  // Store It
  () => {
    const arrow = group(at(rod(0.09, 0.09, 0.4, paint.signal), 0, 0, 0), at(shade(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.3, 28), paint.signal)), 0, 0.33, 0));
    const flap = (s: number) => {
      const f = box(0.42, 0.04, 0.8, paint.wood, 0.01);
      f.rotation.z = s * 0.55;
      return at(f, s * 0.6, 0.66, 0);
    };
    return group(at(box(0.88, 0.62, 0.82, paint.wood, 0.03), 0, 0.31, 0), flap(1), flap(-1), at(arrow, 0, 0.85, 0));
  },
  // Mini Drive
  () => {
    const front = box(1.3, 0.78, 0.07, paint.amber, 0.04);
    front.rotation.x = 0.16;
    return group(at(box(1.3, 0.92, 0.07, paint.amber, 0.04), 0, 0.46, -0.16), at(box(0.5, 0.16, 0.07, paint.amber, 0.04), -0.38, 0.95, -0.16), at(box(1.1, 0.88, 0.03, paint.white, 0.01), 0, 0.54, -0.07), at(front, 0, 0.4, 0.08));
  },
  // Movie Hub
  () => {
    const clap = group(at(box(1.05, 0.17, 0.09, paint.ink, 0.02), 0.5, 0, 0));
    for (let i = 0; i < 3; i++) {
      const stripe = box(0.13, 0.17, 0.1, paint.white, 0.01);
      stripe.rotation.z = 0.35;
      clap.add(at(stripe, 0.22 + i * 0.32, 0, 0));
    }
    clap.rotation.z = 0.38;
    return group(at(box(1.1, 0.72, 0.09, paint.ink, 0.04), 0, 0.37, 0), at(clap, -0.5, 0.86, 0), at(triangle(0.17, 0.04, paint.white), 0, 0.36, 0.06));
  },
];

export function shelf(): Model {
  const root = new THREE.Group();
  const boards = group();
  const items = things.map((make, i) => {
    const thing = make();
    // Thin things like the pen are hard to tap, so each has an unseen box around it.
    const reach = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 0.8).translate(0, 0.7, 0));
    reach.visible = false;
    const holder = group(thing, reach);
    root.add(holder);
    return { holder, scale: 0, lift: 0, turn: 0, order: i };
  });
  root.add(boards);
  let columns = 0;
  const GAP = 1.95;
  const RISE = 1.95;
  const arrange = (count: number) => {
    columns = count;
    const rows = Math.ceil(items.length / count);
    boards.clear();
    for (let r = 0; r < rows; r++) boards.add(at(box(count * GAP + 0.3, 0.12, 1.5, paint.wood, 0.05), 0, (rows - 1 - r) * RISE - 0.06, 0));
    items.forEach(({ holder }, i) => holder.position.set(((i % count) - (count - 1) / 2) * GAP, (rows - 1 - Math.floor(i / count)) * RISE, 0));
    return rows;
  };
  return {
    root,
    picks: items.map((item) => item.holder),
    fit: [6.1, 2.1],
    center: [0, 1.5, 0],
    yaw: 0,
    pitch: 0.14,
    sway: 0.5,
    layout(aspect) {
      const count = aspect > 1.9 ? 6 : aspect > 1 ? 4 : 3;
      const rows = count === columns ? Math.ceil(items.length / count) : arrange(count);
      return { fit: [(count * GAP) / 2 + 0.35, (rows * RISE) / 2 + 0.2], center: [0, (rows * RISE) / 2 - 0.25, 0] };
    },
    update({ time, seen, focus, kept }) {
      items.forEach((item, i) => {
        const stays = kept.size === 0 || kept.has(i);
        const k = seen === STILL ? 1 : 0.13;
        item.scale += ((stays ? 1 : 0) - item.scale) * k;
        item.lift += ((i === focus ? 0.22 : 0) - item.lift) * k;
        item.turn += ((i === focus ? 1 : 0) - item.turn) * k;
        const drop = easeOut((seen - i * 0.07) / 0.9);
        const thing = item.holder.children[0];
        item.holder.scale.setScalar(Math.max(0.001, item.scale * (0.4 + drop * 0.6)));
        item.holder.children[0].userData.base ??= thing.position.y;
        thing.position.y = thing.userData.base + item.lift + (1 - drop) * 1.6;
        thing.rotation.y = Math.sin(time * 0.6 + i) * 0.16 * (1 - item.turn) + Math.sin(time * 2.2) * 0.7 * item.turn;
      });
    },
  };
}
