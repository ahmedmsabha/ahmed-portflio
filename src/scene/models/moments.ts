import { hue } from "@/lib/hue";
import * as THREE from "three";
import { at, ball, box, group, paint, peg, rod, scatter, shade, smooth, tube, type Paint } from "./kit";
import { lessons } from "./lessons";
import { glow, link, makeMotif, mesh, motifs, torus, type Motif, type P3 } from "./motifs";

const cone = (r: number, h: number, material: Paint, sides = 28) => mesh(new THREE.ConeGeometry(r, h, sides), material);
const hop = (t: number) => Math.abs(Math.sin(t)) * 0.12;

/** One figure for each internship and each community entry. Same box as the course figures: 3 wide, 2.4 tall, on y = 0. */
const moments = {
  // Internships
  robot: () => {
    const eyes = glow(hue.nightSignal);
    const head = group(box(1.05, 0.8, 0.75, paint.foam, 0.16), ...[-0.24, 0.24].map((x) => at(mesh(new THREE.SphereGeometry(0.11, 20, 14), eyes), x, 0.04, 0.37)), at(rod(0.025, 0.025, 0.3, paint.ink), 0, 0.52, 0), at(ball(0.08, paint.signal), 0, 0.7, 0));
    const arm = (s: number, tool: THREE.Object3D) => group(link([0, 0, 0], [s * 0.45, -0.25, 0.2], 0.075, paint.ink), at(tool, s * 0.5, -0.2, 0.25));
    const wrench = group(at(box(0.1, 0.6, 0.08, paint.amber, 0.02), 0, 0.2, 0), at(torus(0.14, 0.05, paint.amber, Math.PI * 1.5), 0, 0.58, 0));
    const lens = group(at(torus(0.17, 0.04, paint.signal), 0, 0.42, 0), link([0, 0, 0], [0, 0.26, 0], 0.035, paint.signal));
    const [left, right] = [at(arm(-1, wrench), -0.62, 0.95, 0), at(arm(1, lens), 0.62, 0.95, 0)];
    return {
      object: group(at(box(1.2, 0.85, 0.75, paint.sea, 0.16), 0, 0.6, 0), at(box(0.55, 0.32, 0.06, paint.ink, 0.03), 0, 0.65, 0.38), at(rod(0.16, 0.16, 0.14, paint.ink), 0, 1.08, 0), at(head, 0, 1.52, 0), left, right, at(box(0.36, 0.2, 0.5, paint.ink, 0.06), -0.3, 0.1, 0.05), at(box(0.36, 0.2, 0.5, paint.ink, 0.06), 0.3, 0.1, 0.05)),
      update: (t) => {
        head.rotation.y = Math.sin(t * 0.9) * 0.35;
        left.rotation.z = Math.sin(t * 2.2) * 0.22;
        right.rotation.z = -Math.sin(t * 1.7) * 0.22;
        eyes.emissiveIntensity = Math.sin(t * 1.3) > 0.96 ? 0 : 0.9;
      },
    };
  },
  rocket: () => {
    const flame = glow(hue.amber);
    const fire = cone(0.22, 0.6, flame);
    fire.rotation.x = Math.PI;
    const fin = (a: number) => {
      const f = at(box(0.07, 0.45, 0.4, paint.signal, 0.02), Math.sin(a) * 0.34, 0.35, Math.cos(a) * 0.34);
      f.rotation.y = a;
      return f;
    };
    const ship = group(at(rod(0.32, 0.32, 1, paint.white), 0, 0.75, 0), at(cone(0.32, 0.5, paint.signal), 0, 1.5, 0), at(ball(0.14, paint.sea), 0, 0.95, 0.24), fin(0), fin(2.1), fin(4.2), at(fire, 0, -0.05, 0));
    const smoke = Array.from({ length: 9 }, () => ball(0.2, paint.foam));
    return {
      object: group(at(box(1.9, 0.2, 1.3, paint.ink, 0.05), 0, 0.1, 0), ...[-0.7, 0.7].map((x) => at(box(0.12, 1.2, 0.12, paint.amber, 0.02), x, 0.75, 0)), ship, ...smoke),
      update: (t) => {
        ship.position.y = 0.38 + (1 - Math.cos(t * 1.1)) * 0.16;
        ship.rotation.y = t * 0.3;
        fire.scale.set(1, 0.8 + Math.sin(t * 19) * 0.18, 1);
        smoke.forEach((puff, i) => {
          const k = (t * 0.45 + i / 9) % 1;
          const a = scatter(i) * 7;
          puff.position.set(Math.cos(a) * k * 1.2, 0.28 + k * 0.12, Math.sin(a) * k * 0.9);
          puff.scale.setScalar(Math.max(0.001, Math.sin(k * Math.PI)));
        });
      },
    };
  },
  staff: () => {
    const cards = [paint.sea, paint.signal, paint.amber, paint.green, paint.ink, paint.sea].map((colour, i) => {
      const card = group(box(0.74, 0.9, 0.07, paint.white, 0.04), at(ball(0.12, colour), 0, 0.24, 0.05), at(rod(0.12, 0.2, 0.2, colour), 0, 0.02, 0.06), at(box(0.5, 0.07, 0.03, paint.ink, 0.01), 0, -0.2, 0.05), at(box(0.34, 0.05, 0.03, paint.foam, 0.01), 0, -0.32, 0.05));
      return at(card, ((i % 3) - 1) * 0.86, 1.78 - Math.floor(i / 3) * 1.02, 0.1);
    });
    return {
      object: group(at(box(2.75, 2.25, 0.1, paint.ink, 0.06), 0, 1.26, 0), ...cards),
      update: (t) => {
        const turn = Math.floor(t / 1.2) % 6;
        cards.forEach((card, i) => {
          const k = i === turn ? smooth((t % 1.2) / 0.9) : 0;
          card.rotation.y = k * Math.PI * 2;
          card.position.z = 0.1 + Math.sin(k * Math.PI) * 0.5;
        });
      },
    };
  },
  fullstack: () => {
    const screen = group(box(1.5, 1.15, 0.1, paint.ink, 0.06), at(box(1.34, 0.98, 0.03, paint.white, 0.02), 0, 0, 0.06), at(box(1.2, 0.16, 0.03, paint.signal, 0.02), 0, 0.34, 0.09), at(box(0.5, 0.5, 0.03, paint.sea, 0.02), -0.33, -0.12, 0.09), ...[0, 1, 2].map((i) => at(box(0.55, 0.08, 0.03, paint.foam, 0.02), 0.34, 0.06 - i * 0.18, 0.09)));
    const lights = [0, 1, 2].map(() => glow(hue.green));
    const rack = group(...[0, 1, 2].map((i) => group(at(box(0.95, 0.46, 0.8, i % 2 ? paint.sea : paint.ink, 0.06), 0, 0, 0), at(mesh(new THREE.SphereGeometry(0.06, 16, 10), lights[i]), 0.3, 0, 0.4))).map((shelf, i) => at(shelf, 0, 0.28 + i * 0.52, 0)));
    const path = new THREE.CatmullRomCurve3([[-0.45, 1.7, 0.1], [0.1, 2.2, 0.2], [0.95, 1.85, 0]].map((p) => new THREE.Vector3(...(p as P3))));
    const back = new THREE.CatmullRomCurve3([[0.8, 0.3, 0.45], [0.2, 0.15, 0.75], [-0.6, 0.35, 0.45]].map((p) => new THREE.Vector3(...(p as P3))));
    const packets = Array.from({ length: 6 }, (_, i) => box(0.15, 0.15, 0.15, i % 2 ? paint.amber : paint.signal, 0.03));
    return {
      object: group(at(screen, -0.7, 1.05, 0), at(rod(0.06, 0.08, 0.5, paint.ink), -0.7, 0.25, -0.02), at(rod(0.36, 0.4, 0.06, paint.ink), -0.7, 0.03, 0), at(rack, 0.95, 0, 0), ...packets),
      update: (t) => {
        packets.forEach((packet, i) => {
          const k = (t * 0.4 + Math.floor(i / 2) / 3) % 1;
          packet.position.copy((i % 2 ? back : path).getPointAt(k));
          packet.scale.setScalar(Math.max(0.001, smooth(Math.min(k, 1 - k) * 6)));
          packet.rotation.y = t * 2;
        });
        lights.forEach((light, i) => (light.emissiveIntensity = Math.sin(t * 5 + i * 2) > 0 ? 1 : 0.1));
      },
    };
  },
  atom: () => {
    const rings = [0, 1, 2].map((i) => {
      const ring = torus(1, 0.045, paint.sea);
      ring.scale.y = 0.4;
      ring.rotation.z = (i * Math.PI) / 3;
      return ring;
    });
    const specks = rings.map(() => ball(0.09, paint.amber));
    const cloud = at(group(ball(0.19, paint.signal), ...rings, ...specks), 0, 1.25, 0);
    return {
      object: group(cloud),
      update: (t) => {
        cloud.rotation.y = Math.sin(t * 0.6) * 0.5;
        specks.forEach((speck, i) => {
          const a = t * 1.9 + i * 2;
          const turn = (i * Math.PI) / 3;
          const [x, y] = [Math.cos(a), Math.sin(a) * 0.4];
          speck.position.set(x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn), 0);
        });
      },
    };
  },

  // In the media
  tv: () => {
    const play = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), paint.white);
    const live = glow(hue.signal);
    const bars = [0, 1, 2, 3].map((i) => box(0.42, 1.25, 0.03, [paint.sea, paint.foam, paint.amber, paint.sea][i], 0.01));
    return {
      object: group(at(box(2.5, 1.6, 0.45, paint.ink, 0.14), 0, 1.15, 0), at(box(1.95, 1.3, 0.05, paint.white, 0.06), -0.16, 1.15, 0.22), ...bars.map((bar, i) => at(bar, -0.84 + i * 0.455, 1.15, 0.25)), at(play, -0.16, 1.15, 0.33), ...[1.5, 1.12].map((y) => at(rod(0.09, 0.09, 0.08, paint.foam), 1.03, y, 0.24)), at(mesh(new THREE.SphereGeometry(0.07, 16, 10), live), 1.03, 0.72, 0.24), link([0, 1.95, 0], [-0.45, 2.4, 0], 0.025, paint.ink), link([0, 1.95, 0], [0.45, 2.4, 0], 0.025, paint.ink), ...[-0.85, 0.85].map((x) => at(rod(0.05, 0.07, 0.36, paint.wood), x, 0.18, 0))),
      update: (t) => {
        play.scale.setScalar(1 + Math.sin(t * 2.4) * 0.09);
        live.emissiveIntensity = Math.sin(t * 3) > 0 ? 1.1 : 0.1;
      },
    };
  },
  mic: () => {
    const waves = [0, 1, 2].map(() => torus(0.6, 0.028, paint.signal));
    const head = group(shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.45, 8, 24), paint.foam)), at(torus(0.34, 0.05, paint.ink), 0, -0.12, 0));
    head.children[1].rotation.x = Math.PI / 2;
    return {
      object: group(at(rod(0.55, 0.6, 0.1, paint.ink), 0, 0.05, 0), at(rod(0.045, 0.045, 0.95, paint.ink), 0, 0.55, 0), at(head, 0, 1.55, 0), ...waves.map((wave) => at(wave, 0, 1.55, -0.1))),
      update: (t) => waves.forEach((wave, i) => {
        const k = (t * 0.4 + i / 3) % 1;
        wave.scale.set(0.75 + k * 1.1, 0.75 + k * 0.55, Math.max(0.01, 1 - k));
      }),
    };
  },

  // Competitions
  laptop: () => {
    const code = makeMotif("code");
    code.object.scale.setScalar(0.6);
    const hand = group(at(box(0.05, 0.3, 0.04, paint.signal, 0.01), 0, 0.15, 0));
    const clock = group(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 40).rotateX(Math.PI / 2), paint.white), torus(0.42, 0.06, paint.amber), at(hand, 0, 0, 0.08), at(ball(0.05, paint.ink), 0, 0, 0.08));
    return {
      object: group(at(box(2, 0.1, 1.25, paint.foam, 0.04), -0.3, 0.05, 0.4), at(box(1.6, 0.03, 0.6, paint.ink, 0.01), -0.3, 0.11, 0.3), at(code.object, -0.3, 0.08, -0.25), at(clock, 1.05, 1.95, 0.05)),
      update: (t) => {
        code.update?.(t);
        hand.rotation.z = -t * 0.9;
      },
    };
  },
  balloons: () => {
    const colours = [paint.signal, paint.amber, paint.sea, paint.green, paint.foam];
    const floats = colours.map((colour, i) => {
      const skin = ball(0.34, colour);
      skin.scale.y = 1.18;
      const x = (i - 2) * 0.55;
      const y = 1.75 + (i % 2 ? 0.25 : 0) - Math.abs(i - 2) * 0.12;
      return { float: group(skin, at(cone(0.07, 0.1, colour), 0, -0.44, 0), tube([[0, -0.46, 0], [-x * 0.35, -0.9, 0], [-x, 0.32 - y, 0]], 0.012, paint.ink)), x, y };
    });
    return {
      object: group(at(box(0.7, 0.32, 0.5, paint.ink, 0.06), 0, 0.16, 0), ...floats.map(({ float, x, y }) => at(float, x, y, 0))),
      update: (t) => floats.forEach(({ float, y }, i) => {
        float.position.y = y + Math.sin(t * 1.2 + i * 1.4) * 0.06;
        float.rotation.z = Math.sin(t * 0.9 + i) * 0.05;
      }),
    };
  },
  cup: () => {
    const bowl = mesh(new THREE.LatheGeometry([[0, 0], [0.12, 0.02], [0.14, 0.4], [0.5, 0.75], [0.6, 1.3], [0.53, 1.3], [0.42, 0.82], [0, 0.55]].map(([x, y]) => new THREE.Vector2(x, y)), 40), paint.amber);
    const handles = [-1, 1].map((s) => {
      const h = torus(0.27, 0.055, paint.amber, Math.PI * 1.2);
      h.rotation.z = s > 0 ? -Math.PI * 0.6 : Math.PI * 0.4;
      return at(h, s * 0.58, 1.4, 0);
    });
    const cup = group(at(bowl, 0, 0.42, 0), ...handles);
    const friends = [paint.sea, paint.signal, paint.green].map((m) => peg(m, 0.75));
    const bits = Array.from({ length: 14 }, (_, i) => box(0.08, 0.08, 0.02, [paint.signal, paint.sea, paint.amber][i % 3], 0.01));
    return {
      object: group(at(box(0.8, 0.42, 0.8, paint.ink, 0.05), 0, 0.21, 0), cup, ...friends, ...bits),
      update: (t) => {
        cup.rotation.y = t * 0.5;
        friends.forEach((friend, i) => friend.position.set((i - 1) * 1.1, hop(t * 3 + i), i === 1 ? 0.85 : 0.35));
        bits.forEach((bit, i) => {
          const k = (t * 0.25 + scatter(i)) % 1;
          bit.position.set((scatter(i + 9) - 0.5) * 2.6, 2.4 - k * 2.3, (scatter(i + 20) - 0.5) * 0.9);
          bit.rotation.set(t * 3 + i, t * 2, 0);
        });
      },
    };
  },

  // Leadership and mentoring
  climb: () => {
    const steps = Array.from({ length: 6 }, (_, i) => at(box(0.42, 0.26 * (i + 1), 1, [paint.sea, paint.foam][i % 2], 0.03), (i - 2.5) * 0.44, 0.13 * (i + 1), 0));
    const flag = group(at(rod(0.025, 0.025, 0.8, paint.ink), 0, 0.4, 0), at(box(0.4, 0.24, 0.03, paint.signal, 0.01), 0.2, 0.66, 0));
    const climber = peg(paint.amber, 0.55);
    return {
      object: group(...steps, at(flag, 1.18, 1.56, -0.3), climber),
      update: (t) => {
        const k = (t * 1.1) % 8;
        const i = Math.min(5, Math.floor(k));
        const move = i < 5 ? smooth((k - i - 0.4) / 0.6) : 0;
        climber.position.set((i + move - 2.5) * 0.44, 0.26 * (i + 1 + move) + Math.sin(move * Math.PI) * 0.18 + (i === 5 ? hop(t * 5) : 0), 0.12);
        flag.children[1].rotation.y = Math.sin(t * 2.5) * 0.25;
      },
    };
  },
  bridge: () => {
    const walkers = [paint.signal, paint.amber].map((m) => peg(m, 0.55));
    const guide = peg(paint.ink, 0.85);
    const deck = tube([[-1, 0.62, 0], [-0.4, 0.86, 0], [0.4, 0.86, 0], [1, 0.62, 0]], 0.09, paint.wood);
    deck.scale.z = 4;
    const height = (x: number) => 0.7 + Math.max(0, 1 - x * x) * 0.27;
    return {
      object: group(...[-1, 1].map((s) => at(box(0.85, 0.65, 1, s < 0 ? paint.sand : paint.green, 0.08), s * 1.25, 0.33, 0)), deck, at(guide, 1.35, 0.66, 0.05), ...walkers),
      update: (t) => {
        walkers.forEach((walker, i) => {
          const k = (t * 0.13 + i * 0.5) % 1;
          const x = -1.45 + k * 2.4;
          walker.position.set(x, height(x) - 0.03 + hop(t * 6 + i) * 0.4, 0.1);
          walker.scale.setScalar(Math.max(0.001, smooth(Math.min(k, 1 - k) * 9)));
        });
        guide.rotation.z = Math.sin(t * 2) * 0.06;
      },
    };
  },
  badge: () => {
    const bolt = new THREE.Shape();
    [[0.12, 0.62], [-0.34, -0.06], [-0.04, -0.06], [-0.14, -0.62], [0.34, 0.1], [0.04, 0.1]].forEach(([x, y], i) => bolt[i ? "lineTo" : "moveTo"](x, y));
    const spark = mesh(new THREE.ExtrudeGeometry(bolt, { depth: 0.1, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), paint.amber);
    const card = group(box(1.5, 1.9, 0.1, paint.white, 0.1), at(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 6).rotateX(Math.PI / 2), paint.sea), 0, 0.22, 0.07), at(spark, 0, 0.22, 0.1), at(box(0.95, 0.1, 0.03, paint.ink, 0.02), 0, -0.6, 0.06), at(box(0.35, 0.09, 0.06, paint.ink, 0.02), 0, 0.84, 0.05));
    const hung = at(group(at(card, 0, -1.1, 0), link([0, -0.2, 0], [-0.4, 0.25, 0], 0.04, paint.signal), link([0, -0.2, 0], [0.4, 0.25, 0], 0.04, paint.signal)), 0, 2.2, 0);
    return { object: group(hung), update: (t) => { hung.rotation.z = Math.sin(t * 1.4) * 0.07; hung.rotation.y = Math.sin(t * 0.8) * 0.45; } };
  },

  // Volunteering
  welcome: () => {
    const flags = Array.from({ length: 7 }, (_, i) => {
      const flag = cone(0.13, 0.26, [paint.signal, paint.amber, paint.sea][i % 3], 3);
      flag.rotation.x = Math.PI;
      return at(flag, (i - 3) * 0.32, 1.98 - (9 - (i - 3) ** 2) * 0.025, 0.1);
    });
    const host = peg(paint.signal, 0.8);
    const crowd = [paint.sea, paint.amber, paint.green, paint.white].map((m) => peg(m, 0.6));
    return {
      object: group(...[-1.2, 1.2].map((x) => at(rod(0.08, 0.1, 2.2, paint.wood), x, 1.1, 0)), tube([[-1.2, 2.15, 0.1], [0, 1.88, 0.1], [1.2, 2.15, 0.1]], 0.02, paint.ink), ...flags, host, ...crowd),
      update: (t) => {
        host.position.set(0.75, hop(t * 3), 0.1);
        flags.forEach((flag, i) => (flag.rotation.z = Math.sin(t * 2 + i) * 0.14));
        crowd.forEach((person, i) => {
          const k = (t * 0.1 + i / 4) % 1;
          person.position.set(-0.45 + (i % 2) * 0.55, hop(t * 5 + i) * 0.5, 1.2 - k * 2.3);
          person.scale.setScalar(Math.max(0.001, smooth(Math.min(k, 1 - k) * 7)));
        });
      },
    };
  },
  tents: () => {
    const tent = (material: Paint, size: number) => {
      const cloth = mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 3).rotateX(Math.PI / 2).rotateZ(Math.PI), material);
      cloth.rotation.y = 0;
      const door = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 3).rotateX(Math.PI / 2).rotateZ(Math.PI), paint.ink);
      const whole = group(at(cloth, 0, 0.375, 0), at(door, 0, 0.19, 0.65));
      whole.scale.setScalar(size);
      return whole;
    };
    const crates = group(...([[0, 0.14, 0], [0.32, 0.14, 0.05], [0.15, 0.42, 0]] as P3[]).map((p) => at(box(0.29, 0.27, 0.29, paint.wood, 0.02), ...p)));
    const carrier = group(peg(paint.sea, 0.6), at(box(0.24, 0.2, 0.24, paint.wood, 0.02), 0, 0.3, 0.2));
    const family = [paint.signal, paint.amber].map((m, i) => at(peg(m, i ? 0.36 : 0.56), 0.95 + i * 0.28, 0, 0.75));
    return {
      object: group(at(tent(paint.white, 1.15), -0.6, 0, -0.35), at(tent(paint.foam, 0.9), 0.75, 0, -0.45), at(crates, -1.3, 0, 0.65), carrier, ...family),
      update: (t) => {
        const k = (1 - Math.cos(t * 0.5)) / 2;
        carrier.position.set(-0.75 + k * 1.3, hop(t * 4) * 0.35, 0.8);
        carrier.rotation.y = Math.sin(t * 0.5) >= 0 ? 1.2 : -1.2;
      },
    };
  },
  study: () => {
    const light = glow(hue.amber);
    const flame = mesh(new THREE.OctahedronGeometry(0.17, 1), light);
    const lantern = group(at(rod(0.3, 0.34, 0.1, paint.ink), 0, 0.05, 0), ...[0, 1, 2, 3].map((i) => at(rod(0.022, 0.022, 0.6, paint.ink), Math.cos((i * Math.PI) / 2) * 0.27, 0.38, Math.sin((i * Math.PI) / 2) * 0.27)), at(flame, 0, 0.35, 0), at(cone(0.36, 0.24, paint.ink), 0, 0.78, 0), at(torus(0.1, 0.025, paint.ink), 0, 0.98, 0));
    const books = [paint.sea, paint.signal, paint.amber, paint.white].map((m, i) => at(box(1.3 - i * 0.08, 0.2, 0.9, m, 0.03), 0, 0.1 + i * 0.2, 0, scatter(i) * 0.4));
    const people = [paint.sea, paint.green, paint.ink].map((m, i) => at(peg(m, 0.62), (i - 1) * 1.1, 0, i === 1 ? 1 : 0.7));
    return { object: group(...books, at(lantern, 0, 0.8, 0), ...people), update: (t) => { light.emissiveIntensity = 0.9 + Math.sin(t * 6) * 0.15; flame.rotation.y = t; people.forEach((p, i) => (p.rotation.z = Math.sin(t * 1.1 + i) * 0.05)); } };
  },
  circle: () => {
    const leaf = (s: number) => {
      const page = box(0.5, 0.05, 0.62, paint.white, 0.02);
      page.rotation.z = s * 0.35;
      return at(page, s * 0.23, 0.68, 0);
    };
    const stand = [-1, 1].map((s) => {
      const board = box(0.09, 0.85, 0.5, paint.wood, 0.02);
      board.rotation.z = s * 0.62;
      return at(board, 0, 0.36, 0);
    });
    const teacher = at(peg(paint.sea, 0.95), 0, 0, -0.95);
    const pupils = [paint.signal, paint.amber, paint.green, paint.white, paint.ink].map((m, i) => {
      const a = Math.PI * (0.02 + i * 0.24);
      return at(peg(m, 0.55), Math.cos(a) * 1.25, 0, Math.sin(a) * 0.95);
    });
    return { object: group(...stand, leaf(1), leaf(-1), teacher, ...pupils), update: (t) => { teacher.rotation.x = Math.sin(t * 1.2) * 0.07; pupils.forEach((p, i) => (p.rotation.x = Math.sin(t * 1.2 - 0.6 - i * 0.12) * 0.09)); } };
  },
} satisfies Record<string, () => Motif>;

const figures: Record<string, () => Motif> = { ...motifs, ...moments, ...lessons };
export type FigureName = keyof typeof motifs | keyof typeof moments | keyof typeof lessons;
export const makeFigure = (name: string): Motif => figures[name]();
