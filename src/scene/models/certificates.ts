import { hue } from "@/lib/hue";
import * as THREE from "three";
import { STILL, at, box, easeOut, group, island, paint, scatter, type Model, type ModelContext } from "./kit";
import { FONT, print, wrap } from "./library";
import { makeFigure } from "./moments";

const BANDS = [
  [paint.sea, hue.sea],
  [paint.amber, hue.amber],
  [paint.signal, hue.signal],
  [paint.green, hue.green],
] as const;

/** A framed sheet with the course and who gave it. It is a drawing, so it copies no issuer's logo or layout. */
function frame(title: string, issuer: string, kind: number, w: number, h: number, px: number) {
  const [material, colour] = BANDS[kind];
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.9, h * 0.87),
    print(px, Math.round((px * h * 0.87) / (w * 0.9)), (c) => {
      const [W, H] = [c.canvas.width, c.canvas.height];
      c.fillStyle = hue.white;
      c.fillRect(0, 0, W, H);
      c.fillStyle = colour;
      c.fillRect(0, 0, W, H * 0.07);
      c.textBaseline = "top";
      c.fillStyle = hue.ink;
      const size = W * (title.length > 34 ? 0.085 : 0.1);
      c.font = `640 ${size}px ${FONT}`;
      wrap(c, title, W * 0.08, H * 0.17, W * 0.86, size * 1.22);
      c.fillStyle = hue.soft;
      c.font = `500 ${W * 0.068}px ${FONT}`;
      c.textBaseline = "bottom";
      c.fillText(issuer, W * 0.08, H * 0.92, W * 0.64);
      c.fillStyle = colour;
      c.beginPath();
      c.arc(W * 0.86, H * 0.82, W * 0.065, 0, Math.PI * 2);
      c.fill();
    }),
  );
  return group(box(w, h, 0.09, material, 0.03), at(sheet, 0, 0, 0.047));
}

/**
 * Every certificate on picture ledges, sorted by field.
 * `labels` are the titles and then the issuers. `values` give each one's field.
 */
export function gallery({ labels, values, rtl }: ModelContext): Model {
  const side = rtl ? -1 : 1;
  const count = values.length;
  const [W, H] = [1.52, 1.08];
  const [STEP, RISE] = [1.7, 1.5];
  const root = new THREE.Group();
  const cards = values.map((kind, i) => {
    const card = frame(labels[i], labels[count + i], kind, W, H, 384);
    const holder = group(card);
    root.add(holder);
    return { holder, card, home: new THREE.Vector3(), out: 0, lean: (scatter(i + 3) - 0.5) * 0.05 };
  });
  const ledges = Array.from({ length: 7 }, () => {
    const ledge = group(at(box(1, 0.1, 0.5, paint.wood, 0.02), 0, -0.05, 0.1), at(box(1, 0.16, 0.06, paint.wood, 0.02), 0, 0, 0.35));
    root.add(ledge);
    return ledge;
  });
  let across = 0;
  let size = { width: 1, height: 1 };
  const arrange = (next: number) => {
    across = next;
    const rows: number[][] = [];
    for (const kind of [0, 1, 2, 3]) {
      const own = values.flatMap((v, i) => (v === kind ? [i] : []));
      const deep = Math.ceil(own.length / across);
      const each = Math.ceil(own.length / deep);
      for (let r = 0; r < deep; r++) rows.push(own.slice(r * each, (r + 1) * each));
    }
    size = { width: across * STEP, height: rows.length * RISE };
    ledges.forEach((ledge, r) => {
      ledge.visible = r < rows.length;
      if (!ledge.visible) return;
      ledge.position.y = (rows.length - 1 - r) * RISE;
      ledge.scale.x = across * STEP + 0.2;
    });
    rows.forEach((row, r) => row.forEach((i, k) => cards[i].home.set(side * (k - (row.length - 1) / 2) * STEP, (rows.length - 1 - r) * RISE + H / 2, 0.02)));
  };
  return {
    root,
    picks: cards.map((card) => card.holder),
    fit: [5.5, 2.4],
    center: [0, 2, 0],
    yaw: side * 0.12,
    pitch: 0.1,
    sway: 0.3,
    layout(aspect) {
      const next = aspect > 1.3 ? 6 : 3;
      if (next !== across) arrange(next);
      return { fit: [size.width / 2 + 0.25, size.height / 2 + 0.05], center: [0, size.height / 2 - 0.2, 0] };
    },
    update({ seen, focus }) {
      cards.forEach((item, i) => {
        const drop = easeOut((seen - i * 0.05) / 0.8);
        item.out += ((i === focus ? 1 : 0) - item.out) * (seen === STILL ? 1 : 0.18);
        item.holder.position.copy(item.home);
        item.holder.scale.setScalar(Math.max(0.001, drop));
        item.card.position.set(0, (1 - drop) * 0.8 + item.out * 0.1, item.out * 0.6);
        item.card.rotation.set(-0.1 * (1 - item.out), 0, item.lean * (1 - item.out));
      });
    },
  };
}

/**
 * One certificate beside a small scene of what the course was about. `labels` are the title, issuer and figure.
 * Certificates are in English, so the figure stands at their empty right side in both languages.
 */
export function certificate({ labels: [title, issuer, name], values }: ModelContext): Model {
  const sheet = frame(title, issuer, values[0], 2.5, 1.78, 768);
  const holder = group(at(sheet, 0, 0.94, 0), at(box(1.5, 0.12, 0.5, paint.wood, 0.03), 0, 0.02, 0.05));
  const figure = makeFigure(name);
  figure.object.scale.setScalar(0.6);
  const stage = group(figure.object);
  const ground = island(2.75);
  return {
    root: group(ground, holder, stage),
    fit: [2.8, 1.8],
    center: [0, 0.9, 0],
    yaw: 0.08,
    pitch: 0.3,
    sway: 0.7,
    update({ seen }) {
      const land = easeOut(seen / 0.9);
      const rise = easeOut((seen - 0.45) / 0.8);
      holder.position.set(-0.72, (1 - land) * 2.4, -1.05);
      holder.rotation.y = 0.14 - (1 - land) * 2.6;
      holder.scale.setScalar(Math.max(0.001, 0.4 + land * 0.6) * 1.12);
      stage.position.set(1.02, 0, 1.15);
      stage.scale.setScalar(Math.max(0.001, rise));
      figure.update?.(seen === STILL ? 6.3 : Math.max(0, seen - 0.6));
    },
  };
}
