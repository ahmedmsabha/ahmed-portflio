import { hue } from "@/lib/hue";
import * as THREE from "three";
import { at, ball, box, group, island, narrow, paint, rod, scatter, settle, shade, smooth, tube, type Model, type ModelContext } from "./kit";

const loader = new THREE.TextureLoader();
export async function screen(url: string) {
  const texture = await loader.loadAsync(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
export const pane = (map: THREE.Texture, w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));

/** A sketch of the admin panel. The real one shows students' names, so it is not pictured. */
function adminScreen() {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 460;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#f4f6fb";
  c.fillRect(0, 0, 640, 460);
  c.fillStyle = "#0b1b3b";
  c.fillRect(500, 0, 140, 460);
  c.fillStyle = "#33456e";
  for (let i = 0; i < 6; i++) c.fillRect(525, 60 + i * 46, 90, 12);
  c.fillStyle = "#ffffff";
  for (let i = 0; i < 3; i++) c.fillRect(24 + i * 156, 24, 140, 82);
  c.fillRect(24, 126, 452, 310);
  c.fillStyle = "#c9d2e6";
  for (let i = 0; i < 3; i++) c.fillRect(44 + i * 156, 48, 84, 12);
  for (let i = 0; i < 18; i++) {
    const h = 60 + scatter(i + 11) * 170;
    c.fillStyle = i === 17 ? "#2563eb" : hue.amber;
    c.fillRect(44 + i * 23.5, 416 - h, 15, h);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Almulhim: the web, desktop, phone and admin apps, all fed by one API. */
export async function devices({ rtl }: ModelContext): Promise<Model> {
  const [web, desktop, phone, phoneDark] = await Promise.all(
    ["web", "desktop", "phone", "phone-dark"].map((name) => screen(`${import.meta.env.BASE_URL}work/almulhim-${name}.webp`)),
  );
  const root = new THREE.Group();
  const side = rtl ? -1 : 1;

  const monitor = group(
    at(box(4.3, 2.75, 0.14, paint.white, 0.07), 0, 2.45, 0),
    at(pane(desktop, 4.08, 2.55), 0, 2.45, 0.076),
    at(rod(0.12, 0.16, 1.1, paint.foam), 0, 0.6, -0.1),
    at(rod(0.75, 0.8, 0.08, paint.foam), 0, 0.04, -0.1),
  );
  const lid = group(at(box(3.5, 2.24, 0.08, paint.white, 0.04), 0, 1.12, 0), at(pane(web, 3.3, 2.06), 0, 1.13, 0.046));
  lid.rotation.x = -0.24;
  const keys = group(at(box(3.5, 0.1, 2.1, paint.white, 0.04), 0, 0.05, 1.05), at(box(3.1, 0.02, 0.95, paint.foam, 0.01), 0, 0.105, 0.72), at(box(1.05, 0.02, 0.6, paint.foam, 0.01), 0, 0.105, 1.62));
  const laptop = group(at(lid, 0, 0.08, 0), keys);
  const handset = (map: THREE.Texture) => {
    const body = group(box(1.06, 2.14, 0.1, paint.ink, 0.05), at(pane(map, 0.98, 2.01), 0, 0, 0.054));
    body.rotation.x = -0.16;
    return group(at(body, 0, 1.12, 0));
  };
  const light = handset(phone);
  const dark = handset(phoneDark);
  const tablet = group(at(box(2.3, 1.68, 0.09, paint.ink, 0.045), 0, 0, 0), at(pane(adminScreen(), 2.16, 1.55), 0, 0, 0.049));
  tablet.rotation.x = -0.2;
  const tight = narrow();
  const spots: [number, number, number][] = tight
    ? [[0, -1.6, 0.02], [-1.55, 0.6, 0.2], [0.95, 1.75, -0.1], [2.05, 1.35, -0.2], [2.75, -0.5, -0.35]]
    : [[0.1, -1.5, 0.02], [-3.2, 0.1, 0.26], [2.05, 1.25, -0.12], [3.3, 0.95, -0.24], [4.85, 0.1, -0.4]];
  const places: [THREE.Object3D, number, number, number][] = [
    [monitor, ...spots[0]],
    [laptop, ...spots[1]],
    [light, ...spots[2]],
    [dark, ...spots[3]],
    [group(at(tablet, 0, 0.88, 0)), ...spots[4]],
  ];
  const holders = places.map(([thing, x, z, turn]) => at(group(thing), side * x, 0, z, side * turn));

  const hub = group(...[0, 1, 2].map((i) => at(rod(0.46, 0.46, 0.17, i === 1 ? paint.signal : paint.amber, 40), 0, 0.12 + i * 0.21, 0)));
  const HUB: [number, number, number] = tight ? [side * -0.3, 0, 3.35] : [side * -0.2, 0, 2.2];
  at(hub, ...HUB);
  const wires = places.map(([, x, z]) => {
    const a = new THREE.Vector3(side * x, 0.05, z + 0.15);
    const b = new THREE.Vector3(HUB[0], 0.05, HUB[2]);
    const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(side * (x > 0 ? 0.35 : -0.35), 0, 0.15));
    const points = [a, mid, b];
    root.add(tube(points.map((p) => p.toArray() as [number, number, number]), 0.025, paint.foam));
    const pulses = [0, 0.5].map((start) => {
      const pulse = ball(0.075, paint.amber);
      root.add(pulse);
      return { pulse, start };
    });
    return { curve: new THREE.CatmullRomCurve3(points), pulses };
  });
  const floor = new THREE.MeshStandardMaterial({ color: "#2a2e78", roughness: 0.9 });
  const ground = at(island(3.7, floor), 0, 0, 0.3);
  if (tight) ground.scale.setScalar(1.18);
  else ground.scale.x = 1.72;
  root.add(ground, hub, ...holders);
  const place = settle([hub, ...holders], 0.14, 3);
  return {
    root,
    fit: tight ? [3.95, 3.3] : [6.2, 2.75],
    center: [0, 1.5, 0],
    yaw: side * -0.02,
    pitch: 0.24,
    sway: 0.4,
    update({ time, seen }) {
      place(seen);
      wires.forEach(({ curve, pulses }, i) =>
        pulses.forEach(({ pulse, start }) => {
          const p = (time * 0.32 + start + i * 0.17) % 1;
          pulse.visible = seen > 1.8;
          pulse.position.copy(curve.getPointAt(i % 2 ? p : 1 - p));
          pulse.scale.setScalar(Math.max(0.001, smooth(Math.min(p, 1 - p) * 8)));
        }),
      );
    },
  };
}

/** HomeX: a house, and the trades that come to it. */
export function house(): Model {
  const root = new THREE.Group();
  const gable = new THREE.Shape();
  gable.moveTo(-1.75, 0).lineTo(1.75, 0).lineTo(0, 1.35).closePath();
  const front = shade(new THREE.Mesh(new THREE.ExtrudeGeometry(gable, { depth: 2.56, bevelEnabled: false }).translate(0, 0, -1.28), paint.white));
  const slope = Math.atan2(1.35, 1.75);
  const tiles = (s: number) => {
    const roof = box(2.55, 0.14, 3.1, paint.signal, 0.04);
    at(roof, s * 0.95, 0.72, 0);
    roof.rotation.z = -s * slope;
    return roof;
  };
  const pane2 = (x: number) => group(box(0.72, 0.72, 0.08, paint.wood, 0.02), at(box(0.58, 0.58, 0.05, paint.amber, 0.01), 0, 0, 0.03), at(box(0.05, 0.6, 0.03, paint.wood, 0.01), 0, 0, 0.06), at(box(0.6, 0.05, 0.03, paint.wood, 0.01), 0, 0, 0.06)).translateX(x);
  const walls = group(
    at(box(3.2, 1.9, 2.56, paint.white, 0.03), 0, 0.95, 0),
    at(box(0.75, 1.25, 0.1, paint.sea, 0.03), 0, 0.63, 1.28),
    at(ball(0.05, paint.amber), 0.25, 0.62, 1.36),
    at(group(pane2(-1.05), pane2(1.05)), 0, 1.05, 1.28),
  );
  const top = at(group(front, tiles(1), tiles(-1), at(box(0.42, 0.95, 0.42, paint.wood), -0.95, 1.15, -0.55)), 0, 1.9, 0);

  const bulb = group(ball(0.32, paint.amber), at(rod(0.15, 0.13, 0.26, paint.ink), 0, -0.36, 0));
  const hammer = group(at(rod(0.055, 0.065, 1.05, paint.wood, 14), 0, 0, 0), at(box(0.62, 0.24, 0.24, paint.ink, 0.05), 0, 0.55, 0));
  hammer.rotation.z = 0.6;
  const roller = group(at(shade(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.8, 24).rotateZ(Math.PI / 2), paint.sea)), 0, 0.42, 0), tube([[0.4, 0.42, 0], [0.55, 0.3, 0], [0.4, 0.12, 0], [0, 0.08, 0], [0, -0.1, 0]], 0.03, paint.ink), at(rod(0.06, 0.07, 0.5, paint.wood, 14), 0, -0.34, 0));
  const drop = shade(new THREE.Mesh(new THREE.LatheGeometry([[0, -0.36], [0.2, -0.28], [0.28, -0.08], [0.2, 0.14], [0.07, 0.36], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 28), paint.sea));
  const trades = [bulb, hammer, roller, drop].map((tool) => group(tool));
  const tree = (x: number, z: number, s: number) => at(group(at(rod(0.07, 0.1, 0.6, paint.wood), 0, 0.3, 0), at(ball(0.48, paint.green), 0, 0.95, 0), at(ball(0.34, paint.green), 0.18, 1.35, 0.05)), x, 0, z).add(at(ball(0.3 * s, paint.green), -0.2, 1.15, 0.2));
  const holders = [walls, top].map((part) => group(part));
  root.add(island(3.6), ...holders, ...trades, tree(-2.35, 0.6, 1), tree(2.4, -0.9, 0.9), at(box(0.8, 0.04, 1.7, paint.foam, 0.02), 0, 0.02, 2.2));
  const place = settle(holders, 0.35, 2);
  return {
    root,
    fit: [3.7, 2.75],
    center: [0, 1.65, 0],
    yaw: 0.55,
    pitch: 0.3,
    update({ time, seen }) {
      place(seen);
      const arrive = smooth((seen - 1) / 1.2);
      trades.forEach((tool, i) => {
        const a = time * 0.3 + (i / trades.length) * Math.PI * 2;
        tool.position.set(Math.cos(a) * 3, 2.35 + Math.sin(time * 1.1 + i * 2) * 0.25, Math.sin(a) * 3);
        tool.rotation.y = time * 0.8 + i;
        tool.scale.setScalar(Math.max(0.001, arrive));
      });
    },
  };
}

/** The traffic-light state machine, driving a crossroads. Cars wait for their own green. */
export function crossing(): Model {
  const root = new THREE.Group();
  const road = new THREE.MeshStandardMaterial({ color: "#4a4d74", roughness: 0.95 });
  root.add(island(3.7), at(box(6.9, 0.05, 1.7, road, 0.02), 0, 0.01, 0), at(box(1.7, 0.055, 6.9, road, 0.02), 0, 0.01, 0));
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      root.add(at(box(0.34, 0.02, 0.07, paint.white, 0.005), s * (1.25 + i * 0.6), 0.045, 0), at(box(0.07, 0.02, 0.34, paint.white, 0.005), 0, 0.045, s * (1.25 + i * 0.6)));
    }
  const COLOURS = ["#e23b4e", hue.amber, "#35b36f"];
  const signal = (x: number, z: number, turn: number) => {
    const lamps = COLOURS.map((colour) => new THREE.MeshStandardMaterial({ color: colour, emissive: colour, emissiveIntensity: 0, roughness: 0.4 }));
    const head = group(box(0.62, 1.6, 0.46, paint.ink, 0.1));
    lamps.forEach((lamp, i) => {
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.185, 20, 14), lamp);
      light.scale.z = 0.5;
      const hood = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.2, 24, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), paint.ink));
      head.add(at(light, 0, 0.48 - i * 0.48, 0.22), at(hood, 0, 0.48 - i * 0.48, 0.3));
    });
    root.add(at(group(at(rod(0.07, 0.09, 1.7, paint.ink), 0, 0.85, 0), at(head, 0, 2.4, 0)), x, 0, z, turn));
    return lamps;
  };
  const along = signal(-1.35, 1.35, 0.15);
  const across = signal(1.35, 1.35, 0.75);
  const car = (material: THREE.Material) => {
    const body = group(at(box(1, 0.3, 0.52, material, 0.09), 0, 0.28, 0), at(box(0.55, 0.26, 0.46, paint.foam, 0.08), -0.04, 0.52, 0));
    for (const x of [-0.3, 0.3]) for (const z of [-0.25, 0.25]) body.add(at(shade(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 18).rotateX(Math.PI / 2), paint.ink)), x, 0.14, z));
    root.add(body);
    return body;
  };
  const cars = [
    { body: car(paint.amber), p: -2.6, speed: 0, lane: 0.42, axis: 0 },
    { body: car(paint.sea), p: -1.7, speed: 0, lane: -0.42, axis: 1 },
  ];
  // States: along green, along yellow, across green, across yellow.
  const HOLD = [4.2, 1.2, 4.2, 1.2];
  const CYCLE = HOLD.reduce((a, b) => a + b);
  let before = 0;
  return {
    root,
    fit: [3.75, 2.6],
    center: [0, 1.05, 0],
    yaw: 0.42,
    pitch: 0.42,
    update({ time }) {
      const dt = Math.min(0.05, Math.max(0, time - before));
      before = time;
      let t = time % CYCLE;
      let state = 0;
      while (t > HOLD[state]) t -= HOLD[state++];
      const lit = [state === 0 ? 2 : state === 1 ? 1 : 0, state === 2 ? 2 : state === 3 ? 1 : 0];
      [along, across].forEach((lamps, k) => lamps.forEach((lamp, i) => {
        const on = i === lit[k] ? 1 : 0;
        lamp.emissiveIntensity += (on * 1.5 - lamp.emissiveIntensity) * 0.25;
        lamp.color.set(COLOURS[i]).multiplyScalar(on ? 1 : 0.32);
      }));
      for (const c of cars) {
        const stop = -1.6;
        const waiting = lit[c.axis] !== 2 && c.p <= stop && c.p > stop - 1.3;
        const wanted = waiting ? Math.max(0, (stop - c.p) * 1.6) : 1.9;
        c.speed += (wanted - c.speed) * Math.min(1, dt * 5);
        c.p += c.speed * dt;
        if (c.p > 3.1) c.p = -3.1;
        const fade = Math.max(0.001, smooth((3.1 - Math.abs(c.p)) * 3));
        if (c.axis === 0) at(c.body, c.p, 0.03, c.lane);
        else at(c.body, -c.lane, 0.03, -c.p, Math.PI / 2);
        c.body.scale.setScalar(fade);
      }
    },
  };
}
