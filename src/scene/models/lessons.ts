import { hue } from "@/lib/hue";
import * as THREE from "three";
import { at, ball, box, group, paint, peg, rod, shade, smooth, type Paint } from "./kit";
import { glow, link, mesh, torus, type Motif, type P3 } from "./motifs";

const beat = (t: number, every: number) => [Math.floor(t / every), (t % every) / every] as const;

/** One figure for each certificate that needs its own. Same box as the course figures: 3 wide, 2.4 tall, on y = 0. */
export const lessons = {
  agent: () => {
    const light = glow(hue.signal);
    const heart = mesh(new THREE.IcosahedronGeometry(0.4, 1), light);
    const sheet = group(box(0.42, 0.54, 0.06, paint.white, 0.03), ...[0.12, 0, -0.12].map((y) => at(box(0.28, 0.04, 0.02, paint.sea, 0.01), 0, y, 0.04)));
    const lens = group(at(torus(0.18, 0.05, paint.amber), 0, 0.08, 0), link([0.12, -0.05, 0], [0.28, -0.25, 0], 0.045, paint.ink));
    const store = group(...[-0.17, 0, 0.17].map((y) => at(rod(0.23, 0.23, 0.13, paint.sea), 0, y, 0)));
    const cog = group(at(torus(0.17, 0.07, paint.green), 0, 0, 0), ...Array.from({ length: 6 }, (_, i) => at(box(0.12, 0.12, 0.12, paint.green, 0.02), Math.cos((i * Math.PI) / 3) * 0.27, Math.sin((i * Math.PI) / 3) * 0.27, 0)));
    const places: P3[] = [[-1.15, 1.85, 0], [1.15, 1.85, 0], [-1.15, 0.55, 0], [1.15, 0.55, 0]];
    const tools = [sheet, lens, store, cog].map((tool, i) => at(tool, ...places[i]));
    const signals = places.map(() => ball(0.075, paint.amber));
    return {
      object: group(at(heart, 0, 1.2, 0), ...places.map(([x, y]) => link([x * 0.3, 1.2 + (y - 1.2) * 0.3, 0], [x * 0.72, 1.2 + (y - 1.2) * 0.72, 0], 0.025, paint.ink)), ...tools, ...signals),
      update: (t) => {
        const [turn, k] = beat(t, 1.4);
        heart.rotation.set(t * 0.4, t * 0.6, 0);
        light.emissiveIntensity = 0.25 + Math.sin(t * 3) * 0.12;
        signals.forEach((signal, i) => {
          const on = turn % 4 === i;
          const out = on ? 0.28 + Math.sin(k * Math.PI) * 0.5 : 0;
          signal.position.set(places[i][0] * out, 1.2 + (places[i][1] - 1.2) * out, 0.05);
          signal.scale.setScalar(on ? 1 : 0.001);
          tools[i].scale.setScalar(1 + (on ? Math.sin(k * Math.PI) * 0.18 : 0));
        });
      },
    };
  },
  loop: () => {
    const colours = [paint.sea, paint.amber, paint.signal, paint.green];
    // The two at the back stand taller, so all four show.
    const tall = [0.95, 0.75, 0.3, 0.45];
    const spot = (i: number) => new THREE.Vector3(Math.cos(Math.PI * 0.75 - (i * Math.PI) / 2) * 1.05, 0, -Math.sin(Math.PI * 0.75 - (i * Math.PI) / 2) * 0.8);
    const tiles = colours.map((colour, i) => at(box(0.85, tall[i], 0.7, colour, 0.06), spot(i).x, tall[i] / 2, spot(i).z));
    const top = (i: number) => tall[i % 4] + 0.17;
    const runner = ball(0.17, paint.ink);
    return {
      object: group(...tiles, runner),
      update: (t) => {
        const [turn, k] = beat(t, 1.1);
        const move = smooth((k - 0.25) / 0.6);
        const [a, b] = [spot(turn % 4), spot((turn + 1) % 4)];
        runner.position.lerpVectors(a, b, move);
        runner.position.y = top(turn) + (top(turn + 1) - top(turn)) * move + Math.sin(move * Math.PI) * 0.75;
      },
    };
  },
  fluency: () => {
    const person = peg(paint.amber, 1.3);
    const eyes = glow(hue.nightSignal);
    const robot = group(at(box(0.6, 0.62, 0.45, paint.sea, 0.1), 0, 0.36, 0), at(box(0.62, 0.46, 0.48, paint.foam, 0.1), 0, 0.96, 0), ...[-0.14, 0.14].map((x) => at(mesh(new THREE.SphereGeometry(0.065, 16, 10), eyes), x, 0.98, 0.24)), at(ball(0.06, paint.signal), 0, 1.28, 0));
    const blocks = [paint.signal, paint.amber, paint.sea, paint.green].map((m) => box(0.26, 0.26, 0.26, m, 0.05));
    return {
      object: group(at(person, -1.15, 0, 0), at(robot, 1.15, 0, 0, -0.35), ...blocks),
      update: (t) => {
        blocks.forEach((block, i) => {
          // Out along the top, back along the bottom.
          const a = t * 0.8 + (i * Math.PI) / 2;
          block.position.set(-Math.cos(a) * 0.62, 1.05 + Math.sin(a) * 0.62, 0.15);
          block.rotation.set(0, a, 0);
        });
        robot.rotation.y = -0.35 + Math.sin(t) * 0.12;
      },
    };
  },
  tomato: () => {
    const skin = mesh(new THREE.SphereGeometry(0.95, 40, 24), paint.signal);
    skin.scale.y = 0.82;
    const leaves = Array.from({ length: 5 }, (_, i) => {
      const leaf = mesh(new THREE.ConeGeometry(0.15, 0.55, 4), paint.green);
      const a = (i / 5) * Math.PI * 2;
      leaf.position.set(Math.cos(a) * 0.24, 0.78, Math.sin(a) * 0.24);
      leaf.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25);
      return leaf;
    });
    const ticks = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return at(box(0.03, i % 6 ? 0.08 : 0.17, 0.03, paint.white, 0.005), Math.sin(a) * 0.955, 0.02, Math.cos(a) * 0.955, a);
    });
    const crown = group(...leaves, at(rod(0.05, 0.07, 0.25, paint.green), 0, 0.88, 0));
    const dial = at(group(skin, crown, ...ticks), 0, 1, 0);
    return {
      object: group(at(rod(0.72, 0.8, 0.18, paint.ink), 0, 0.09, 0), dial, at(mesh(new THREE.ConeGeometry(0.1, 0.24, 3), paint.ink), 0, 0.42, 0.98)),
      update: (t) => {
        // It ticks round, then rings.
        const [, k] = beat(t, 6);
        dial.rotation.y = -Math.floor(Math.min(k, 0.8) * 60) * 0.055;
        dial.position.x = k > 0.84 ? Math.sin(t * 60) * 0.025 : 0;
      },
    };
  },
  nested: () => {
    const frame = [at(box(2.5, 0.1, 0.35, paint.ink, 0.03), 0, 2.15, 0), at(box(2.5, 0.1, 0.35, paint.ink, 0.03), 0, 0.2, 0), ...[-1.2, 1.2].map((x) => at(box(0.1, 2.05, 0.35, paint.ink, 0.03), x, 1.17, 0))];
    const parts: [number, number, number, number, Paint][] = [[2.15, 0.36, 0, 1.84, paint.signal], [0.62, 1.2, -0.77, 0.94, paint.sea], [1.4, 0.55, 0.38, 1.27, paint.amber], [0.64, 0.5, 0, 0.6, paint.green], [0.64, 0.5, 0.76, 0.6, paint.foam]];
    const blocks = parts.map(([w, h, x, y, m]) => at(box(w, h, 0.3, m, 0.05), x, y, 0));
    return {
      object: group(...frame, ...blocks),
      update: (t) => blocks.forEach((block, i) => {
        const [, k] = beat(t, 6.5);
        const seat = smooth((k - i * 0.09) / 0.12) - smooth((k - 0.86) / 0.1);
        block.position.z = (1 - seat) * 1.1;
        block.rotation.y = (1 - seat) * 0.5;
      }),
    };
  },
  calculator: () => {
    const keys = Array.from({ length: 16 }, (_, i) => at(box(0.3, 0.24, 0.16, i % 4 === 3 ? paint.amber : i === 14 ? paint.signal : paint.foam, 0.05), ((i % 4) - 1.5) * 0.37, 1.32 - Math.floor(i / 4) * 0.32, 0.2));
    const digits = Array.from({ length: 5 }, (_, i) => at(box(0.12, 0.2, 0.04, paint.ink, 0.02), 0.56 - i * 0.2, 1.83, 0.17));
    const order = [0, 5, 3, 9, 6, 14];
    const body = group(at(box(1.7, 2.2, 0.28, paint.sea, 0.12), 0, 1.15, 0), at(box(1.42, 0.42, 0.05, paint.white, 0.04), 0, 1.83, 0.14), ...keys, ...digits);
    body.rotation.x = -0.14;
    return {
      object: group(body),
      update: (t) => {
        const [turn, k] = beat(t, 0.8);
        const now = order[turn % order.length];
        keys.forEach((key, i) => (key.position.z = 0.2 - (i === now ? Math.sin(Math.min(1, k * 2) * Math.PI) * 0.1 : 0)));
        digits.forEach((digit, i) => (digit.visible = i < turn % order.length));
      },
    };
  },
  responsive: () => {
    const page = box(1, 1.95, 0.1, paint.ink, 0.04);
    const face = box(1, 1.8, 0.04, paint.white, 0.02);
    const bar = box(1, 0.2, 0.05, paint.signal, 0.02);
    const cards = [paint.sea, paint.amber, paint.green].map((m) => box(1, 1, 0.08, m, 0.03));
    return {
      object: group(at(page, 0, 1.15, 0), at(face, 0, 1.15, 0.05), at(bar, 0, 1.9, 0.09), ...cards, at(box(1.3, 0.1, 0.6, paint.foam, 0.04), 0, 0.05, 0)),
      update: (t) => {
        const wide = smooth(Math.sin(t * 0.9) * 1.1 + 0.5);
        const w = 1.05 + wide * 1.6;
        page.scale.x = w + 0.12;
        face.scale.x = w;
        bar.scale.x = w - 0.12;
        cards.forEach((card, i) => {
          const size = [(w - 0.24) / 3 - 0.05, w - 0.12];
          card.scale.set(size[1] + (size[0] - size[1]) * wide, 0.38 + wide * 0.85, 1);
          card.position.set((i - 1) * ((w - 0.12) / 3) * wide, (1.5 - i * 0.45) * (1 - wide) + 1.08 * wide, 0.1);
        });
      },
    };
  },
  layers: () => {
    const outline = group(...[-1, 1].flatMap((s) => [at(box(1.9, 0.07, 0.07, paint.ink, 0.02), 0, 0, s * 0.62), at(box(0.07, 0.07, 1.3, paint.ink, 0.02), s * 0.92, 0, 0)]), at(box(1.85, 0.07, 0.07, paint.ink, 0.02), 0, 0, -0.25), at(box(0.07, 0.07, 0.88, paint.ink, 0.02), -0.2, 0, 0.18));
    const colour = group(at(box(1.8, 0.07, 0.34, paint.signal, 0.02), 0, 0, -0.44), at(box(0.66, 0.07, 0.8, paint.sea, 0.02), -0.56, 0, 0.18), at(box(1.05, 0.07, 0.8, paint.amber, 0.02), 0.38, 0, 0.18));
    const button = at(rod(0.24, 0.24, 0.13, paint.white), 0.38, 0.05, 0.18);
    const act = group(at(box(1.9, 0.05, 1.3, new THREE.MeshStandardMaterial({ color: hue.foam, transparent: true, opacity: 0.35, roughness: 0.4 }), 0.02), 0, 0, 0), button);
    return {
      object: group(outline, colour, act),
      update: (t) => {
        const open = 0.5 - 0.5 * Math.cos(t * 0.9);
        [outline, colour, act].forEach((sheet, i) => {
          sheet.position.set(0, 0.35 + i * (0.1 + open * 0.68), 0);
          sheet.rotation.set(0.28, 0.45, 0);
        });
        button.position.y = 0.05 - Math.max(0, Math.sin(t * 4)) * 0.05 * (1 - open);
      },
    };
  },
  tracker: () => {
    const STEPS = 28;
    const rings = [[0.46, paint.signal, 0.85], [0.33, paint.amber, 0.7], [0.2, paint.green, 0.95]].map(([r, m, goal]) => ({
      goal: goal as number,
      dots: Array.from({ length: STEPS }, (_, i) => {
        const a = Math.PI / 2 - (i / STEPS) * Math.PI * 2;
        return at(ball(0.05, m as Paint), Math.cos(a) * (r as number), Math.sin(a) * (r as number), 0);
      }),
    }));
    const beatLine = [0, 1, 2, 3, 4].map((i) => at(box(0.12, 0.3, 0.05, paint.sea, 0.02), (i - 2) * 0.18, 0.55, 0.1));
    const phone = group(at(box(1.35, 2.3, 0.16, paint.ink, 0.14), 0, 1.17, 0), at(box(1.18, 2.08, 0.04, paint.white, 0.08), 0, 1.17, 0.07), at(group(...rings.flatMap((ring) => ring.dots)), 0, 1.45, 0.1), ...beatLine);
    phone.rotation.y = -0.2;
    return {
      object: group(phone),
      update: (t) => {
        const [, k] = beat(t, 5);
        const fill = smooth(k / 0.6) - smooth((k - 0.93) / 0.07);
        rings.forEach((ring) => ring.dots.forEach((dot, i) => dot.scale.setScalar(i / STEPS < fill * ring.goal ? 1 : 0.35)));
        beatLine.forEach((bar, i) => (bar.scale.y = 0.4 + Math.abs(Math.sin(t * 2.5 + i)) * 0.9));
      },
    };
  },
  columns: () => {
    const heights = [0.5, 0.95, 0.7, 1.35, 1.8];
    const cells = Array.from({ length: 15 }, (_, i) => at(box(0.48, 0.05, 0.36, i % 5 === 0 ? paint.foam : paint.white, 0.01), ((i % 5) - 2) * 0.54, 0.05, 0.85 - Math.floor(i / 5) * 0.42));
    const bars = heights.map((_, i) => at(box(0.42, 1, 0.42, [paint.sea, paint.sea, paint.sea, paint.sea, paint.signal][i], 0.03), (i - 2) * 0.54, 0, -0.55));
    return {
      object: group(...cells, ...bars),
      update: (t) => {
        const [, k] = beat(t, 6);
        bars.forEach((bar, i) => {
          const h = Math.max(0.04, heights[i] * (smooth((k - i * 0.06) / 0.25) - smooth((k - 0.92) / 0.08)));
          bar.scale.y = h;
          bar.position.y = 0.05 + h / 2;
          cells[10 + i].position.y = cells[i].position.y = 0.05 + Math.max(0, Math.sin(((k - i * 0.06) / 0.2) * Math.PI)) * (k - i * 0.06 < 0.2 && k > i * 0.06 ? 0.16 : 0);
        });
      },
    };
  },
  payoff: () => {
    const rest = paint.foam;
    const chosen = glow(hue.amber);
    const squares = [0, 1, 2, 3].map((i) => at(box(0.98, 0.2, 0.78, i === 3 ? chosen : rest, 0.04), (i % 2 ? 0.52 : -0.52), 0.1, i < 2 ? -0.42 : 0.42));
    const players = [peg(paint.sea, 0.95), peg(paint.signal, 0.95)];
    // Each move is one player finding a better square, until neither wants to move.
    const path: [number, number][] = [[-1, -1], [1, -1], [1, 1], [1, 1], [1, 1]];
    return {
      object: group(...squares, ...players),
      update: (t) => {
        const [turn, k] = beat(t, 1.5);
        const [a, b] = [path[turn % 5], path[(turn + 1) % 5]];
        const move = smooth(k / 0.55);
        const [x, z] = [a[0] + (b[0] - a[0]) * move, a[1] + (b[1] - a[1]) * move];
        const lift = a === b || (a[0] === b[0] && a[1] === b[1]) ? 0 : Math.sin(move * Math.PI) * 0.35;
        players.forEach((player, i) => player.position.set(x * 0.52 + (i ? 0.22 : -0.22), 0.2 + lift, z * 0.42));
        chosen.emissiveIntensity = turn % 5 === 2 || turn % 5 === 3 ? 0.55 + Math.sin(t * 5) * 0.2 : 0.05;
      },
    };
  },
  levels: () => {
    const steps = Array.from({ length: 6 }, (_, i) => at(box(0.46, 0.25 + i * 0.27, 0.8, i === 4 ? paint.signal : i < 4 ? paint.sea : paint.foam, 0.04), (i - 2.5) * 0.49, (0.25 + i * 0.27) / 2, 0));
    const climber = peg(paint.amber, 0.62);
    return {
      object: group(...steps, climber),
      update: (t) => {
        const [, k] = beat(t, 7);
        const walk = Math.min(4, k * 7.4);
        const step = Math.floor(walk);
        const move = walk < 4 ? smooth((walk - step - 0.25) / 0.6) : 0;
        climber.position.set((step + move - 2.5) * 0.49, 0.25 + (step + move) * 0.27 + Math.sin(move * Math.PI) * 0.3, 0);
        // At the top of its climb it celebrates with a turn.
        climber.rotation.y = walk < 4 ? 0 : (k - 0.54) * 12;
      },
    };
  },
  piano: () => {
    const whites = Array.from({ length: 7 }, (_, i) => at(box(0.38, 0.2, 1.5, paint.white, 0.03), (i - 3) * 0.4, 0.5, 0));
    const blacks = [0, 1, 3, 4, 5].map((i) => at(box(0.22, 0.2, 0.9, i === 0 ? paint.signal : paint.ink, 0.03), (i - 2.5) * 0.4, 0.68, -0.28));
    const notes = [0, 1, 2].map(() => {
      const note = group(ball(0.11, paint.signal), at(rod(0.022, 0.022, 0.46, paint.ink), 0.095, 0.23, 0), at(box(0.2, 0.07, 0.04, paint.ink, 0.01), 0.18, 0.43, 0));
      return note;
    });
    return {
      object: group(at(box(3, 0.36, 1.7, paint.sea, 0.08), 0, 0.2, 0), at(box(3, 0.62, 0.24, paint.sea, 0.06), 0, 0.55, -0.85), ...whites, ...blacks, ...notes),
      update: (t) => {
        const [, k] = beat(t, 1.5);
        blacks[0].position.y = 0.68 - Math.max(0, Math.sin(k * Math.PI * 1.6)) * 0.1 * (k < 0.63 ? 1 : 0);
        notes.forEach((note, i) => {
          const life = (t / 4.5 + i / 3) % 1;
          note.position.set(-1 + Math.sin(life * 6 + i) * 0.22 + life * 0.7, 0.95 + life * 1.3, 0);
          note.scale.setScalar(Math.max(0.001, Math.min(1, life * 6, (1 - life) * 5)));
        });
      },
    };
  },
  coffee: () => {
    const cup = shade(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.42, 0], [0.62, 0.3], [0.72, 0.85], [0.64, 0.85], [0.54, 0.35], [0, 0.2]].map(([x, y]) => new THREE.Vector2(x, y)), 40), paint.white));
    const handle = mesh(new THREE.TorusGeometry(0.25, 0.07, 14, 28), paint.white);
    handle.position.set(0.78, 0.5, 0);
    const steam = Array.from({ length: 15 }, () => ball(0.1, paint.foam));
    return {
      object: group(at(rod(1.15, 0.85, 0.12, paint.signal), 0, 0.06, 0), at(group(cup, handle, at(rod(0.63, 0.63, 0.03, paint.wood), 0, 0.72, 0)), 0, 0.12, 0), ...steam),
      update: (t) => steam.forEach((puff, i) => {
        const lane = i % 3;
        const life = (t * 0.28 + Math.floor(i / 3) / 5 + lane * 0.11) % 1;
        puff.position.set((lane - 1) * 0.3 + Math.sin(life * 7 + lane * 2) * 0.13, 0.95 + life * 1.35, 0);
        puff.scale.setScalar(Math.max(0.001, Math.sin(life * Math.PI)));
      }),
    };
  },
} satisfies Record<string, () => Motif>;
