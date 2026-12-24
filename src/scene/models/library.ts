import { hue } from "@/lib/hue";
import * as THREE from "three";
import { STILL, at, box, clamp01, easeOut, group, island, paint, scatter, shade, smooth, type Model, type ModelContext } from "./kit";
import { makeFigure } from "./moments";
import { COVERS } from "./study";

export const FONT = '"Alexandria Variable", sans-serif';

export function print(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [width, height];
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return new THREE.MeshBasicMaterial({ map: texture, transparent: true });
}

/** Breaks a title over lines that fit, and returns how many it needed. */
export function wrap(c: CanvasRenderingContext2D, text: string, x: number, y: number, room: number, step: number) {
  let row = "";
  let count = 0;
  const flush = () => c.fillText(row, x, y + count++ * step);
  for (const word of text.split(" ")) {
    if (row && c.measureText(`${row} ${word}`).width > room) {
      flush();
      row = word;
    } else row = row ? `${row} ${word}` : word;
  }
  flush();
  return count;
}

/**
 * Every course as a book, one shelf for each field.
 * `labels` are the titles and `values` the shelf each one stands on.
 */
export function bookcase({ labels, values, rtl }: ModelContext): Model {
  const WIDE = 6.4;
  const RISE = 1.62;
  const rows = Math.max(...values) + 1;
  const root = new THREE.Group();
  const side = rtl ? -1 : 1;

  // All the spines are printed on one sheet: one texture for the whole library.
  const CELL = [1024, 52];
  const ROWS = Math.ceil(labels.length / 2);
  const sheet = print(CELL[0] * 2, CELL[1] * ROWS, (c) => {
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.direction = rtl ? "rtl" : "ltr";
    labels.forEach((label, i) => {
      let size = 40;
      do c.font = `600 ${size--}px ${FONT}`;
      while (c.measureText(label).width > CELL[0] * 0.44 && size > 20);
      c.fillStyle = COVERS[values[i] % COVERS.length][1];
      c.fillText(label, CELL[0] * ((i % 2) + 0.5), CELL[1] * (Math.floor(i / 2) + 0.54), CELL[0] * 0.5);
    });
  });

  const unit = box(1, 1, 1, paint.white, 0.04).geometry;
  const counts = Array.from({ length: rows }, (_, row) => values.filter((v) => v === row).length);
  const reached = counts.map(() => 0);
  const books = labels.map((_, i) => {
    const row = values[i];
    const slot = Math.min(0.42, (WIDE - 0.5) / counts[row]);
    const place = reached[row]++;
    const tall = 1.08 + scatter(i + 5) * 0.24;
    const cover = shade(new THREE.Mesh(unit, COVERS[row % COVERS.length][0]));
    cover.scale.set(slot * 0.93, tall, 0.95);
    const spine = new THREE.PlaneGeometry(tall * 0.94, slot * 0.86).rotateZ(-Math.PI / 2);
    const uv = spine.attributes.uv;
    // The printed text sits in the middle half of its cell.
    for (let k = 0; k < uv.count; k++) uv.setXY(k, ((i % 2) + 0.25 + uv.getX(k) * 0.5) / 2, 1 - (Math.floor(i / 2) + 1 - uv.getY(k)) / ROWS);
    const book = group(cover, at(new THREE.Mesh(spine, sheet), 0, 0, 0.481));
    const holder = at(group(book), side * (-WIDE / 2 + 0.25 + (place + 0.5) * slot), (rows - 1 - row) * RISE + tall / 2, 0);
    root.add(holder);
    return { holder, book, out: 0, order: place * 0.03 + row * 0.12 };
  });

  const height = rows * RISE;
  for (let r = 0; r <= rows; r++) root.add(at(box(WIDE + 0.2, 0.12, 1.3, paint.wood, 0.03), 0, r * RISE - 0.06, 0));
  for (const s of [-1, 1]) root.add(at(box(0.14, height + 0.12, 1.3, paint.wood, 0.03), s * (WIDE / 2 + 0.1), height / 2 - 0.06, 0));
  root.add(at(box(WIDE + 0.1, height, 0.06, paint.foam, 0.02), 0, height / 2 - 0.06, -0.62));

  return {
    root,
    picks: books.map((book) => book.holder),
    fit: [WIDE / 2 + 0.35, height / 2 + 0.25],
    center: [0, height / 2, 0],
    yaw: side * 0.12,
    pitch: 0.08,
    sway: 0.3,
    update({ seen, focus }) {
      books.forEach((item, i) => {
        const drop = easeOut((seen - item.order) / 0.8);
        item.out += ((i === focus ? 1 : 0) - item.out) * (seen === STILL ? 1 : 0.16);
        item.book.position.set(0, (1 - drop) * 0.9, item.out * 0.62);
        item.book.rotation.x = item.out * 0.16;
        item.book.scale.setScalar(Math.max(0.001, drop));
      });
    },
  };
}

/**
 * One course: its book lands, opens, and the subject stands up out of the pages.
 * `labels` are the title, the figure, the code and the mark. `values[0]` picks the cover.
 */
export function openbook({ labels: [title, figure, code, mark], values, rtl }: ModelContext): Model {
  const root = new THREE.Group();
  const side = rtl ? -1 : 1;
  const [W, D, T] = [2.35, 3.1, 0.2];
  const [cover, ink] = COVERS[(values[0] ?? 0) % COVERS.length];
  const x = side * (W / 2);

  const printed = (width: number, depth: number, draw: (c: CanvasRenderingContext2D) => void) =>
    new THREE.Mesh(new THREE.PlaneGeometry(width, depth), print(512, Math.round((512 * depth) / width), draw));
  const lay = (mesh: THREE.Mesh, y: number) => {
    mesh.rotation.x = -Math.PI / 2;
    return at(mesh, x, y, 0);
  };
  const start = rtl ? 512 - 48 : 48;
  const ruled = (c: CanvasRenderingContext2D, from: number, to: number) => {
    c.fillStyle = hue.rule;
    for (let y = from, i = 0; y < to; y += 34, i++) {
      const w = 416 * (i % 4 === 3 ? 0.55 : 0.92 + scatter(i) * 0.08);
      c.fillRect(rtl ? start - w : start, y, w, 9);
    }
  };
  const write = (c: CanvasRenderingContext2D) => {
    c.direction = rtl ? "rtl" : "ltr";
    c.textAlign = rtl ? "right" : "left";
    c.textBaseline = "top";
  };

  const face = lay(
    printed(W * 0.94, D * 0.95, (c) => {
      write(c);
      c.fillStyle = ink;
      c.font = `640 58px ${FONT}`;
      const rows = wrap(c, title, start, 70, 416, 74);
      c.font = `450 32px ${FONT}`;
      c.fillText(code, start, 96 + rows * 74);
    }),
    T + 0.052,
  );
  const right = lay(
    printed(W * 0.92, D * 0.93, (c) => {
      write(c);
      ruled(c, 60, 500);
      c.fillStyle = hue.signal;
      c.font = `640 74px ${FONT}`;
      c.fillText(mark, start, 540, 416);
    }),
    0.004,
  );
  const left = lay(
    printed(W * 0.92, D * 0.93, (c) => {
      write(c);
      ruled(c, 60, 430);
      c.fillStyle = hue.ink;
      c.font = `600 38px ${FONT}`;
      const rows = wrap(c, title, start, 480, 416, 48);
      c.fillStyle = hue.soft;
      c.font = `450 26px ${FONT}`;
      c.fillText(code, start, 492 + rows * 48);
    }),
    -0.004,
  );
  // It faces down until its half of the book turns over.
  left.geometry.rotateZ(Math.PI);
  left.rotation.x = Math.PI / 2;

  const back = group(at(box(W + 0.08, 0.08, D + 0.12, cover, 0.03), x, -T, 0), at(box(W, T - 0.04, D, paint.white, 0.01), x, -T / 2 - 0.02, 0), right);
  const front = group(at(box(W + 0.08, 0.08, D + 0.12, cover, 0.03), x, T, 0), at(box(W, T - 0.04, D, paint.white, 0.01), x, T / 2 + 0.02, 0), face, left);
  const leaves = [0, 1, 2].map((i) => {
    const leaf = group(at(box(W - 0.05, 0.012, D - 0.08, i === 1 ? paint.foam : paint.white, 0.004), x, 0, 0));
    return leaf;
  });
  const book = group(back, front, ...leaves);
  const motif = makeFigure(figure);
  const risen = at(group(motif.object), 0, 0.06, -0.25);
  root.add(at(island(3), 0, -T - 0.05, 0), book, risen);

  return {
    root,
    fit: [3.05, 2.35],
    center: [0, 1.05, 0],
    yaw: side * 0.12,
    pitch: 0.5,
    sway: 0.6,
    update({ seen }) {
      const land = easeOut(seen / 0.8);
      const open = smooth((seen - 0.65) / 0.95);
      const rise = easeOut((seen - 1.25) / 1);
      book.position.set(-x * (1 - open), (1 - land) * 3, (1 - land) * 1.2);
      book.rotation.set((1 - open) * 0.55, (1 - land) * side * -0.9, 0);
      book.position.y += (1 - open) * 0.85;
      front.rotation.z = side * Math.PI * open;
      leaves.forEach((leaf, i) => {
        const turn = smooth((seen - 0.85 - i * 0.17) / 0.8);
        leaf.visible = turn < 1 && open > 0.02;
        leaf.rotation.z = side * Math.PI * turn;
      });
      risen.scale.setScalar(Math.max(0.001, rise));
      risen.rotation.y = (1 - rise) * side * 1.6;
      // With motion turned off, hold a moment that shows the whole idea.
      motif.update?.(seen === STILL ? 6.3 : Math.max(0, seen - 1.4));
      risen.visible = clamp01(rise) > 0;
    },
  };
}
