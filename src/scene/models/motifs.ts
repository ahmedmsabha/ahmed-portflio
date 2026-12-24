import { hue } from "@/lib/hue";
import * as THREE from "three";
import { at, ball, box, edges, group, lines, paint, peg, rod, scatter, shade, smooth, textTexture, tube, type Paint } from "./kit";

/** What rises out of an open book. Each fits a box 3 wide and 2.4 tall, standing on y = 0. */
export type Motif = { object: THREE.Object3D; update?: (time: number) => void };
export type P3 = [number, number, number];

export const glow = (color: string) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.15, roughness: 0.5 });
export const mesh = (geometry: THREE.BufferGeometry, material: Paint) => shade(new THREE.Mesh(geometry, material));
export const torus = (r: number, t: number, material: Paint, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(r, t, 12, 48, arc), material);
/** A rod between two points. */
export const link = (a: P3, b: P3, r: number, material: Paint) => {
  const [from, to] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  const piece = rod(r, r, from.distanceTo(to), material, 12);
  piece.position.copy(from).lerp(to, 0.5);
  piece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
  return piece;
};
const axes = () => group(link([-1.5, 0.1, 0], [1.5, 0.1, 0], 0.025, paint.ink), link([-1.5, 0.1, 0], [-1.5, 2.2, 0], 0.025, paint.ink));
const extrude = (draw: (s: THREE.Shape) => void, depth: number, material: Paint) => {
  const shape = new THREE.Shape();
  draw(shape);
  return mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, -depth / 2), material);
};
const glyph = (text: string, size: number, color: string, rtl = false) =>
  new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: textTexture(text, { size: [256, 256], px: 190, color, rtl }), transparent: true, side: THREE.DoubleSide, depthWrite: false }));

const curve = (x: number) => 0.95 + 0.55 * Math.sin(x * 1.5 + 0.4) + x * 0.16;
const graphLine = (f: (x: number) => number, material: Paint) =>
  tube(Array.from({ length: 25 }, (_, i) => { const x = -1.45 + (i / 24) * 2.9; return [x, 0.1 + f(x), 0] as P3; }), 0.045, material);

export const motifs = {
  integral: () => {
    const COUNT = 32;
    const bars = Array.from({ length: COUNT }, (_, i) => {
      const bar = box(1, 1, 0.7, i % 2 ? paint.sea : paint.amber, 0.001);
      return bar;
    });
    return {
      object: group(axes(), at(graphLine(curve, paint.signal), 0, 0, 0.42), ...bars),
      update: (t) => {
        // Fewer wide slices, then more thin ones: the sum closes in on the area.
        const n = [4, 8, 16, 32][Math.floor(t / 1.6) % 4];
        const width = 2.8 / n;
        bars.forEach((bar, i) => {
          bar.visible = i < n;
          const x = -1.4 + (i + 0.5) * width;
          bar.scale.set(width * 0.94, curve(x), 1);
          bar.position.set(x, 0.1 + curve(x) / 2, 0);
        });
      },
    };
  },
  tangent: () => {
    const point = ball(0.1, paint.amber);
    const slope = link([-0.9, 0, 0], [0.9, 0, 0], 0.03, paint.amber);
    const holder = group(slope);
    return {
      object: group(axes(), graphLine(curve, paint.sea), point, holder),
      update: (t) => {
        const x = Math.sin(t * 0.7) * 1.15;
        point.position.set(x, 0.1 + curve(x), 0);
        holder.position.copy(point.position);
        holder.rotation.z = Math.atan((curve(x + 0.01) - curve(x - 0.01)) / 0.02);
      },
    };
  },
  spring: () => {
    const turns = Array.from({ length: 141 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.4) * 0.3, -i / 140, Math.sin(i * 0.4) * 0.3));
    const coil = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(turns), 280, 0.035, 8), paint.sea);
    const weight = box(0.75, 0.5, 0.6, paint.signal, 0.08);
    return {
      object: group(at(box(1.6, 0.12, 0.8, paint.wood), 0, 2.35, 0), at(coil, 0, 2.3, 0), weight),
      update: (t) => {
        const k = t % 7;
        const length = 1.15 + Math.cos(k * 5) * 0.42 * Math.exp(-k * 0.45);
        coil.scale.y = length;
        weight.position.y = 2.3 - length - 0.22;
      },
    };
  },
  bell: () => {
    const heights = [1, 2, 4, 7, 9, 7, 4, 2, 1];
    const balls: { b: THREE.Mesh; x: number; y: number; order: number }[] = [];
    heights.forEach((h, c) => {
      for (let i = 0; i < h; i++) balls.push({ b: ball(0.12, c === 4 ? paint.signal : c % 2 ? paint.amber : paint.sea), x: (c - 4) * 0.32, y: 0.14 + i * 0.235, order: i * 3 + scatter(c * 9 + i) * 3 });
    });
    balls.sort((a, b) => a.order - b.order);
    return {
      object: group(at(box(3.1, 0.06, 0.4, paint.wood), 0, 0, 0), ...balls.map((x) => x.b)),
      update: (t) => {
        const k = t % 9;
        balls.forEach(({ b, x, y }, i) => {
          const fall = Math.max(0, 1 - Math.max(0, k - i * 0.1) / 0.6);
          b.visible = k > i * 0.1;
          b.position.set(x * (1 - fall), y + fall * fall * (2.5 - y), 0);
        });
      },
    };
  },
  lattice: () => {
    const net = group();
    for (let i = -4; i <= 4; i++) net.add(link([i * 0.3, -1.2, 0], [i * 0.3, 1.2, 0], 0.012, paint.sea), link([-1.2, i * 0.3, 0], [1.2, i * 0.3, 0], 0.012, paint.sea));
    const arrow = (x: number, y: number, m: Paint) => {
      const tip = mesh(new THREE.ConeGeometry(0.1, 0.24, 20), m);
      tip.rotation.z = x ? -Math.PI / 2 : 0;
      return group(link([0, 0, 0.03], [x, y, 0.03], 0.04, m), at(tip, x, y, 0.03));
    };
    net.add(arrow(0.9, 0, paint.signal), arrow(0, 0.9, paint.amber));
    net.matrixAutoUpdate = false;
    return {
      object: group(net),
      update: (t) => {
        const k = (1 - Math.cos(t * 0.9)) / 2;
        net.matrix.set(1 - 0.1 * k, 0.55 * k, 0, 0, 0.3 * k, 1 - 0.25 * k, 0, 1.25, 0, 0, 1, 0, 0, 0, 0, 1);
      },
    };
  },
  graph: () => {
    const dots: P3[] = [[-1.2, 0.6, 0.2], [-0.5, 1.9, -0.2], [0.1, 0.9, 0.4], [0.9, 2, 0], [1.3, 0.7, -0.2], [0.2, 0.25, -0.4]];
    const roads = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 3], [0, 2]];
    const walker = ball(0.12, paint.amber);
    return {
      object: group(...roads.map(([a, b]) => link(dots[a], dots[b], 0.025, paint.ink)), ...dots.map((d) => at(ball(0.17, paint.sea), ...d)), walker),
      update: (t) => {
        const step = Math.floor(t) % 6;
        const [a, b] = [dots[step], dots[(step + 1) % 6]].map((d) => new THREE.Vector3(...d));
        walker.position.copy(a).lerp(b, smooth(t % 1));
        walker.position.z += 0.18;
      },
    };
  },
  cradle: () => {
    const swings = Array.from({ length: 5 }, (_, i) => at(group(link([0, 0, 0], [0, -1.4, 0], 0.012, paint.ink), at(ball(0.2, i === 0 || i === 4 ? paint.signal : paint.sea), 0, -1.5, 0)), (i - 2) * 0.4, 2.2, 0));
    return {
      object: group(...swings, at(box(2.4, 0.08, 0.1, paint.wood), 0, 2.24, 0), at(box(0.08, 2.2, 0.1, paint.wood), -1.2, 1.12, 0), at(box(0.08, 2.2, 0.1, paint.wood), 1.2, 1.12, 0)),
      update: (t) => {
        const a = Math.sin(t * 2.6) * 0.65;
        swings[0].rotation.z = Math.min(0, -a);
        swings[4].rotation.z = Math.max(0, -a);
      },
    };
  },
  charges: () => {
    const sign = (plus: boolean) => {
      const bar = group(box(0.3, 0.07, 0.07, paint.white, 0.01));
      if (plus) bar.add(box(0.07, 0.3, 0.07, paint.white, 0.01));
      return bar;
    };
    const arcs = [0.35, 0.8, 1.25].flatMap((h) => [1, -1].map((s) => [[-1, 1.2, 0], [-0.5, 1.2 + s * h * 0.75, 0], [0.5, 1.2 + s * h * 0.75, 0], [1, 1.2, 0]] as P3[]));
    const paths = arcs.map((a) => new THREE.CatmullRomCurve3(a.map((p) => new THREE.Vector3(...p))));
    const sparks = paths.map(() => ball(0.055, paint.amber));
    return {
      object: group(at(ball(0.36, paint.signal), -1, 1.2, 0), at(sign(true), -1, 1.2, 0.36), at(ball(0.36, paint.sea), 1, 1.2, 0), at(sign(false), 1, 1.2, 0.36), ...arcs.map((a) => tube(a, 0.014, paint.ink)), ...sparks),
      update: (t) => sparks.forEach((s, i) => s.position.copy(paths[i].getPointAt((t * 0.35 + i * 0.17) % 1))),
    };
  },
  molecule: () => {
    const atoms = group();
    for (let i = 0; i < 6; i++) {
      const [a, b] = [(i / 6) * Math.PI * 2, ((i + 1) / 6) * Math.PI * 2];
      const p: P3 = [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0];
      const outer: P3 = [Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0];
      atoms.add(at(ball(0.2, paint.ink), ...p), at(ball(0.13, paint.white), ...outer), link(p, outer, 0.04, paint.foam), link(p, [Math.cos(b) * 0.7, Math.sin(b) * 0.7, 0], 0.05, paint.foam));
    }
    return { object: group(at(atoms, 0, 1.25, 0)), update: (t) => void (atoms.rotation.y = Math.sin(t * 0.7) * 0.7) };
  },
  blueprint: () => {
    const block = group(at(box(1.5, 0.6, 1, paint.amber, 0.02), 0, 0.3, 0), at(box(0.6, 0.7, 1, paint.amber, 0.02), -0.45, 0.95, 0));
    const ghost = at(edges(new THREE.BoxGeometry(1.7, 1.6, 1.2), lines.ink), 0, 0.7, 0);
    const holder = at(group(block, ghost), 0, 0.45, 0);
    return { object: group(holder, link([-1.1, 0.25, 0.9], [1.1, 0.25, 0.9], 0.012, paint.signal)), update: (t) => void (holder.rotation.y = t * 0.45) };
  },
  circuit: () => {
    const loop: P3[] = [[-1.2, 0.4, 0], [1.2, 0.4, 0], [1.2, 1.9, 0], [-1.2, 1.9, 0]];
    const lamp = glow(hue.amber);
    const wire = group(...loop.map((p, i) => link(p, loop[(i + 1) % 4], 0.03, paint.ink)));
    const zig = tube([[-0.45, 0.4, 0], [-0.3, 0.6, 0], [-0.1, 0.2, 0], [0.1, 0.6, 0], [0.3, 0.2, 0], [0.45, 0.4, 0]], 0.05, paint.signal);
    const cell = group(at(rod(0.17, 0.17, 0.5, paint.sea), 0, 0, 0), at(rod(0.17, 0.17, 0.16, paint.amber), 0, 0.33, 0));
    const path = new THREE.CurvePath<THREE.Vector3>();
    loop.forEach((p, i) => path.add(new THREE.LineCurve3(new THREE.Vector3(...p), new THREE.Vector3(...loop[(i + 1) % 4]))));
    const flow = Array.from({ length: 10 }, () => ball(0.06, paint.amber));
    return {
      object: group(wire, zig, at(cell, -1.2, 1.1, 0), at(mesh(new THREE.SphereGeometry(0.28, 24, 16), lamp), 0, 2, 0), at(rod(0.13, 0.13, 0.2, paint.ink), 0, 1.75, 0), ...flow),
      update: (t) => {
        flow.forEach((f, i) => f.position.copy(path.getPointAt((t * 0.12 + i / 10) % 1)));
        lamp.emissiveIntensity = 0.9 + Math.sin(t * 7) * 0.12;
      },
    };
  },
  gate: () => {
    const out = glow(hue.signal);
    const ins = [glow(hue.sea), glow(hue.sea)];
    const body = extrude((s) => { s.moveTo(-0.6, -0.55); s.lineTo(0.05, -0.55); s.absarc(0.05, 0, 0.55, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-0.6, 0.55); s.closePath(); }, 0.3, paint.amber);
    const lamp = (m: Paint, x: number, y: number) => at(mesh(new THREE.SphereGeometry(0.16, 20, 14), m), x, y, 0);
    return {
      object: group(at(body, 0, 1.2, 0), link([-1.4, 1.48, 0], [-0.6, 1.48, 0], 0.03, paint.ink), link([-1.4, 0.92, 0], [-0.6, 0.92, 0], 0.03, paint.ink), link([0.6, 1.2, 0], [1.4, 1.2, 0], 0.03, paint.ink), lamp(ins[0], -1.45, 1.48), lamp(ins[1], -1.45, 0.92), lamp(out, 1.45, 1.2)),
      update: (t) => {
        const [a, b] = [Math.floor(t / 1.2) % 2, Math.floor(t / 2.4) % 2];
        ins[0].emissiveIntensity = a * 1.2;
        ins[1].emissiveIntensity = b * 1.2;
        out.emissiveIntensity = a * b * 1.5;
        out.color.set(a * b ? hue.signal : "#7d8f94");
      },
    };
  },
  waves: () => {
    const row = (m: Paint) => Array.from({ length: 34 }, () => ball(0.055, m));
    const [one, two, sum] = [row(paint.sea), row(paint.amber), row(paint.signal)];
    return {
      object: group(...one, ...two, ...sum),
      update: (t) => {
        for (let i = 0; i < 34; i++) {
          const x = -1.5 + (i / 33) * 3;
          const a = Math.sin(x * 2.4 + t * 1.6) * 0.24;
          const b = Math.sin(x * 7.2 + t * 4.8) * 0.12;
          one[i].position.set(x, 2.05 + a, 0);
          two[i].position.set(x, 1.4 + b, 0);
          sum[i].position.set(x, 0.55 + a + b, 0);
        }
      },
    };
  },
  control: () => {
    const cart = group(box(0.8, 0.3, 0.5, paint.sea, 0.06), at(ball(0.11, paint.ink), -0.25, -0.18, 0.2), at(ball(0.11, paint.ink), 0.25, -0.18, 0.2));
    const pole = group(at(rod(0.04, 0.04, 1.4, paint.wood), 0, 0.7, 0), at(ball(0.18, paint.signal), 0, 1.45, 0));
    return {
      object: group(at(box(3, 0.06, 0.6, paint.wood), 0, 0.03, 0), cart, pole),
      update: (t) => {
        const k = t % 5;
        const swing = Math.exp(-k * 0.75) * Math.cos(k * 3.4);
        cart.position.set(swing * 0.55, 0.36, 0);
        pole.position.set(cart.position.x, 0.5, 0);
        pole.rotation.z = -swing * 0.42;
      },
    };
  },
  chip: () => {
    const path = [paint.amber, paint.signal, paint.sea];
    const pulses = Array.from({ length: 12 }, (_, i) => ball(0.055, path[i % 3]));
    const pins = group();
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) pins.add(at(box(0.5, 0.06, 0.1, paint.amber, 0.01), s * 1.05, 0.7, (i - 2.5) * 0.25), at(box(0.1, 0.06, 0.5, paint.amber, 0.01), (i - 2.5) * 0.25, 0.7, s * 1.05));
    const tilt = group(at(box(1.8, 0.24, 1.8, paint.ink, 0.05), 0, 0.72, 0), at(box(0.95, 0.12, 0.95, paint.foam, 0.03), 0, 0.88, 0), at(ball(0.06, paint.white), -0.7, 0.85, -0.7), pins, ...pulses);
    tilt.rotation.x = 0.3;
    return {
      object: group(at(tilt, 0, 0.35, 0)),
      update: (t) => pulses.forEach((p, i) => {
        const k = (t * 0.5 + scatter(i)) % 1;
        const d = 1.5 - k * 1.1;
        const lane = ((i % 6) - 2.5) * 0.25;
        const s = i % 2 ? 1 : -1;
        p.position.set(i < 6 ? s * d : lane, 0.92, i < 6 ? lane : s * d);
      }),
    };
  },
  code: () => {
    const widths = [[0, 1.3], [0.3, 1.6], [0.6, 1.1], [0.6, 1.5], [0.3, 0.7], [0, 0.5]];
    const colours = [paint.signal, paint.sea, paint.amber, paint.foam, paint.sea, paint.signal];
    const rows = widths.map(([, w], i) => box(w, 0.17, 0.08, colours[i], 0.04));
    const caret = box(0.05, 0.24, 0.08, paint.white, 0.01);
    return {
      object: group(at(box(2.7, 2.1, 0.12, paint.ink, 0.08), 0, 1.2, -0.08), ...rows, caret),
      update: (t) => {
        const k = (t * 1.1) % 8;
        rows.forEach((row, i) => {
          const [indent, w] = widths[i];
          const typed = Math.max(0.001, smooth(k - i));
          row.scale.x = typed;
          row.position.set(-1.1 + indent + (w * typed) / 2, 1.95 - i * 0.3, 0.02);
          if (k >= i && k < i + 1) caret.position.set(-1.05 + indent + w * typed, row.position.y, 0.03);
        });
      },
    };
  },
  tree: () => {
    const at2 = (i: number): P3 => {
      const level = Math.floor(Math.log2(i + 1));
      const place = i + 1 - 2 ** level;
      return [((place + 0.5) / 2 ** level - 0.5) * 3, 2.1 - level * 0.62, 0];
    };
    const nodes = Array.from({ length: 15 }, (_, i) => at(ball(i ? 0.15 : 0.19, paint.sea), ...at2(i)));
    const branches = nodes.slice(1).map((_, i) => link(at2(Math.floor(i / 2)), at2(i + 1), 0.02, paint.ink));
    const seek = torus(0.24, 0.04, paint.signal);
    const route = [0, 2, 5, 11];
    return {
      object: group(...branches, ...nodes, seek),
      update: (t) => {
        const k = (t * 0.9) % 5;
        const i = Math.min(2, Math.floor(k));
        seek.position.set(...at2(route[i])).lerp(new THREE.Vector3(...at2(route[i + 1])), smooth(k - i));
        seek.position.z = 0.05;
      },
    };
  },
  database: () => {
    const store = (x: number, m: Paint) => at(group(...[0, 1, 2].map((i) => at(rod(0.42, 0.42, 0.34, i === 1 ? paint.white : m), 0, 0.25 + i * 0.4, 0))), x, 0, 0);
    const rows = Array.from({ length: 5 }, (_, i) => box(0.34, 0.12, 0.2, i % 2 ? paint.amber : paint.signal, 0.02));
    return {
      object: group(store(-1, paint.sea), store(1, paint.ink), ...rows),
      update: (t) => rows.forEach((r, i) => {
        const k = (t * 0.28 + i / 5) % 1;
        r.position.set(-1 + k * 2, 1.35 + Math.sin(k * Math.PI) * 0.8, 0);
        r.scale.setScalar(Math.max(0.001, smooth(Math.min(k, 1 - k) * 7)));
      }),
    };
  },
  pixels: () => {
    const N = 10;
    const cells = Array.from({ length: N * N }, (_, i) => {
      const [x, y] = [i % N, Math.floor(i / N)];
      const inside = Math.hypot(x - 4.5, y - 4.5);
      const face = inside < 3.4;
      const edge = Math.abs(inside - 3.2) < 0.75;
      const cell = box(0.2, 0.2, 0.12, face ? paint.amber : paint.foam, 0.02);
      at(cell, (x - 4.5) * 0.225, 1.25 + (4.5 - y) * 0.225, 0);
      return { cell, edge, base: face ? paint.amber : paint.foam, order: i };
    });
    const kernel = group();
    for (let i = 0; i < 4; i++) {
      const bar = box(0.72, 0.06, 0.14, paint.signal, 0.01);
      const a = (i * Math.PI) / 2;
      bar.rotation.z = a + Math.PI / 2;
      kernel.add(at(bar, Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0));
    }
    return {
      object: group(...cells.map((c) => c.cell), kernel),
      update: (t) => {
        const k = Math.min(N * N, (t * 16) % 130);
        const now = Math.min(N * N - 1, Math.floor(k));
        cells.forEach(({ cell, edge, base, order }) => {
          const done = order <= k;
          cell.material = done ? (edge ? paint.signal : paint.ink) : base;
          cell.position.z = done && edge ? 0.14 : 0;
        });
        kernel.position.set(cells[now].cell.position.x, cells[now].cell.position.y, 0.16);
      },
    };
  },
  neurons: () => {
    const sizes = [4, 6, 6, 3];
    const place = (l: number, i: number): P3 => [(l - 1.5) * 0.95, 1.2 + (i - (sizes[l] - 1) / 2) * 0.4, 0];
    const lit = sizes.map(() => glow(hue.sea));
    const wires = new Float32Array((4 * 6 + 6 * 6 + 6 * 3) * 6);
    let w = 0;
    for (let l = 0; l < 3; l++) for (let a = 0; a < sizes[l]; a++) for (let b = 0; b < sizes[l + 1]; b++) { wires.set([...place(l, a), ...place(l + 1, b)], w); w += 6; }
    const web = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(wires, 3)), lines.ink);
    return {
      object: group(web, ...sizes.flatMap((n, l) => Array.from({ length: n }, (_, i) => at(mesh(new THREE.SphereGeometry(0.14, 20, 14), lit[l]), ...place(l, i))))),
      update: (t) => {
        const k = (t * 1.6) % 5.5;
        lit.forEach((m, l) => {
          const on = Math.max(0, 1 - Math.abs(k - l) * 1.1);
          m.color.set(hue.sea).lerp(new THREE.Color("#ff4d8a"), on);
          m.emissive.copy(m.color);
          m.emissiveIntensity = 0.1 + on * 0.7;
        });
      },
    };
  },
  network: () => {
    const hubs: P3[] = [[-1.3, 0.5, 0.3], [-0.5, 1.5, -0.3], [0.6, 0.6, 0.4], [0.8, 1.9, -0.2], [1.4, 1, 0]];
    const roads = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]];
    const routes = [[0, 1, 3, 4], [0, 2, 4], [4, 2, 1, 0]].map((r) => new THREE.CatmullRomCurve3(r.map((i) => new THREE.Vector3(...hubs[i])), false, "catmullrom", 0));
    const packets = Array.from({ length: 6 }, (_, i) => box(0.17, 0.12, 0.12, [paint.amber, paint.signal, paint.white][i % 3], 0.02));
    return {
      object: group(...roads.map(([a, b]) => link(hubs[a], hubs[b], 0.022, paint.ink)), ...hubs.map((h, i) => at(i % 2 ? box(0.42, 0.24, 0.32, paint.sea, 0.05) : box(0.34, 0.34, 0.34, paint.ink, 0.06), ...h)), ...packets),
      update: (t) => packets.forEach((p, i) => { p.position.copy(routes[i % 3].getPointAt((t * 0.25 + i / 6) % 1)); p.position.y += 0.2; }),
    };
  },
  timing: () => {
    const rows = [1, 2, 4].map((period, r) => {
      const cells = Array.from({ length: 16 }, () => box(0.19, 0.07, 0.12, [paint.amber, paint.sea, paint.signal][r], 0.01));
      const rises = Array.from({ length: 16 }, () => box(0.05, 0.42, 0.12, [paint.amber, paint.sea, paint.signal][r], 0.01));
      return { period, r, cells, rises };
    });
    return {
      object: group(at(box(3.2, 2.2, 0.06, paint.ink, 0.06), 0, 1.25, -0.12), ...rows.flatMap(({ cells, rises }) => [...cells, ...rises])),
      update: (t) => rows.forEach(({ period, r, cells, rises }) => {
        const shift = Math.floor(t * 4);
        const level = (i: number) => Math.floor((i + shift) / period) % 2;
        cells.forEach((cell, i) => {
          const x = -1.42 + i * 0.19;
          const y = 1.8 - r * 0.7;
          cell.position.set(x, y + level(i) * 0.36, 0);
          rises[i].visible = i > 0 && level(i) !== level(i - 1);
          rises[i].position.set(x - 0.095, y + 0.18, 0);
        });
      }),
    };
  },
  lock: () => {
    const shackle = at(torus(0.45, 0.1, paint.foam, Math.PI), 0, 1.35, 0);
    const key = group(torus(0.18, 0.05, paint.signal), link([0.18, 0, 0], [0.85, 0, 0], 0.05, paint.signal), at(box(0.07, 0.2, 0.08, paint.signal), 0.78, -0.12, 0));
    return {
      object: group(at(box(1.35, 1.05, 0.5, paint.amber, 0.1), 0, 0.8, 0), at(ball(0.12, paint.ink), 0, 0.88, 0.24), at(box(0.09, 0.3, 0.08, paint.ink, 0.02), 0, 0.68, 0.25), shackle, key),
      update: (t) => {
        shackle.position.y = 1.35 + smooth(Math.sin(t * 0.9) * 2) * 0.26;
        key.position.set(Math.cos(t * 0.6) * 1.35 - 0.3, 1.9 + Math.sin(t * 1.4) * 0.1, 0.5);
      },
    };
  },
  gears: () => {
    const gear = (r: number, teeth: number, m: Paint) => {
      const g = group(at(mesh(new THREE.CylinderGeometry(r, r, 0.26, 40).rotateX(Math.PI / 2), m), 0, 0, 0), mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.3, 24).rotateX(Math.PI / 2), paint.white));
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2;
        const tooth = box(0.2, 0.2, 0.26, m, 0.03);
        tooth.rotation.z = a;
        g.add(at(tooth, Math.cos(a) * (r + 0.06), Math.sin(a) * (r + 0.06), 0));
      }
      return g;
    };
    const [a, b, d] = [gear(0.72, 14, paint.sea), gear(0.41, 8, paint.amber), gear(0.41, 8, paint.signal)];
    return {
      object: group(at(a, -0.45, 1.2, 0), at(b, 0.8, 1.55, 0), at(d, 0.62, 0.5, 0)),
      update: (t) => { a.rotation.z = t * 0.5; b.rotation.z = -t * 0.875; d.rotation.z = -t * 0.875 + 0.3; },
    };
  },
  letters: () => {
    const signs = [["ض", 0.95, hue.signal], ["a", 0.8, hue.sea], ["ع", 0.85, "#e09a1c"], ["R", 0.7, hue.sea], ["م", 0.75, hue.signal]] as const;
    const planes = signs.map(([text, size, colour]) => glyph(text, size, colour));
    return { object: group(...planes), update: (t) => planes.forEach((p, i) => { p.position.set((i - 2) * 0.62, 1.2 + Math.sin(t * 1.1 + i * 1.3) * 0.35, (i % 2) * 0.3); p.rotation.y = Math.sin(t * 0.7 + i) * 0.4; }) };
  },
  arch: () => {
    const frame = extrude((s) => {
      s.moveTo(-0.95, 0).lineTo(0.95, 0).lineTo(0.95, 1.35).quadraticCurveTo(0.9, 1.95, 0, 2.45).quadraticCurveTo(-0.9, 1.95, -0.95, 1.35).closePath();
      const hole = new THREE.Path();
      hole.moveTo(-0.68, 0.12).lineTo(0.68, 0.12).lineTo(0.68, 1.3).quadraticCurveTo(0.62, 1.75, 0, 2.1).quadraticCurveTo(-0.62, 1.75, -0.68, 1.3).closePath();
      s.holes.push(hole);
    }, 0.3, paint.sea);
    const light = glow(hue.amber);
    const lantern = group(link([0, 0, 0], [0, -0.45, 0], 0.012, paint.ink), at(mesh(new THREE.OctahedronGeometry(0.22, 1), light), 0, -0.62, 0), at(rod(0.05, 0.13, 0.1, paint.ink), 0, -0.42, 0));
    return { object: group(frame, at(lantern, 0, 2.05, 0)), update: (t) => { lantern.rotation.z = Math.sin(t * 1.1) * 0.12; light.emissiveIntensity = 0.8 + Math.sin(t * 2.3) * 0.15; } };
  },
  olive: () => {
    const crown: P3[] = [[0, 1.7, 0], [-0.6, 1.45, 0.1], [0.6, 1.5, -0.05], [-0.25, 2, -0.2], [0.35, 2.02, 0.15], [0.1, 1.4, 0.45]];
    const leaves = group(...crown.map((p, i) => at(ball(0.42 + scatter(i) * 0.12, paint.green), ...p)), ...crown.map((p, i) => at(ball(0.07, paint.ink), p[0] + 0.12, p[1] - 0.2, p[2] + 0.4 + (i % 2) * 0.05)));
    return { object: group(tube([[-0.1, 0, 0], [0.08, 0.5, 0], [-0.08, 0.95, 0], [0, 1.5, 0]], 0.17, paint.wood), tube([[0, 0.75, 0], [0.3, 1.1, 0], [0.5, 1.5, 0]], 0.08, paint.wood), leaves), update: (t) => { leaves.rotation.z = Math.sin(t * 0.8) * 0.025; } };
  },
  cross: () => {
    const plus = group(box(0.62, 0.2, 0.08, paint.white, 0.02), box(0.2, 0.62, 0.08, paint.white, 0.02));
    const beat = tube([[-1.5, 2.1, 0], [-0.6, 2.1, 0], [-0.4, 2.45, 0], [-0.15, 1.8, 0], [0.05, 2.1, 0], [1.5, 2.1, 0]], 0.03, paint.sea);
    return { object: group(at(box(1.9, 1.25, 0.6, paint.signal, 0.12), 0, 0.72, 0), at(plus, 0, 0.72, 0.31), at(torus(0.3, 0.06, paint.ink, Math.PI), 0, 1.35, 0), beat), update: (t) => plus.scale.setScalar(1 + Math.max(0, Math.sin(t * 5)) * 0.1) };
  },
  magnifier: () => {
    const rows = [0, 1, 2, 3, 4].map((i) => at(box(1.5 - (i % 3) * 0.25, 0.08, 0.03, i === 2 ? paint.amber : paint.foam, 0.01), 0, 1.9 - i * 0.3, 0.06));
    const handle = link([0, -0.42, 0], [0, -1.05, 0], 0.07, paint.wood);
    const lens = group(torus(0.42, 0.07, paint.ink), handle);
    lens.rotation.z = 0.7;
    return { object: group(at(box(2, 2.2, 0.06, paint.white, 0.03), 0, 1.25, 0), ...rows, lens), update: (t) => lens.position.set(Math.sin(t * 0.8) * 0.45, 1.3 + Math.cos(t * 0.55) * 0.45, 0.35) };
  },
  globe: () => {
    const world = group(ball(0.85, paint.sea));
    for (let i = 0; i < 4; i++) { const ring = torus(0.86, 0.012, paint.white); ring.rotation.y = (i * Math.PI) / 4; world.add(ring); }
    for (const y of [-0.45, 0, 0.45]) { const ring = torus(Math.sqrt(0.74 - y * y), 0.012, paint.white); ring.rotation.x = Math.PI / 2; world.add(at(ring, 0, y, 0)); }
    const moon = ball(0.1, paint.amber);
    return { object: group(at(world, 0, 1.2, 0), moon), update: (t) => { world.rotation.y = t * 0.4; moon.position.set(Math.cos(t) * 1.25, 1.2 + Math.sin(t) * 0.35, Math.sin(t) * 1.25); } };
  },
  heart: () => {
    const h = extrude((s) => { s.moveTo(0, -0.8); s.bezierCurveTo(-1.3, 0.1, -0.95, 1.05, -0.4, 0.9); s.bezierCurveTo(-0.15, 0.85, 0, 0.65, 0, 0.5); s.bezierCurveTo(0, 0.65, 0.15, 0.85, 0.4, 0.9); s.bezierCurveTo(0.95, 1.05, 1.3, 0.1, 0, -0.8); }, 0.35, paint.signal);
    const holder = at(group(h), 0, 1.15, 0);
    return { object: group(holder), update: (t) => { const b = Math.max(0, Math.sin(t * 4.2)) ** 6; holder.scale.setScalar(1 + b * 0.1); holder.rotation.y = Math.sin(t * 0.7) * 0.5; } };
  },
  scales: () => {
    const pan = () => group(link([0, 0, 0], [-0.3, -0.6, 0], 0.01, paint.ink), link([0, 0, 0], [0.3, -0.6, 0], 0.01, paint.ink), at(rod(0.36, 0.22, 0.12, paint.amber), 0, -0.65, 0));
    const [l, r] = [pan(), pan()];
    const beam = group(box(2.2, 0.08, 0.1, paint.amber, 0.03));
    return { object: group(at(rod(0.06, 0.08, 2, paint.ink), 0, 1.05, 0), at(rod(0.5, 0.55, 0.1, paint.ink), 0, 0.05, 0), at(beam, 0, 2.05, 0), at(ball(0.12, paint.signal), 0, 2.1, 0), l, r), update: (t) => { const a = Math.sin(t * 0.9) * 0.16; beam.rotation.z = a; l.position.set(-Math.cos(a) * 1.05, 2.05 - Math.sin(a) * 1.05, 0); r.position.set(Math.cos(a) * 1.05, 2.05 + Math.sin(a) * 1.05, 0); } };
  },
  speech: () => {
    const bubble = (m: Paint, s: number) => { const tail = mesh(new THREE.ConeGeometry(0.16, 0.36, 3), m); tail.rotation.z = Math.PI; return group(box(1.5, 0.85, 0.24, m, 0.12), at(tail, s * 0.45, -0.55, 0), ...[-0.35, 0, 0.35].map((x) => at(ball(0.08, paint.white), x, 0, 0.12))); };
    const [a, b] = [bubble(paint.sea, -1), bubble(paint.signal, 1)];
    return { object: group(a, b), update: (t) => { a.position.set(-0.6, 1.75 + Math.sin(t * 1.3) * 0.06, 0); b.position.set(0.6, 0.75 + Math.sin(t * 1.3 + 1.6) * 0.06, 0.25); const k = Math.floor(t * 3) % 3; [a, b].forEach((g) => g.children.slice(2).forEach((dot, i) => dot.scale.setScalar(i === k ? 1.35 : 1))); } };
  },
  house: () => {
    const roof = extrude((s) => { s.moveTo(-0.95, 0).lineTo(0.95, 0).lineTo(0, 0.8).closePath(); }, 1.2, paint.signal);
    const people = [paint.sea, paint.amber, paint.ink].map((m) => peg(m, 0.62));
    return { object: group(at(box(1.5, 1, 1.05, paint.white, 0.03), 0, 0.5, 0), at(roof, 0, 1, 0), at(box(0.36, 0.6, 0.05, paint.sea, 0.02), 0, 0.3, 0.54), ...people), update: (t) => people.forEach((p, i) => { const a = t * 0.4 + (i / 3) * Math.PI * 2; p.position.set(Math.cos(a) * 1.35, Math.abs(Math.sin(t * 4 + i)) * 0.05, Math.sin(a) * 1.1); }) };
  },
} satisfies Record<string, () => Motif>;

export type MotifName = keyof typeof motifs;
export const makeMotif = (name: string): Motif => motifs[name as MotifName]();
