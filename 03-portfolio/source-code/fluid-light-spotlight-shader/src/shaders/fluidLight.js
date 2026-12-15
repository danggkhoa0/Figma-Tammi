/**
 * Fluid Light + Cursor Spotlight — GLSL sources.
 *
 * Shader body được viết tương thích cả GLSL ES 3.00 (WebGL2) và GLSL ES 1.00 (WebGL1).
 * `buildShaderSources(isWebGL2)` chèn header phù hợp (version, precision, in/out).
 */

const vertexBody = /* glsl */ `
ATTR vec2 aPosition;

void main() {
  // Full-screen triangle: (-1,-1) (3,-1) (-1,3) — phủ kín viewport với 3 đỉnh.
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const fragmentBody = /* glsl */ `
uniform float uTime;
uniform vec2  uResolution;
uniform vec2  uMouse;          // [0, 1], đã làm mượt bằng lerp phía JS
uniform float uMouseActive;    // 0 -> 1, fade mượt khi chuột vào/ra
uniform float uSpeed;
uniform float uGlowIntensity;
uniform float uSpotlightRadius;
uniform float uSpotlightIntensity;
uniform float uMouseForce;     // lực đẩy dải sáng quanh chuột
uniform float uMouseSwirl;     // lực xoáy tiếp tuyến quanh chuột
uniform float uNoiseScale;
uniform float uWarpStrength;
uniform float uStrandIntensity;
uniform float uBlackPoint;
uniform float uLineSharpness; // nhân |n| trước công thức ridge — lớn = sợi mảnh, nền đen nhiều hơn
uniform float uStrandOffset;  // khoảng cách 2 sợi phụ (theo đơn vị noise)
uniform float uDensityMask;   // 0 = phủ đều, 1 = có các mảng đen lớn xen kẽ

// ---------------------------------------------------------------------------
// 2D Simplex Noise — Ian McEwan, Ashima Arts / Stefan Gustavson (MIT License)
// ---------------------------------------------------------------------------
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,   // (3.0 - sqrt(3.0)) / 6.0
    0.366025403784439,   // 0.5 * (sqrt(3.0) - 1.0)
   -0.577350269189626,   // -1.0 + 2.0 * C.x
    0.024390243902439    // 1.0 / 41.0
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);

  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;

  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));

  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;

  vec3 x  = 2.0 * fract(p * C.www) - 1.0;
  vec3 h  = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;

  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

  vec3 g;
  g.x  = a0.x  * x0.x   + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// FBM 4 octave — xoay mỗi octave để tránh lộ lưới, gain 0.48 cho dải sáng mượt như lụa.
const mat2 OCTAVE_ROT = mat2(0.80, 0.60, -0.60, 0.80);

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * snoise(p);
    p = OCTAVE_ROT * p * 2.03 + vec2(1.7, 9.2);
    amp *= 0.48;
  }
  return sum;
}

// Hash ổn định trên mobile (không dùng sin với toạ độ lớn) — Dave Hoskins.
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Ridged / inverse falloff: lõi sắc + khói bloom, cắt ngưỡng để nền rơi về đen.
float ribbonFromNoise(float n, out float core) {
  float ridge = abs(n) * uLineSharpness;
  core = 0.035 / (ridge + 0.035);
  float glow = pow(max(0.0, 1.0 - ridge * 1.4), 3.0);
  float light = core * 0.65 + glow * 0.45;
  return smoothstep(uBlackPoint, 1.1, light);
}

void main() {
  // --- 1. Toạ độ chuẩn hoá theo aspect ratio (spotlight luôn tròn) ---------
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  float aspect = uResolution.x / uResolution.y;

  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);

  float t = uTime * uSpeed;

  // --- 2a. Chuột đẩy + xoáy nhẹ dải sáng (giảm dần theo khoảng cách) -------
  // Dùng toMouse (không normalize) nhân falloff Gaussian: lực = 0 tại tâm, đạt đỉnh ở
  // bán kính ~0.24 rồi giảm dần → trường biến dạng liên tục, không bị điểm xoắn gãy.
  vec2  toMouse   = p - m;
  float distMouse = length(toMouse);
  float d2        = distMouse * distMouse;
  float pushFall  = exp(-d2 * 8.0) * 6.6;   // 6.6 / 8.1 chuẩn hoá đỉnh lực về ~1
  float swirlFall = exp(-d2 * 12.0) * 8.1;
  vec2 mouseInfluence = (toMouse * pushFall * uMouseForce
                       + vec2(-toMouse.y, toMouse.x) * swirlFall * uMouseSwirl) * uMouseActive;

  vec2 q = p * uNoiseScale - mouseInfluence;

  // --- 2b. Double domain warping: fbm lần 1 làm méo toạ độ fbm lần 2 ------
  vec2 warp1 = vec2(
    fbm(q + vec2( t * 0.25, -t * 0.15)),
    fbm(q + vec2(-t * 0.20,  t * 0.22) + vec2(5.2, 1.3))
  );
  float n = fbm(q + warp1 * uWarpStrength + vec2(t * 0.12, -t * 0.08));

  // --- 3. Lõi trắng sắc + khói bloom; thêm 2 sợi song song như nếp lụa ----
  float core;
  float ribbon = ribbonFromNoise(n, core);

  float coreA; float coreB;
  float strandA = ribbonFromNoise(n - uStrandOffset, coreA);
  float strandB = ribbonFromNoise(n + uStrandOffset, coreB);
  float strands = (strandA + strandB) * uStrandIntensity;

  // Mặt nạ "thở" tỷ lệ lớn để dải sáng lúc đậm lúc nhạt, tạo chiều sâu.
  float breathN = snoise(p * 0.6 + warp1 * 0.35 + vec2(t * 0.05, -t * 0.04));
  float breath = mix(1.0, smoothstep(-0.45, 0.55, breathN), uDensityMask);
  // Vignette nhẹ giữ 4 góc chìm sâu vào đen.
  float vignette = smoothstep(1.55, 0.35, length(p * vec2(0.82, 1.0)));

  // --- 4. Spotlight tròn mềm bám chuột ------------------------------------
  float spotlight = exp(-(distMouse * distMouse) / max(0.01, uSpotlightRadius))
                  * uSpotlightIntensity * uMouseActive;

  float light = (ribbon + strands) * breath * vignette * uGlowIntensity;
  light *= 1.0 + spotlight * 1.4; // dải khói rực hơn khi chuột đi qua

  // Phối màu: viền glow xanh bạc lạnh, lõi trắng thuần.
  vec3 coolTint = vec3(0.88, 0.94, 1.0);
  float whiteness = smoothstep(0.35, 1.0, max(core, max(coreA, coreB) * 0.6));
  vec3 color = mix(coolTint, vec3(1.0), whiteness) * light;

  color += vec3(0.85, 0.90, 0.96) * spotlight * (0.45 + light * 0.6);

  // Dithering ±1/255 chống color banding trên nền đen.
  float grain = (hash12(gl_FragCoord.xy) - 0.5) * (2.0 / 255.0);
  color = clamp(color + grain, 0.0, 1.0);

  FRAG_COLOR = vec4(color, 1.0);
}
`;

export function buildShaderSources(isWebGL2) {
  const precision = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

  if (isWebGL2) {
    return {
      vertex: `#version 300 es\n#define ATTR in\nprecision highp float;\n${vertexBody}`,
      fragment: `#version 300 es\n${precision}\nout vec4 fragColor;\n#define FRAG_COLOR fragColor\n${fragmentBody}`,
    };
  }

  return {
    vertex: `#define ATTR attribute\nprecision highp float;\n${vertexBody}`,
    fragment: `${precision}\n#define FRAG_COLOR gl_FragColor\n${fragmentBody}`,
  };
}

/** Map key CONFIG -> tên uniform. */
export const CONFIG_UNIFORMS = {
  speed: 'uSpeed',
  glowIntensity: 'uGlowIntensity',
  spotlightRadius: 'uSpotlightRadius',
  spotlightIntensity: 'uSpotlightIntensity',
  mouseForce: 'uMouseForce',
  mouseSwirl: 'uMouseSwirl',
  noiseScale: 'uNoiseScale',
  warpStrength: 'uWarpStrength',
  strandIntensity: 'uStrandIntensity',
  blackPoint: 'uBlackPoint',
  lineSharpness: 'uLineSharpness',
  strandOffset: 'uStrandOffset',
  densityMask: 'uDensityMask',
};
