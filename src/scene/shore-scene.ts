import { hue } from "@/lib/hue";
import * as THREE from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  bakedFragment,
  bakedVertex,
  pointsFragment,
  pointsVertex,
  waterFragment,
  waterVertex,
} from "./shaders";
import { edgeAt, SKEW } from "./shore-math";
import { createTracker, type Line } from "./tracker";

export type ShoreStats = { first: number; stable: number; kept: number; total: number };

export type ShoreScene = {
  setProgress: (value: number) => void;
  setNight: (night: boolean) => void;
  /** Stops the sea and the kite. The scene still answers to scrolling. */
  setStill: (still: boolean) => void;
  setVisible: (visible: boolean) => void;
  dispose: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  /** The model file, fetched by the caller so it downloads alongside this module. */
  model: ArrayBuffer;
  /** True when CSS flips the canvas, as it does for Arabic so the text still sits over the sea. */
  mirrored: boolean;
  night: boolean;
  onReady: () => void;
  onStats: (stats: ShoreStats) => void;
};

const ROWS = 64;
const HALF_SPAN = 11.5;
const CENTER_Z = -1;
/** Radius of the splash a pointer makes. */
const STIR = 2.1;
const DETECTIONS_PER_SECOND = 15;
const DAY = { fog: hue.fog, signal: hue.signal, raw: hue.ink };
const NIGHT = { fog: hue.nightFog, signal: hue.nightSignal, raw: hue.nightRaw };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Lets the browser answer input and paint between heavy steps. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));
const degrees = (line: Line) => (Math.atan(line.slope) * 180) / Math.PI;

export async function createShoreScene({ canvas, model, mirrored, night, onReady, onStats }: Options): Promise<ShoreScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 260);

  const shared = {
    uTime: { value: 0 },
    uNight: { value: night ? 1 : 0 },
    uFog: { value: new THREE.Color(night ? NIGHT.fog : DAY.fog) },
  };

  let gltf;
  try {
    gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(model, "");
  } catch (error) {
    renderer.dispose();
    throw error;
  }

  // --- Blender models with baked light
  let afloat: THREE.Object3D | undefined;
  const maps: THREE.Texture[] = [];
  gltf.scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const old = object.material as THREE.MeshStandardMaterial;
    const map = old.map;
    if (map) {
      map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      maps.push(map);
    }
    const isSand = object.name.startsWith("Sand");
    object.material = new THREE.ShaderMaterial({
      uniforms: { ...shared, uMap: { value: map }, uGrain: { value: isSand ? 1 : 0 } },
      vertexShader: bakedVertex,
      fragmentShader: bakedFragment,
      side: isSand ? THREE.FrontSide : THREE.DoubleSide,
    });
    old.dispose();
    if (object.name.startsWith("Afloat")) afloat = object;
  });
  scene.add(gltf.scene);
  const boat = new THREE.Group();
  if (afloat) boat.add(afloat);
  scene.add(boat);

  // --- Water: rows packed tightly near the edge, sparse toward the horizon
  const water = new THREE.PlaneGeometry(1, 1, 150, 150);
  const spots = water.attributes.position;
  for (let i = 0; i < spots.count; i++) {
    const a = 0.5 - spots.getX(i);
    const b = spots.getY(i) + 0.5;
    const z = 60 - b * 170;
    spots.setXYZ(i, 4 + SKEW * z - (a * 34 + a ** 4 * 130), 0, z);
  }
  const mooring = { value: new THREE.Vector3() };
  const waterMaterial = new THREE.ShaderMaterial({
    uniforms: { ...shared, uBoat: mooring },
    vertexShader: waterVertex,
    fragmentShader: waterFragment,
    transparent: true,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const waterMesh = new THREE.Mesh(water, waterMaterial);
  waterMesh.frustumCulled = false;
  scene.add(waterMesh);

  // --- A kite, because there is always one over this beach
  const kite = new THREE.Group();
  const kiteMaterials: THREE.MeshBasicMaterial[] = [];
  const sail = (color: string, corners: number[]) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(corners, 3));
    const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    kiteMaterials.push(material);
    kite.add(new THREE.Mesh(geometry, material));
  };
  sail(hue.signal, [0, 1.3, 0, -0.95, 0.25, 0, 0, 0.25, 0.16]);
  sail(hue.amber, [0, 1.3, 0, 0, 0.25, 0.16, 0.95, 0.25, 0]);
  sail(hue.amber, [-0.95, 0.25, 0, 0, -1.6, 0, 0, 0.25, 0.16]);
  sail(hue.signal, [0, 0.25, 0.16, 0, -1.6, 0, 0.95, 0.25, 0]);
  kite.scale.setScalar(1.5);
  scene.add(kite);
  const CORD = 24;
  const cordPoints = new Float32Array(CORD * 3);
  const tailPoints = new Float32Array(CORD * 3);
  const cordMaterial = new THREE.LineBasicMaterial({ color: hue.ink, transparent: true, opacity: 0.45 });
  const threads: THREE.Line[] = [];
  const thread = (array: Float32Array) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(array, 3));
    const line = new THREE.Line(geometry, cordMaterial);
    line.frustumCulled = false;
    scene.add(line);
    threads.push(line);
    return geometry;
  };
  const cord = thread(cordPoints);
  const tail = thread(tailPoints);

  // --- Detections and the two fitted lines
  const xs = new Float32Array(ROWS);
  const zs = Float32Array.from({ length: ROWS }, (_, i) => CENTER_Z - HALF_SPAN + (i / (ROWS - 1)) * HALF_SPAN * 2);
  const shown = new Float32Array(ROWS * 3);
  const keptShown = new Float32Array(ROWS).fill(1);
  const tracker = createTracker(ROWS);
  let result = tracker.update(xs, zs);

  const signal = new THREE.Color(night ? NIGHT.signal : DAY.signal);
  const raw = new THREE.Color(night ? NIGHT.raw : DAY.raw);
  const pointGeometry = new THREE.BufferGeometry();
  pointGeometry.setAttribute("position", new THREE.BufferAttribute(shown, 3));
  pointGeometry.setAttribute("kept", new THREE.BufferAttribute(keptShown, 1));
  const pointUniforms = {
    uSize: { value: 12 },
    uColor: { value: signal },
    uOpacity: { value: 0 },
    uSort: { value: 0 },
  };
  const points = new THREE.Points(
    pointGeometry,
    new THREE.ShaderMaterial({
      uniforms: pointUniforms,
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
      transparent: true,
      depthTest: false,
    }),
  );
  points.frustumCulled = false;
  points.renderOrder = 5;
  scene.add(points);

  const bar = (color: THREE.Color, width: number, order: number) => {
    const material = new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, opacity: 0 });
    material.color = color;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, 1).rotateX(-Math.PI / 2), material);
    mesh.renderOrder = order;
    scene.add(mesh);
    return mesh;
  };
  const firstBar = bar(raw, 0.09, 3);
  const stableBar = bar(signal, 0.2, 6);
  const layBar = (mesh: THREE.Mesh, line: Line, length: number) => {
    mesh.position.set(line.slope * CENTER_Z + line.offset, 0.3, CENTER_Z);
    mesh.rotation.y = Math.atan(line.slope);
    mesh.scale.z = Math.max(0.001, length * Math.hypot(1, line.slope));
  };

  // --- Pointer: stirring the water throws detections off
  const pointer = new THREE.Vector2(9, 9);
  const stir = new THREE.Vector3(0, 0, 999);
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ray = new THREE.Raycaster();
  const onPointer = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 2 - 1;
    pointer.set(mirrored ? -x : x, 1 - ((event.clientY - box.top) / box.height) * 2);
  };
  const onLeave = () => pointer.set(9, 9);
  // A finger has no hover, so a tap keeps stirring for a moment after it lifts.
  let lift = 0;
  const onLift = (event: PointerEvent) => {
    if (event.pointerType !== "touch") return;
    window.clearTimeout(lift);
    lift = window.setTimeout(onLeave, 1500);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });
  window.addEventListener("pointerup", onLift);
  window.addEventListener("pointercancel", onLift);
  document.documentElement.addEventListener("pointerleave", onLeave);

  function detect(t: number) {
    // One patch of foam drifts along the shore and fools the detector.
    const patch = CENTER_Z + Math.sin(t * 0.37) * HALF_SPAN;
    const reach = 3.6 + Math.sin(t * 0.9) * 1.4;
    for (let i = 0; i < ROWS; i++) {
      const z = zs[i];
      let x = edgeAt(z, t) + (Math.random() - 0.5) * 0.45;
      const near = Math.exp(-(((z - patch) / 1.9) ** 2));
      if (Math.random() < near * 0.85) x -= reach + Math.random() * 1.8;
      else if (Math.random() < 0.05) x += 2.4 + Math.random() * 3;
      if (Math.hypot(x - stir.x, z - stir.z) < STIR) x += (Math.random() < 0.5 ? -1 : 1) * (2.2 + Math.random() * 3.5);
      xs[i] = x;
    }
    result = tracker.update(xs, zs);
  }

  // --- Camera path: standing on the sand, then a drone looking straight down
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const up = new THREE.Vector3();
  let portrait = false;
  let narrow = false;
  function aim(p: number, t: number) {
    const lift = ramp(0, 0.3, p);
    const turn = ramp(0.04, 0.3, p);
    const shift = portrait ? 0.8 : -5.2;
    const slide = portrait ? 5.5 : 0;
    const height = portrait ? 36 : 28;
    eye.set(
      THREE.MathUtils.lerp(4.6 + SKEW * 36, shift, lift) + Math.sin(t * 0.21) * 0.12 * (1 - lift),
      THREE.MathUtils.lerp(1.75, height, lift ** 1.5),
      THREE.MathUtils.lerp(39, CENTER_Z + slide + 0.01, lift),
    );
    look.set(
      THREE.MathUtils.lerp(narrow ? 4.2 : 1.2, shift, turn),
      THREE.MathUtils.lerp(narrow ? 5.4 : 4.6, 0, turn),
      THREE.MathUtils.lerp(0, CENTER_Z + slide, turn),
    );
    up.set(0, 1 - turn, -turn).normalize();
    camera.position.copy(eye);
    camera.up.copy(up);
    camera.lookAt(look);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    portrait = w < 768;
    narrow = w < h;
    // On a phone the text fills the sky, so the kite stays home.
    kite.visible = !portrait;
    for (const line of threads) line.visible = !portrait;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, portrait ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    pointUniforms.uSize.value = (portrait ? 10 : 14) * renderer.getPixelRatio();
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  resize();

  let target = 0;
  let progress = 0;
  let nightTarget = night ? 1 : 0;
  let time = 4;
  let last = 0;
  let still = false;
  let stirred = 0;
  let sinceDetection = 1;
  let sinceStats = 1;
  const dayFog = new THREE.Color(DAY.fog), nightFog = new THREE.Color(NIGHT.fog);
  const daySignal = new THREE.Color(DAY.signal), nightSignal = new THREE.Color(NIGHT.signal);
  const dayRaw = new THREE.Color(DAY.raw), nightRaw = new THREE.Color(NIGHT.raw);
  const white = new THREE.Color("#ffffff"), dusk = new THREE.Color("#8fa3ad"), tint = new THREE.Color();

  function frame(now: number) {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    time += still ? 0 : dt;
    progress += (target - progress) * (1 - Math.exp(-dt * 7));
    shared.uTime.value = time;

    const n = (shared.uNight.value += (nightTarget - shared.uNight.value) * (1 - Math.exp(-dt * 5)));
    shared.uFog.value.lerpColors(dayFog, nightFog, n);
    signal.lerpColors(daySignal, nightSignal, n);
    raw.lerpColors(dayRaw, nightRaw, n);
    cordMaterial.color.copy(raw);
    tint.lerpColors(white, dusk, n);
    kiteMaterials.forEach((m, i) => m.color.set(i % 3 === 0 ? hue.signal : hue.amber).multiply(tint));

    aim(progress, time);
    camera.updateMatrixWorld();

    boat.position.set(-8.5 + SKEW * 7, 0.02 + Math.sin(time * 1.1) * 0.09, 7 + Math.sin(time * 0.2) * 0.4);
    boat.rotation.set(Math.sin(time * 0.9) * 0.05, 0.7 + Math.sin(time * 0.15) * 0.12, Math.sin(time * 1.3) * 0.06);
    mooring.value.set(boat.position.x, boat.position.z, boat.rotation.y);

    const kx = (narrow ? 9 : 15) + Math.sin(time * 0.5) * 1.3;
    const ky = (narrow ? 13 : 15) + Math.sin(time * 0.83) * 0.7;
    const kz = -14;
    kite.position.set(kx, ky, kz);
    kite.rotation.set(-0.3, 0.2, Math.sin(time * 0.7) * 0.22 - 0.3);
    const hx = 13 + SKEW * -20;
    for (let i = 0; i < CORD; i++) {
      const s = i / (CORD - 1);
      cordPoints.set([kx + (hx - kx) * s, ky + (3 - ky) * s - Math.sin(s * Math.PI) * 2.2, kz - 20 * s], i * 3);
      tailPoints.set([kx + s * 1.4 + Math.sin(time * 3 - s * 7) * 0.4 * s, ky - 2.3 - s * 3.4, kz], i * 3);
    }
    cord.attributes.position.needsUpdate = true;
    tail.attributes.position.needsUpdate = true;

    // Scroll stages: detections, then sorting, then the line that holds.
    const seen = ramp(0.24, 0.34, progress);
    const sort = ramp(0.52, 0.6, progress);
    const hold = ramp(0.74, 0.84, progress);
    points.visible = firstBar.visible = stableBar.visible = seen > 0.001;
    if (seen > 0.001) {
      if (Math.abs(pointer.x) > 1) stir.set(0, 0, 999);
      else {
        ray.setFromCamera(pointer, camera);
        if (!ray.ray.intersectPlane(ground, stir)) stir.set(0, 0, 999);
      }
      sinceDetection += dt;
      if (sinceDetection > 1 / DETECTIONS_PER_SECOND) {
        sinceDetection = 0;
        detect(time);
      }
      const ease = 1 - Math.exp(-dt * 22);
      for (let i = 0; i < ROWS; i++) {
        shown[i * 3] += (xs[i] - shown[i * 3]) * ease;
        shown[i * 3 + 1] = 0.3;
        shown[i * 3 + 2] = zs[i];
        keptShown[i] += (tracker.kept[i] - keptShown[i]) * ease;
      }
      pointGeometry.attributes.position.needsUpdate = true;
      pointGeometry.attributes.kept.needsUpdate = true;
      pointUniforms.uOpacity.value = seen * (1 - hold * 0.45);
      pointUniforms.uSort.value = sort;
      layBar(firstBar, result.first, HALF_SPAN * 2.3 * seen);
      layBar(stableBar, result.stable, HALF_SPAN * 2.3 * hold);
      firstBar.material.opacity = seen * (1 - hold * 0.5);
      stableBar.material.opacity = hold;
      sinceStats += dt;
      if (sinceStats > 0.2) {
        sinceStats = 0;
        onStats({
          first: degrees(result.first),
          stable: degrees(result.stable),
          kept: result.keptCount,
          total: ROWS,
        });
      }
    }
    renderer.render(scene, camera);
    // At rest: wait until something changes.
    if (still && now - stirred > 1200 && Math.abs(target - progress) < 0.0005) renderer.setAnimationLoop(null);
  }

  // Compile shaders and upload textures in small steps before the first frame, so the page never freezes.
  aim(0, time);
  await renderer.compileAsync(scene, camera);
  for (const map of maps) {
    await breathe();
    renderer.initTexture(map);
  }
  await breathe();

  let visible = true;
  const play = () => {
    last = 0;
    stirred = performance.now();
    renderer.setAnimationLoop(visible && !document.hidden ? frame : null);
  };
  const wake = () => {
    const resting = performance.now() - stirred > 1200;
    if (resting) play();
    else stirred = performance.now();
  };
  document.addEventListener("visibilitychange", play);
  play();
  onReady();

  return {
    setProgress: (value) => {
      target = value;
      if (still) wake();
    },
    setNight: (value) => {
      nightTarget = value ? 1 : 0;
      if (still) wake();
    },
    setStill: (value) => {
      still = value;
      play();
    },
    setVisible: (value) => {
      if (value === visible) return;
      visible = value;
      play();
    },
    dispose: () => {
      renderer.setAnimationLoop(null);
      watcher.disconnect();
      window.clearTimeout(lift);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("pointerup", onLift);
      window.removeEventListener("pointercancel", onLift);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", play);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) {
          object.geometry.dispose();
          for (const m of [object.material].flat() as THREE.Material[]) {
            if (m instanceof THREE.ShaderMaterial) m.uniforms.uMap?.value?.dispose();
            m.dispose();
          }
        }
      });
      renderer.dispose();
    },
  };
}
