import { edgeGlsl } from "./shore-math";

const common = /* glsl */ `
  uniform float uTime;
  uniform float uNight;
  uniform vec3 uFog;
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    return noise(p) * 0.55 + noise(p * 2.03 + 7.1) * 0.29 + noise(p * 4.1 + 3.7) * 0.16;
  }
  vec3 fogged(vec3 color, float dist) {
    return mix(color, uFog, smoothstep(26.0, 100.0, dist));
  }
`;

/** Baked Blender light, plus fine grain that no baked texture can hold up close. */
export const bakedVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const bakedFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uGrain;
  varying vec2 vUv;
  varying vec3 vWorld;
  ${common}
  void main() {
    vec3 color = texture2D(uMap, vUv).rgb;
    float dist = distance(cameraPosition, vWorld);
    float near = 1.0 - smoothstep(4.0, 40.0, dist);
    float ripple = noise(vec2(vWorld.x * 5.5 + noise(vWorld.zx * 0.9) * 3.0, vWorld.z * 1.1));
    float grain = (hash(floor(vWorld.xz * 60.0)) - 0.5) * 0.16 + (ripple - 0.5) * 0.24;
    color *= 1.0 + grain * uGrain * near;
    color = mix(color, color * vec3(0.10, 0.19, 0.30) + vec3(0.0, 0.004, 0.01), uNight);
    gl_FragColor = vec4(fogged(color, dist), 1.0);
    #include <colorspace_fragment>
  }
`;

const swell = /* glsl */ `
  // Crests travel toward the beach and steepen as they arrive.
  float swell(vec2 p, float t) {
    float u = p.x - SKEW * p.y;
    float bend = 1.6 * sin(p.y * 0.07 + 0.4) + 0.7 * sin(p.y * 0.19 - t * 0.12);
    return pow(0.5 + 0.5 * sin(0.5 * (u + bend) - 0.85 * t), 5.0);
  }
`;

export const waterVertex = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  ${edgeGlsl}
  ${swell}
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    float u = world.x - SKEW * world.z;
    float open = smoothstep(-1.5, -9.0, u);
    float crest = swell(world.xz, uTime) * open;
    world.y = 0.05 * max(u, 0.0) + 0.06 + crest * 0.42
      + open * 0.05 * sin(world.z * 0.8 + uTime * 1.3 + world.x);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const waterFragment = /* glsl */ `
  uniform vec3 uBoat;
  varying vec3 vWorld;
  ${common}
  ${edgeGlsl}
  ${swell}
  void main() {
    vec2 p = vWorld.xz;
    float u = p.x - SKEW * p.y;
    float ragged = (noise(vec2(p.y * 1.4, uTime * 0.25)) - 0.5) * 0.35;
    float d = edgeAt(p.y, uTime) + ragged - p.x;
    float dist = distance(cameraPosition, vWorld);

    // No sea inside the moored boat. uBoat is x, z and heading.
    vec2 b = p - uBoat.xy;
    b = vec2(cos(uBoat.z) * b.x - sin(uBoat.z) * b.y, sin(uBoat.z) * b.x + cos(uBoat.z) * b.y);
    if (length(b / vec2(0.58, 2.2)) < 1.0) discard;

    if (d < 0.0) {
      // Sand the last wave left wet.
      float wet = smoothstep(-2.4, -0.1, d) * 0.42;
      if (wet < 0.01) discard;
      vec3 damp = mix(vec3(0.20, 0.13, 0.075), vec3(0.01, 0.03, 0.05), uNight);
      gl_FragColor = vec4(fogged(damp, dist), wet);
      #include <colorspace_fragment>
      return;
    }

    vec2 drift = vec2(uTime * 0.22, uTime * 0.1);
    float n1 = noise(p * 1.1 + drift), n2 = noise(p * 1.1 + drift + vec2(0.35, 0.0)), n3 = noise(p * 1.1 + drift + vec2(0.0, 0.35));
    float m1 = noise(p * 3.4 - drift * 2.0), m2 = noise(p * 3.4 - drift * 2.0 + vec2(0.3, 0.0)), m3 = noise(p * 3.4 - drift * 2.0 + vec2(0.0, 0.3));
    float calm = 1.0 / (1.0 + dist * 0.025);
    vec3 normal = normalize(vec3((n1 - n2) * 0.9 + (m1 - m2) * 0.45, 1.0 / (0.35 + calm), (n1 - n3) * 0.9 + (m1 - m3) * 0.45));
    vec3 eye = normalize(cameraPosition - vWorld);

    vec3 shallow = mix(vec3(0.30, 0.62, 0.58), vec3(0.03, 0.12, 0.15), uNight);
    vec3 middle = mix(vec3(0.035, 0.36, 0.40), vec3(0.008, 0.055, 0.08), uNight);
    vec3 deep = mix(vec3(0.008, 0.16, 0.23), vec3(0.004, 0.022, 0.036), uNight);
    vec3 color = mix(shallow, middle, smoothstep(0.0, 7.0, d));
    color = mix(color, deep, smoothstep(6.0, 30.0, d));
    color *= 0.86 + 0.28 * fbm(p * 0.32 + drift * 0.6);
    float crest = swell(p, uTime) * smoothstep(-1.5, -9.0, u);
    color += crest * mix(vec3(0.03, 0.13, 0.12), vec3(0.01, 0.04, 0.05), uNight);

    float fresnel = pow(1.0 - max(dot(eye, normal), 0.0), 4.0);
    color = mix(color, uFog, fresnel * 0.55);
    vec3 light = normalize(mix(vec3(0.62, 0.55, -0.45), vec3(-0.35, 0.4, -0.85), uNight));
    float glint = pow(max(dot(reflect(-light, normal), eye), 0.0), 90.0);
    color += glint * mix(vec3(0.75), vec3(0.5, 0.62, 0.65), uNight);

    // Foam: a lip at the edge, torn lace behind it, and white water on breaking crests.
    float lace = 1.0 - abs(fbm(p * 1.25 + vec2(-uTime * 0.16, 0.0)) * 2.0 - 1.0);
    float fine = noise(p * 7.0 + drift * 3.0);
    float lip = smoothstep(0.42 + fine * 0.35, 0.0, d);
    float web = smoothstep(0.86, 0.99, lace) * smoothstep(5.5, 0.2, d) * 0.75;
    float breaking = smoothstep(-13.0, -5.0, u) * smoothstep(0.55, 0.95, swell(p + (noise(p * 1.7 + drift) - 0.5) * 1.6, uTime));
    breaking *= smoothstep(0.32, 0.62, fbm(p * 1.3 + vec2(-uTime * 0.3, 0.0)) + (fine - 0.5) * 0.12);
    float foam = clamp(lip + web + breaking * 0.95, 0.0, 1.0);
    color = mix(color, mix(vec3(0.93, 0.97, 0.96), vec3(0.30, 0.42, 0.47), uNight), foam);

    float alpha = max(mix(0.30, 0.97, smoothstep(0.0, 5.0, d)), foam);
    gl_FragColor = vec4(fogged(color, dist), alpha);
    #include <colorspace_fragment>
  }
`;

export const pointsVertex = /* glsl */ `
  attribute float kept;
  uniform float uSize;
  varying float vKept;
  void main() {
    vKept = kept;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize;
  }
`;

/** Kept detections are solid; rejected ones thin out to rings. */
export const pointsFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uSort;
  varying float vKept;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float edge = fwidth(r);
    float disc = 1.0 - smoothstep(0.8 - edge, 0.8, r);
    float white = 1.0 - smoothstep(1.0 - edge, 1.0, r);
    float hollow = (1.0 - vKept) * uSort;
    float inner = smoothstep(0.6 - edge, 0.6, r);
    vec3 color = mix(vec3(1.0), uColor, disc);
    float alpha = white * mix(1.0, inner, hollow);
    gl_FragColor = vec4(color, alpha * uOpacity);
    #include <colorspace_fragment>
  }
`;
