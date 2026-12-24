import { hue } from "@/lib/hue";
import * as THREE from "three";
import { governorates } from "./gaza";
import { at, ball, box, clamp01, easeOut, edges, group, island, lines, narrow, paint, peg, rod, scatter, settle, shade, smooth, tag, tube, type Model, type ModelContext } from "./kit";

/** The Gaza Strip. Each governorate stands as tall as its rate. */
export function map({ rtl }: ModelContext): Model {
  const root = new THREE.Group();
  const highest = Math.max(...governorates.map((g) => g.rate));
  const lowest = Math.min(...governorates.map((g) => g.rate));
  const low = new THREE.Color("#8fc7c6");
  const middling = new THREE.Color("#f0b35a");
  const high = new THREE.Color(hue.signal);
  const blocks = governorates.map((area) => {
    const shape = new THREE.Shape();
    for (let i = 0; i < area.outline.length; i += 2) shape[i ? "lineTo" : "moveTo"](area.outline[i], area.outline[i + 1]);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2);
    const share = (area.rate - lowest) / (highest - lowest);
    const material = new THREE.MeshStandardMaterial({ color: share < 0.5 ? low.clone().lerp(middling, share * 2) : middling.clone().lerp(high, share * 2 - 1), roughness: 0.7 });
    const block = shade(new THREE.Mesh(geometry, material));
    geometry.computeBoundingBox();
    const middle = geometry.boundingBox!.getCenter(new THREE.Vector3());
    const label = tag(`${rtl ? area.ar : area.en}  ${area.rate.toFixed(0)}`, narrow() ? 0.66 : 0.5, { size: [460, 104], px: 46, rtl });
    root.add(block, label);
    return { block, label, middle, height: (area.rate / highest) * 1.7, order: middle.z };
  });
  blocks.sort((a, b) => a.order - b.order);
  root.add(at(island(5.1, paint.foam), 0, 0, 0));
  return {
    root,
    fit: [5.2, 4.25],
    center: [0, 0.2, 0.1],
    yaw: 0.4,
    pitch: 0.8,
    sway: 0.5,
    update({ seen }) {
      blocks.forEach(({ block, label, middle, height }, i) => {
        const grown = easeOut((seen - 0.2 - i * 0.16) / 1.4);
        block.scale.y = 0.05 + height * grown;
        label.position.set(middle.x, height * grown + 0.55, middle.z);
        label.material.opacity = clamp01(grown * 2 - 1);
      });
    },
  };
}

/** The 42 malignant cases of the test set. Forty-one land in the tray and one rolls away. */
export function beads(): Model {
  const root = new THREE.Group();
  const geometry = new THREE.SphereGeometry(0.3, 28, 20);
  const MISSED = 30;
  const items: THREE.Object3D[] = [];
  let lost!: THREE.Object3D;
  for (let i = 0; i < 42; i++) {
    const x = ((i % 7) - 3) * 0.74;
    const z = (Math.floor(i / 7) - 2.5) * 0.74;
    if (i === MISSED) {
      const socket = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 10, 40).rotateX(Math.PI / 2), paint.signal);
      root.add(at(socket, x, 0.13, z));
      lost = group(shade(new THREE.Mesh(geometry, paint.signal)));
      continue;
    }
    items.push(at(shade(new THREE.Mesh(geometry, paint.sea)), x, 0.42, z));
  }
  root.add(
    at(box(5.7, 0.24, 5, paint.white, 0.1), 0, 0, 0),
    at(box(5.7, 0.45, 0.16, paint.white, 0.06), 0, 0.2, -2.5),
    at(box(5.7, 0.45, 0.16, paint.white, 0.06), 0, 0.2, 2.5),
    at(box(0.16, 0.45, 5, paint.white, 0.06), -2.85, 0.2, 0),
    at(box(0.16, 0.45, 5, paint.white, 0.06), 2.85, 0.2, 0),
    at(island(4.5), 0, -0.14, 0),
    lost,
    ...items,
  );
  const place = settle(items, 0.03, 4.5);
  const path = new THREE.CatmullRomCurve3(
    [[-0.74, 0.42, 1.11], [0.6, 1.9, 1.9], [1.7, 0.95, 2.75], [2.3, 0.2, 3.25], [2.75, 0.16, 3.05]].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  return {
    root,
    fit: [4.3, 3.1],
    center: [0, 0, 0.1],
    yaw: 0.45,
    pitch: 0.72,
    update({ time, seen }) {
      place(seen);
      const roll = smooth((seen - 2.2) / 1.9);
      lost.visible = seen > 0.9;
      lost.position.copy(path.getPointAt(roll));
      lost.children[0].rotation.set(roll * 9, 0, -roll * 7);
      if (roll === 1) lost.position.x += Math.sin(time * 1.2) * 0.03;
    },
  };
}

/** Voice in, rules first, then a model that does not exist yet, then the doctor who decides. */
export function relay({ rtl }: ModelContext): Model {
  const root = new THREE.Group();
  const side = rtl ? -1 : 1;
  const bars = Array.from({ length: 9 }, (_, i) => {
    const bar = rod(0.09, 0.09, 1, paint.sea, 16);
    root.add(at(bar, side * (-4.3 + i * 0.25), 0.9, 0));
    return bar;
  });
  const lamp = new THREE.MeshStandardMaterial({ color: hue.amber, emissive: hue.amber, emissiveIntensity: 0 });
  const gate = group(
    at(box(0.26, 2, 0.26, paint.ink), 0, 1, -0.75),
    at(box(0.26, 2, 0.26, paint.ink), 0, 1, 0.75),
    at(box(0.3, 0.3, 1.8, paint.ink), 0, 2.05, 0),
    at(ball(0.2, lamp), 0, 2.4, 0),
  );
  root.add(at(gate, side * -1.35, 0, 0));
  // Drawn as an outline because no model has been trained yet.
  const unbuilt = new THREE.BoxGeometry(1.3, 1.3, 1.3);
  root.add(at(edges(unbuilt), side * 0.85, 0.85, 0), at(edges(new THREE.IcosahedronGeometry(0.42, 1)), side * 0.85, 0.85, 0));
  const doctor = peg(paint.white, 1.9);
  const scope = tube([[-0.2, 1.42, 0.2], [-0.16, 1.05, 0.37], [0, 0.85, 0.42], [0.16, 1.05, 0.37], [0.2, 1.42, 0.2]], 0.035, paint.ink);
  root.add(at(group(doctor, scope), side * 3.4, 0, 0, side * -0.5));
  const board = group(box(0.9, 1.15, 0.07, paint.wood), at(box(0.76, 0.96, 0.04, paint.white, 0.01), 0, -0.04, 0.04));
  for (let i = 0; i < 4; i++) board.add(at(box(i === 0 ? 0.5 : 0.58, 0.06, 0.02, i === 0 ? paint.signal : paint.foam, 0.005), 0, 0.24 - i * 0.18, 0.07));
  board.rotation.x = -0.3;
  root.add(at(board, side * 2.75, 0.75, 1));
  const ground = shade(new THREE.Mesh(new RoundedSlab(), paint.sand));
  root.add(ground);

  const calls = Array.from({ length: 5 }, (_, i) => {
    const urgent = i === 2;
    const call = ball(urgent ? 0.17 : 0.12, urgent ? paint.signal : paint.sea);
    root.add(call);
    return { call, urgent, start: i / 5 };
  });
  return {
    root,
    fit: [4.75, 2],
    center: [0, 1.05, 0],
    yaw: side * 0.22,
    pitch: 0.24,
    update({ time }) {
      bars.forEach((bar, i) => (bar.scale.y = 0.25 + 1.15 * Math.abs(Math.sin(time * 2.1 + i * 0.9) * Math.sin(time * 0.8 + i * 0.35))));
      let alarm = 0;
      calls.forEach(({ call, urgent, start }) => {
        const p = (start + time * 0.11) % 1;
        const x = -2.1 + p * 5;
        call.position.set(side * x, 0.85, 0);
        if (urgent) {
          // Past the gate it goes straight over the model to the doctor.
          const over = clamp01((x + 1.35) / 4.2);
          call.position.y = 0.85 + Math.sin(over * Math.PI) * 1.75;
          alarm = Math.max(0, 1 - Math.abs(x + 1.2) / 0.7);
        }
        call.scale.setScalar(Math.max(0.001, smooth(Math.min(p, 1 - p) * 12)));
      });
      lamp.emissiveIntensity = alarm * 1.6;
    },
  };
}

class RoundedSlab extends THREE.ExtrudeGeometry {
  constructor(w = 9.8, d = 3.4, r = 1.2) {
    const s = new THREE.Shape();
    const [x, y] = [w / 2, d / 2];
    s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
    super(s, { depth: 0.2, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
    this.rotateX(-Math.PI / 2).translate(0, -0.25, 0);
  }
}

/** A proposal, so it is a drawing: only outlines, over a grid. */
export function drone(): Model {
  const root = new THREE.Group();
  const craft = new THREE.Group();
  craft.add(edges(new THREE.CylinderGeometry(0.85, 0.65, 0.45, 8)), at(edges(new THREE.CylinderGeometry(0.4, 0.75, 0.22, 8)), 0, 0.33, 0));
  const props = [45, 135, 225, 315].map((angle) => {
    const a = (angle * Math.PI) / 180;
    const [x, z] = [Math.cos(a) * 2.1, Math.sin(a) * 2.1];
    const arm = edges(new THREE.BoxGeometry(1.5, 0.12, 0.16));
    arm.rotation.y = -a;
    at(arm, x * 0.66, 0.05, z * 0.66, -a);
    const blades = edges(new THREE.BoxGeometry(1.35, 0.02, 0.13));
    craft.add(arm, at(edges(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 10)), x, 0.12, z), at(blades, x, 0.36, z));
    craft.add(at(edges(new THREE.CylinderGeometry(0.78, 0.78, 0.05, 40, 1, true)), x, 0.36, z));
    return blades;
  });
  const kit = group(edges(new THREE.BoxGeometry(0.95, 0.62, 0.72), lines.signal));
  kit.add(at(edges(new THREE.BoxGeometry(0.36, 0.1, 0.01), lines.signal), 0, 0, 0.37), at(edges(new THREE.BoxGeometry(0.1, 0.36, 0.01), lines.signal), 0, 0, 0.37));
  craft.add(at(kit, 0, -0.68, 0));
  for (const s of [-1, 1])
    craft.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([[s * 0.5, -0.2, 0], [s * 0.85, -1.05, 0], [s * 0.85, -1.05, 0.8], [s * 0.85, -1.05, -0.8]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), lines.ink));
  root.add(craft);

  // Broken ground below, scanned as it passes.
  const land = new THREE.PlaneGeometry(8, 6, 20, 15).rotateX(-Math.PI / 2);
  const spots = land.attributes.position;
  for (let i = 0; i < spots.count; i++) {
    const [x, z] = [spots.getX(i), spots.getZ(i)];
    spots.setY(i, Math.max(0, Math.sin(x * 1.3) * Math.cos(z * 1.1)) * 0.55 + scatter(i) * 0.12);
  }
  const terrain = new THREE.Mesh(land, new THREE.MeshBasicMaterial({ color: hue.sea, wireframe: true, transparent: true, opacity: 0.32 }));
  root.add(at(terrain, 0, -2.3, 0));
  const beam = edges(new THREE.ConeGeometry(1.5, 2, 4, 1, true), lines.signal);
  root.add(beam);
  return {
    root,
    fit: [4, 2.9],
    center: [0, -0.7, 0],
    yaw: 0.6,
    pitch: 0.34,
    sway: 0.6,
    update({ time }) {
      craft.position.set(Math.sin(time * 0.5) * 0.7, 0.35 + Math.sin(time * 1.4) * 0.12, Math.cos(time * 0.37) * 0.35);
      craft.rotation.set(Math.cos(time * 0.37) * 0.05, time * 0.12, -Math.cos(time * 0.5) * 0.1);
      props.forEach((blade, i) => (blade.rotation.y = time * (i % 2 ? 17 : -17)));
      beam.position.set(craft.position.x, craft.position.y - 2.05, craft.position.z);
    },
  };
}

/** An answer on the left, tied to the exact line of the page it came from. */
export function copilot({ rtl }: ModelContext): Model {
  const root = new THREE.Group();
  const side = rtl ? -1 : 1;
  const sheet = (highlight = -1) => {
    const page = group(box(2.1, 2.8, 0.05, paint.white, 0.02), at(box(1.1, 0.13, 0.02, paint.ink, 0.01), side * -0.3, 1.08, 0.035));
    for (let i = 0; i < 8; i++) page.add(at(box(i === 7 ? 0.9 : 1.62, 0.08, 0.02, i === highlight ? paint.amber : paint.foam, 0.01), i === 7 ? side * -0.36 : 0, 0.75 - i * 0.25, 0.035));
    return page;
  };
  const pages = [2, 1, 0].map((i) => at(sheet(i === 0 ? 4 : -1), side * (1.35 + i * 0.42), 1.62 + i * 0.08, -i * 0.42, side * -0.32));
  const bubble = group(box(2.5, 1.75, 0.3, paint.sea, 0.14));
  const tail = shade(new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 3), paint.sea));
  tail.rotation.z = Math.PI;
  bubble.add(at(tail, side * -0.7, -1.05, 0));
  [1.8, 1.9, 1.3].forEach((w, i) => bubble.add(at(box(w, 0.12, 0.03, paint.white, 0.01), side * (w / 2 - 0.98), 0.48 - i * 0.29, 0.16)));
  const chip = box(0.62, 0.27, 0.08, paint.amber, 0.04);
  bubble.add(at(chip, side * 0.62, -0.5, 0.17));
  at(bubble, side * -1.75, 1.75, 0.5, side * 0.28);
  const thread = tube([[side * -0.85, 1.25, 0.72], [side * -0.2, 0.75, 1.35], [side * 0.45, 0.95, 1.05], [side * 0.62, 1.36, 0.36]], 0.035, paint.amber);
  const spark = ball(0.1, paint.signal);
  const path = new THREE.CatmullRomCurve3([[-0.85, 1.25, 0.72], [-0.2, 0.75, 1.35], [0.45, 0.95, 1.05], [0.62, 1.36, 0.36]].map(([x, y, z]) => new THREE.Vector3(side * x, y, z)));
  const holders = [...pages, bubble].map((part) => group(part));
  root.add(island(3.5), thread, spark, ...holders);
  const place = settle(holders, 0.16, 2.6);
  return {
    root,
    fit: [3.7, 2.2],
    center: [0, 1.4, 0],
    yaw: 0,
    pitch: 0.2,
    update({ time, seen }) {
      place(seen);
      thread.visible = spark.visible = seen > 1.4;
      spark.position.copy(path.getPointAt((time * 0.45) % 1));
      bubble.position.y = 1.75 + Math.sin(time * 1.2) * 0.05;
    },
  };
}

/** People keep their number from frame to frame. The trails show where each has been. */
export function tracking(): Model {
  const root = new THREE.Group();
  const colours = [paint.sea, paint.amber, paint.ink, paint.white, paint.green];
  const TRAIL = 46;
  const where = (i: number, t: number) => {
    const speed = 0.3 + i * 0.045;
    const phase = i * 1.31;
    return [Math.sin(t * speed + phase * 2) * (2.6 - (i % 3) * 0.5), Math.cos(t * speed * 0.8 + phase) * (1.9 - (i % 2) * 0.55)] as const;
  };
  const people = colours.map((colour, i) => {
    const person = peg(colour, 1.25);
    const frame = at(edges(new THREE.BoxGeometry(0.8, 1.45, 0.8), lines.signal), 0, 0.72, 0);
    const label = at(tag(String(i + 1), 0.42, { size: [128, 128], px: 84, back: hue.signal, color: "#ffffff" }), 0, 1.78, 0);
    const holder = group(person, frame, label);
    const points = new Float32Array(TRAIL * 3);
    const trail = new THREE.Line(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(points, 3)), lines.signal);
    trail.frustumCulled = false;
    root.add(holder, trail);
    return { holder, points, trail };
  });
  root.add(island(3.7));
  return {
    root,
    fit: [3.8, 2.2],
    center: [0, 0.6, 0],
    yaw: 0.4,
    pitch: 0.5,
    update({ time }) {
      const t = time + 20;
      people.forEach(({ holder, points, trail }, i) => {
        const [x, z] = where(i, t);
        const [nx, nz] = where(i, t + 0.05);
        holder.position.set(x, Math.abs(Math.sin(t * 5 + i)) * 0.05, z);
        holder.children[0].rotation.y = Math.atan2(nx - x, nz - z);
        for (let k = 0; k < TRAIL; k++) {
          const [px, pz] = where(i, t - k * 0.09);
          points.set([px, 0.03, pz], k * 3);
        }
        trail.geometry.attributes.position.needsUpdate = true;
      });
    },
  };
}

/** The opening scene in miniature: guesses at the water's edge, the ones thrown out, and the line that holds. */
export function shore({ rtl }: ModelContext): Model {
  const root = new THREE.Group();
  const side = rtl ? -1 : 1;
  const R = 3.5;
  const EDGE = 0.25;
  const water = new THREE.MeshStandardMaterial({ color: hue.sea, roughness: 0.35 });
  const N = 60;
  const surface = new THREE.PlaneGeometry(1, 1, N, 1).rotateX(-Math.PI / 2);
  const spots = surface.attributes.position;
  const sea = new THREE.Mesh(surface, water);
  sea.receiveShadow = true;
  sea.frustumCulled = false;
  const wave = (x: number, t: number) => EDGE + Math.sin(x * 1.9 + t * 0.8) * 0.13 + Math.sin(x * 4.3 - t * 1.1) * 0.06;
  const dots = Array.from({ length: 17 }, (_, i) => {
    const x = ((i / 16) * 2 - 1) * 2.9;
    const fooled = [3, 8, 13].includes(i);
    const dot = fooled
      ? new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 10, 28).rotateX(Math.PI / 2), paint.signal)
      : ball(0.1, paint.signal);
    root.add(dot);
    return { dot, x, off: fooled ? 0.75 + scatter(i) * 0.5 : (scatter(i + 9) - 0.5) * 0.16 };
  });
  const fitted = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 6.4, 10).rotateZ(Math.PI / 2), paint.white));
  const boat = (x: number, z: number, colour: THREE.Material, turn: number) => {
    const hull = shade(new THREE.Mesh(new THREE.SphereGeometry(0.55, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), colour));
    hull.scale.set(1, 0.55, 0.42);
    return at(group(at(hull, 0, 0.3, 0), at(box(0.12, 0.05, 0.42, paint.wood, 0.01), 0.1, 0.28, 0)), x, 0, z, turn);
  };
  const resting = boat(side * -1.3, 1.75, paint.amber, 0.5);
  const afloat = boat(side * 1, -1.6, paint.white, -0.3);
  root.add(island(R), sea, at(fitted, 0, 0.16, EDGE), resting, afloat);
  return {
    root,
    fit: [3.6, 2.1],
    center: [0, 0.1, 0],
    yaw: side * 0.35,
    pitch: 0.62,
    update({ time, seen }) {
      for (let i = 0; i <= N; i++) {
        const x = ((i / N) * 2 - 1) * R * 0.985;
        const back = -Math.sqrt(Math.max(0, (R * 0.985) ** 2 - x * x));
        spots.setXYZ(i, x, 0.05, back);
        spots.setXYZ(i + N + 1, x, 0.02, Math.min(-back, wave(x, time)));
      }
      spots.needsUpdate = true;
      const land = easeOut((seen - 0.2) / 1.6);
      dots.forEach(({ dot, x, off }, i) => dot.position.set(x, 0.13 + (1 - land) * (1 + scatter(i) * 2), wave(x, time) + off * land));
      fitted.scale.x = Math.max(0.001, smooth((seen - 1.4) / 0.9));
      afloat.position.y = Math.sin(time * 1.3) * 0.05;
      afloat.rotation.z = Math.sin(time) * 0.05;
    },
  };
}
