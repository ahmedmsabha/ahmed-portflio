/**
 * The moving water edge, written once in TypeScript and once in GLSL.
 * The water shader and the tracker must agree on it, so edit both together.
 * SKEW also appears in blender/build_shore.py.
 */
export const SKEW = 0.105;

export function edgeAt(z: number, t: number) {
  return (
    SKEW * z +
    0.8 * Math.sin(0.85 * t - 0.1 * z) +
    0.42 * Math.sin(1.3 * t + 0.23 * z + 1) +
    0.24 * Math.sin(0.61 * z - 0.7 * t) +
    0.09 * Math.sin(1.7 * z + 0.9 * t)
  );
}

export const edgeGlsl = /* glsl */ `
  const float SKEW = ${SKEW};
  float edgeAt(float z, float t) {
    return SKEW * z
      + 0.8 * sin(0.85 * t - 0.1 * z)
      + 0.42 * sin(1.3 * t + 0.23 * z + 1.0)
      + 0.24 * sin(0.61 * z - 0.7 * t)
      + 0.09 * sin(1.7 * z + 0.9 * t);
  }
`;
