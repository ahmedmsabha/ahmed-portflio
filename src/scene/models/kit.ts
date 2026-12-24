import { hue } from "@/lib/hue";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type ModelContext = {
  rtl: boolean;
  labels: string[];
  values: number[];
};

/** `seen` for a visitor who wants no motion: every entrance has finished. */
export const STILL = 60;

export type Frame = {
  time: number;
  /** Seconds since the model first came into view. */
  seen: number;
  /** Index the visitor is pointing at in the text beside the model, or -1. */
  focus: number;
  /** Which items the page's filter leaves in. Empty means all of them. */
  kept: ReadonlySet<number>;
};

export type Model = {
  root: THREE.Object3D;
  /** Half the width and height the camera must fit, in scene units. */
  fit: [number, number];
  center: [number, number, number];
  yaw?: number;
  pitch?: number;
  /** How far the model turns with the pointer. */
  sway?: number;
  /** Parts that can be clicked, in the page's order. */
  picks?: THREE.Object3D[];
  update?: (frame: Frame) => void;
  layout?: (aspect: number) => Pick<Model, "fit" | "center">;
};

const matte = (color: string, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });

/** One set of paints for every model, so day and night switch in one place. */
export const paint = {
  ink: matte(hue.ink),
  white: matte(hue.white),
  foam: matte(hue.foam),
  sea: matte(hue.sea),
  signal: matte(hue.signal),
  amber: matte(hue.amber),
  sand: matte(hue.sand, 0.95),
  wood: matte(hue.wood),
  green: matte(hue.green),
};
export type Paint = THREE.Material;

const line = new THREE.LineBasicMaterial({ color: hue.ink });
export const lines = { ink: line, signal: new THREE.LineBasicMaterial({ color: hue.signal }) };

export function paintNight(n: number) {
  const mix = (material: { color: THREE.Color }, day: string, night: string) =>
    material.color.set(day).lerp(new THREE.Color(night), n);
  mix(paint.ink, hue.ink, hue.nightInk);
  mix(paint.white, hue.white, hue.nightWhite);
  mix(paint.foam, hue.foam, hue.nightFoam);
  mix(paint.signal, hue.signal, hue.nightSignal);
  mix(paint.sand, hue.sand, hue.nightSand);
  mix(lines.ink, hue.ink, hue.nightLine);
  mix(lines.signal, hue.signal, hue.nightSignal);
}

export function box(w: number, h: number, d: number, material: Paint, radius = 0.05) {
  const r = Math.min(radius, w / 2.01, h / 2.01, d / 2.01);
  return shade(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), material));
}
export const ball = (r: number, material: Paint) => shade(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), material));
export const rod = (top: number, bottom: number, h: number, material: Paint, sides = 28) =>
  shade(new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, h, sides), material));
export function tube(points: [number, number, number][], r: number, material: Paint) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return shade(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, r, 8), material));
}
export function shade<T extends THREE.Mesh>(mesh: T) {
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
export function at<T extends THREE.Object3D>(object: T, x: number, y: number, z: number, ry = 0) {
  object.position.set(x, y, z);
  object.rotation.y = ry;
  return object;
}
export function group(...children: THREE.Object3D[]) {
  const g = new THREE.Group();
  if (children.length) g.add(...children);
  return g;
}
export const edges = (geometry: THREE.BufferGeometry, material: THREE.LineBasicMaterial = lines.ink) =>
  new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 25), material);

/** The round patch of ground a model stands on. Its top is at y = 0. */
export function island(radius: number, material: Paint = paint.sand) {
  const profile = [
    [0, -0.3],
    [radius * 0.96, -0.3],
    [radius, -0.22],
    [radius, -0.08],
    [radius * 0.985, -0.02],
    [radius * 0.96, 0],
    [0, 0],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const mesh = shade(new THREE.Mesh(new THREE.LatheGeometry(profile, 72), material));
  return mesh;
}

/** Phones get tighter groupings and larger labels. */
export const narrow = () => window.innerWidth < 768;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const easeOut = (v: number) => 1 - (1 - clamp01(v)) ** 4;
export const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
/** Same scatter every visit. */
export const scatter = (n: number) => {
  const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453;
  return v - Math.floor(v);
};

/** Parts start scattered and settle into place, like the detections in the opening scene. */
export function settle(parts: THREE.Object3D[], step = 0.06, reach = 2.6) {
  const homes = parts.map((part, i) => ({
    part,
    home: part.position.clone(),
    from: new THREE.Vector3(scatter(i) - 0.5, 0.35 + scatter(i + 40) * 0.6, scatter(i + 80) - 0.5).multiplyScalar(reach),
  }));
  return (seen: number) => {
    homes.forEach(({ part, home, from }, i) => {
      const away = 1 - easeOut((seen - i * step) / 1.1);
      part.position.copy(home).addScaledVector(from, away);
      part.scale.setScalar(Math.max(0.001, 1 - away));
    });
  };
}

type TextOptions = { size?: [number, number]; color?: string; back?: string; align?: CanvasTextAlign; end?: string; rtl?: boolean; px?: number };

export function textTexture(text: string, { size = [512, 128], color = hue.ink, back, align = "center", end, rtl, px = 56 }: TextOptions = {}) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = size;
  const c = canvas.getContext("2d")!;
  if (back) {
    c.fillStyle = back;
    c.beginPath();
    c.roundRect(4, 4, size[0] - 8, size[1] - 8, size[1] * 0.3);
    c.fill();
  }
  c.fillStyle = color;
  c.textBaseline = "middle";
  c.direction = rtl ? "rtl" : "ltr";
  const pad = 36;
  const write = (words: string, side: CanvasTextAlign, room: number) => {
    let fontSize = px;
    do c.font = `600 ${fontSize--}px "Alexandria Variable", sans-serif`;
    while (c.measureText(words).width > room && fontSize > 14);
    c.textAlign = side;
    c.fillText(words, side === "center" ? size[0] / 2 : side === "left" ? pad : size[0] - pad, size[1] / 2 + px * 0.05);
  };
  const [start, finish]: CanvasTextAlign[] = rtl ? ["right", "left"] : ["left", "right"];
  if (end === undefined) write(text, align, size[0] - pad * 2);
  else {
    write(text, start, size[0] - pad * 2 - px * 2.4);
    write(end, finish, px * 2.4);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A label that always faces the camera. */
export function tag(text: string, height: number, options: TextOptions = {}) {
  const size = options.size ?? [512, 128];
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: textTexture(text, { back: hue.white, ...options, size }), depthTest: false, transparent: true }),
  );
  sprite.scale.set((height * size[0]) / size[1], height, 1);
  sprite.renderOrder = 10;
  return sprite;
}

/** A small standing figure, like a board-game piece. */
export function peg(material: Paint, height = 0.8) {
  const body = at(rod(height * 0.13, height * 0.24, height * 0.66, material), 0, height * 0.33, 0);
  const head = at(ball(height * 0.18, material), 0, height * 0.8, 0);
  return group(body, head);
}
