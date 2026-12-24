import * as THREE from "three";
import { isStill, onMotionChange } from "@/lib/motion";
import { STILL, paintNight, type Frame, type Model, type ModelContext } from "./kit";
import { builders, type ModelName } from "./builders";

type Slot = {
  canvas: HTMLCanvasElement;
  pen: CanvasRenderingContext2D;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  model: Model;
  frame: Frame;
  started: number;
  visible: boolean;
  dirty: boolean;
  turn: number;
  spin: number;
  held: boolean;
  /** In a dialog. While one is open, the models behind it rest. */
  front: boolean;
  asked: number;
  hover: number;
  /** Where the pointer is on the canvas, waiting to be tested against the model. */
  probe?: THREE.Vector2;
  events: ModelEvents;
  tilt: THREE.Vector2;
};

export type ModelEvents = {
  /** A tap or click, not a drag. Models without separate parts always answer 0. */
  onPick?: (index: number) => void;
  onHover?: (index: number) => void;
};

export type ModelHandle = {
  setFocus: (index: number) => void;
  setKept: (kept: ReadonlySet<number>) => void;
  dispose: () => void;
};

const slots = new Set<Slot>();
const pointer = new THREE.Vector2(0.5, 0.5);
let renderer: THREE.WebGLRenderer | undefined;
let width = 0;
let height = 0;
let night = -1;
let running = 0;

/**
 * Every model on the page shares this one WebGL context. Each is drawn here,
 * then copied to its own canvas, so twelve models cost one renderer.
 */
function getRenderer() {
  if (renderer) return renderer;
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setScissorTest(true);
  window.addEventListener("pointermove", (event) => pointer.set(event.clientX / innerWidth, event.clientY / innerHeight), {
    passive: true,
  });
  document.addEventListener("visibilitychange", wake);
  const redraw = () => {
    for (const slot of slots) slot.dirty = true;
    wake();
  };
  onMotionChange(redraw);
  new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return renderer;
}

function measure(slot: Slot) {
  const { clientWidth: w, clientHeight: h } = slot.canvas;
  if (!w || !h) return;
  const ratio = Math.min(devicePixelRatio, innerWidth < 768 ? 1.5 : 1.75);
  slot.canvas.width = Math.round(w * ratio);
  slot.canvas.height = Math.round(h * ratio);
  slot.camera.aspect = w / h;
  if (slot.model.layout) Object.assign(slot.model, slot.model.layout(w / h));
  slot.camera.updateProjectionMatrix();
  slot.dirty = true;
  wake();
}

function aim(slot: Slot, dt: number) {
  const { camera, model } = slot;
  const still = isStill();
  const [halfWidth, halfHeight] = model.fit;
  const tan = Math.tan((camera.fov * Math.PI) / 360);
  const distance = Math.max(halfHeight / tan, halfWidth / (tan * camera.aspect)) * 1.12;
  if (!slot.held) {
    slot.turn += slot.spin * dt;
    slot.spin *= Math.exp(-dt * 3);
    // Come home slowly after a drag.
    slot.turn *= Math.exp(-dt * 0.35);
  }
  const sway = still ? 0 : (model.sway ?? 0.35);
  slot.tilt.x += ((pointer.x - 0.5) * sway - slot.tilt.x) * (1 - Math.exp(-dt * 4));
  slot.tilt.y += ((pointer.y - 0.5) * sway * 0.4 - slot.tilt.y) * (1 - Math.exp(-dt * 4));
  const yaw = (model.yaw ?? 0.5) - slot.turn - slot.tilt.x;
  const pitch = (model.pitch ?? 0.42) + slot.tilt.y;
  const [x, y, z] = model.center;
  camera.position.set(
    x + Math.sin(yaw) * Math.cos(pitch) * distance,
    y + Math.sin(pitch) * distance,
    z + Math.cos(yaw) * Math.cos(pitch) * distance,
  );
  camera.lookAt(x, y, z);
}

const caster = new THREE.Raycaster();
/** Which part of the model is under this point of the canvas, or -1. */
function find(slot: Slot, point: THREE.Vector2) {
  const { picks } = slot.model;
  if (!picks) return 0;
  caster.setFromCamera(point, slot.camera);
  const [hit] = caster.intersectObjects(picks, true);
  for (let object: THREE.Object3D | null = hit?.object ?? null; object; object = object.parent) {
    const index = picks.indexOf(object);
    if (index >= 0) return index;
  }
  return -1;
}

function hover(slot: Slot, index: number) {
  slot.canvas.style.cursor = index >= 0 && slot.events.onPick ? "pointer" : "";
  if (index === slot.hover) return;
  slot.hover = index;
  slot.events.onHover?.(index);
}

let last = 0;
function tick(now: number) {
  running = 0;
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  const gl = getRenderer();
  const still = isStill();
  const target = document.documentElement.classList.contains("dark") ? 1 : 0;
  if (night !== target) {
    night = night < 0 || still ? target : THREE.MathUtils.damp(night, target, 6, dt);
    if (Math.abs(night - target) < 0.01) night = target;
    paintNight(night);
  }
  let again = night !== target;
  const covered = [...slots].some((slot) => slot.front);
  for (const slot of slots) {
    if (!slot.visible || !slot.canvas.width || (covered && !slot.front)) continue;
    if (still && !slot.dirty && !slot.held && !again) continue;
    slot.dirty = false;
    again ||= !still || slot.held;
    const { canvas, scene, frame, model } = slot;
    slot.started ||= now;
    frame.time += still ? 0 : dt;
    frame.seen = still ? STILL : (now - slot.started) / 1000;
    frame.focus = slot.asked >= 0 ? slot.asked : model.picks ? slot.hover : -1;
    model.update?.(frame);
    aim(slot, dt);
    const { width: w, height: h } = canvas;
    if (w > width || h > height) gl.setSize((width = Math.max(w, width)), (height = Math.max(h, height)), false);
    gl.setViewport(0, 0, w, h);
    gl.setScissor(0, 0, w, h);
    gl.render(scene, slot.camera);
    if (slot.probe) {
      const index = find(slot, slot.probe);
      slot.probe = undefined;
      if (index !== slot.hover) slot.dirty = again = true;
      hover(slot, index);
    }
    slot.pen.clearRect(0, 0, w, h);
    slot.pen.drawImage(gl.domElement, 0, height - h, w, h, 0, 0, w, h);
  }
  if (again) wake();
}

function wake() {
  if (running || document.hidden) return;
  running = requestAnimationFrame(tick);
}

export async function mountModel(canvas: HTMLCanvasElement, name: ModelName, context: ModelContext, events: ModelEvents = {}): Promise<ModelHandle> {
  const gl = getRenderer();
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("No 2D canvas");
  await document.fonts.load('600 40px "Alexandria Variable"', "Aأ1");
  const model = await builders[name](context);

  const scene = new THREE.Scene();
  scene.add(model.root);
  scene.add(new THREE.HemisphereLight("#ffffff", "#c9b48c", 1.9));
  const [halfWidth, halfHeight] = model.layout ? model.layout(1).fit : model.fit;
  const reach = Math.max(halfWidth, halfHeight) * 1.5;
  const sun = new THREE.DirectionalLight("#fff4e0", 2.3);
  sun.position.set(-0.6, 1.25, 0.8).multiplyScalar(reach * 2).add(new THREE.Vector3(...model.center));
  sun.target.position.set(...model.center);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(1024);
  sun.shadow.radius = 4;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: reach * 6 });
  scene.add(sun, sun.target);

  const slot: Slot = {
    canvas,
    pen,
    scene,
    camera: new THREE.PerspectiveCamera(26, 1, 0.1, 200),
    model,
    frame: { time: 0, seen: 0, focus: -1, kept: new Set() },
    started: 0,
    visible: false,
    dirty: true,
    turn: 0,
    spin: 0,
    held: false,
    front: Boolean(canvas.closest('[role="dialog"]')),
    asked: -1,
    hover: -1,
    events,
    tilt: new THREE.Vector2(),
  };
  slots.add(slot);
  await gl.compileAsync(scene, slot.camera);

  const locate = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
  };
  let travel = 0;
  const onDown = (event: PointerEvent) => {
    slot.held = true;
    travel = 0;
    canvas.setPointerCapture(event.pointerId);
    wake();
  };
  const onMove = (event: PointerEvent) => {
    if (!slot.held) {
      if (events.onPick && event.pointerType === "mouse") {
        slot.probe = locate(event);
        slot.dirty = true;
        wake();
      }
      return;
    }
    travel += Math.abs(event.movementX) + Math.abs(event.movementY);
    if (travel < 6) return;
    slot.turn += event.movementX * 0.008;
    slot.spin = event.movementX * 0.25;
  };
  const onUp = (event: PointerEvent) => {
    slot.held = false;
    if (travel >= 6 || event.button !== 0) return;
    const index = find(slot, locate(event));
    if (index >= 0) events.onPick?.(index);
  };
  const onCancel = () => {
    slot.held = false;
  };
  const onLeave = () => {
    slot.probe = undefined;
    hover(slot, -1);
    slot.dirty = true;
    wake();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);
  canvas.addEventListener("pointerleave", onLeave);

  const size = new ResizeObserver(() => measure(slot));
  size.observe(canvas);
  const view = new IntersectionObserver(
    ([entry]) => {
      slot.visible = entry.isIntersecting;
      slot.dirty = true;
      wake();
    },
    { threshold: 0.05 },
  );
  view.observe(canvas);

  const touch = () => {
    slot.dirty = true;
    wake();
  };
  return {
    setFocus: (index) => {
      slot.asked = index;
      touch();
    },
    setKept: (kept) => {
      slot.frame.kept = kept;
      touch();
    },
    dispose: () => {
      slots.delete(slot);
      for (const other of slots) other.dirty = true;
      wake();
      size.disconnect();
      view.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      canvas.removeEventListener("pointerleave", onLeave);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) object.geometry.dispose();
        if (object instanceof THREE.Mesh || object instanceof THREE.Sprite) {
          for (const material of [object.material].flat()) if ("map" in material) material.map?.dispose();
        }
      });
      sun.dispose();
    },
  };
}
