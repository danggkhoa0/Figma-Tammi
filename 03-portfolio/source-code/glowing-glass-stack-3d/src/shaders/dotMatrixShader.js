export const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    // A 2 × 2 plane in clip space stays fixed when the camera moves.
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`

export const fragmentShader = /* glsl */ `
  uniform vec2 uResolution;
  uniform vec3 uBgColor;
  uniform vec3 uDotColor;
  uniform float uTime;
  uniform float uGridDensity;
  uniform float uDotSize;
  uniform float uDotOpacity;
  varying vec2 vUv;

  // Each lattice point gets a stable, pseudo-random unit gradient.
  float hash(vec2 p) {
    vec3 q = fract(p.xyx * vec3(0.1031, 0.1137, 0.0973));
    q += dot(q, q.yzx + 31.31);
    return fract((q.x + q.y) * q.z);
  }

  float contribution(vec2 corner, vec2 offset) {
    float angle = 6.2831853 * hash(corner);
    float w = max(0.5 - dot(offset, offset), 0.0);
    w *= w;
    return w * w * dot(offset, vec2(cos(angle), sin(angle)));
  }

  float simplex2D(vec2 p) {
    const float skew = 0.366025404;
    const float unskew = 0.211324865;
    vec2 cell = floor(p + (p.x + p.y) * skew);
    vec2 local = p - cell + (cell.x + cell.y) * unskew;
    vec2 middle = local.x > local.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    return 99.0 * (
      contribution(cell, local) +
      contribution(cell + middle, local - middle + unskew) +
      contribution(cell + 1.0, local - 1.0 + 2.0 * unskew)
    );
  }

  void main() {
    // Work in CSS pixels to keep circles round on every aspect ratio and DPR.
    vec2 pixel = (vUv - 0.5) * uResolution;
    float pitch = max(10.0, min(uResolution.x, uResolution.y) / uGridDensity);
    vec2 cell = floor(pixel / pitch + 0.5);
    float distanceToEdge = length(pixel - cell * pitch) - uDotSize;
    float aa = 0.6 * fwidth(pixel.x);
    gl_FragColor = vec4(uBgColor, 1.0);
    if (distanceToEdge >= aa) return;

    // Sample once per cell, so the whole dot brightens and dims together.
    float wave = simplex2D(cell * 0.075 + vec2(0.8, -0.6) * uTime);
    float shimmer = 0.5 + 0.5 * sin(6.2831853 * hash(cell) + 3.0 * uTime);
    float light = clamp(0.47 + 0.34 * wave + 0.19 * shimmer, 0.0, 1.0);
    float vignette = 1.0 - smoothstep(0.18, 0.70, length(vUv - 0.5));
    float coverage = 1.0 - smoothstep(-aa, aa, distanceToEdge);
    gl_FragColor.rgb = mix(uBgColor, uDotColor, uDotOpacity * coverage * light * vignette);
  }
`
