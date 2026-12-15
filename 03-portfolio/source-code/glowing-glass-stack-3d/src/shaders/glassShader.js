import { Color, DoubleSide, ShaderMaterial, Vector2 } from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vPoint;
  void main() {
    // Render a border around the nominal plane for the outside of the halo.
    vPoint = position.xy * 1.25;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(vPoint, 0.0, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec2 uSize;
  uniform float uCornerRadius;
  uniform vec3 uCoreColor;
  uniform vec3 uRimColor;
  uniform vec3 uHighlightColor;
  uniform float uCoreOpacity;
  uniform float uRimIntensity;
  uniform float uLayer;
  uniform float uHover;
  varying vec2 vPoint;

  float roundedBox(vec2 p, vec2 halfSize, float radius) {
    vec2 q = abs(p) - halfSize + radius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  }

  void main() {
    vec2 halfSize = uSize * 0.5;
    float scale = min(uSize.x, uSize.y);
    float radius = min(uCornerRadius, scale * 0.5);
    float d = roundedBox(vPoint, halfSize, radius);
    float pixel = max(fwidth(d), 0.0001);
    float inside = 1.0 - smoothstep(-0.5 * pixel, 0.5 * pixel, d);
    float dist = abs(d) / scale;
    vec2 uv = vPoint / uSize + 0.5;

    // Top and leading bevel catch the key light. Give the front pane
    // a full perimeter, leaving the internal edges more transparent.
    float top = smoothstep(0.76, 1.0, uv.y);
    float front = smoothstep(0.82, 1.0, uv.x);
    float edge = max(top, front);
    float face = pow(uLayer, 12.0);
    float key = 0.19 + 0.61 * edge + 0.32 * face;
    float glint = top * exp(-5.0 * abs(uv.x - 0.7)) + front * pow(clamp(uv.y, 0.0, 1.0), 4.0);
    float caustic = exp(-8.0 * abs(uLayer - 0.37)) * top;
    float light = key * (0.77 + 0.23 * uLayer) + 0.4 * uHover + 0.21 * caustic;
    float width = max(0.0035 * scale, 0.5 * pixel);
    float line = 1.0 - smoothstep(width - 0.48 * pixel, width + 0.48 * pixel, abs(d));
    float bevel = exp(-dist * 96.0);
    float echo = inside * exp(-abs(dist - 0.014) * 320.0);
    float bloom = exp(-dist * 24.0) * (1.0 - smoothstep(0.08, 0.125, dist));
    float rim = light * uRimIntensity * (0.79 * line + 0.42 * bevel + 0.24 * echo + (0.17 + 0.18 * caustic) * bloom);

    // Broad, slanted reflection and a gently tinted, transparent core.
    float streak = uv.x - 0.47 * uv.y - 0.12 - 0.18 * uLayer;
    float reflection = exp(-7.0 * abs(streak));
    float stripe = smoothstep(-0.09, -0.07, streak) * (1.0 - smoothstep(-0.07, 0.08, streak));
    float tint = 0.13 + 0.68 * uv.y * uv.y + 0.46 * reflection;
    float fresnel = exp(-dist * 12.0);
    float core = inside * uCoreOpacity * (tint + 0.82 * fresnel + face * (1.2 + 1.9 * reflection) + uHover);
    vec3 body = mix(uCoreColor, uRimColor, 0.34 * fresnel + 0.46 * face);
    body = mix(body, uHighlightColor, 0.17 * uHover + face * (reflection * 0.23 + 0.14 * stripe));
    vec3 shine = mix(uRimColor, uHighlightColor,
      clamp((0.16 + 0.58 * glint + 0.52 * caustic + 0.44 * uHover) * (line + 0.38 * echo), 0.0, 1.0));
    float alpha = min(1.0, core + rim);
    // Straight alpha works with both normal and additive blending.
    vec3 color = (body * core + shine * rim) / max(0.0001, alpha);
    gl_FragColor = vec4(color, alpha);
  }
`

export function createGlassMaterial(config, layer) {
  const material = new ShaderMaterial({
    vertexShader, fragmentShader,
    uniforms: {
      uSize: { value: new Vector2(config.cardWidth, config.cardHeight) },
      uCornerRadius: { value: config.cornerRadius },
      uCoreColor: { value: new Color() },
      uRimColor: { value: new Color() },
      uHighlightColor: { value: new Color() },
      uCoreOpacity: { value: config.coreOpacity },
      uRimIntensity: { value: config.rimIntensity },
      uLayer: { value: layer },
      uHover: { value: 0 },
    },
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
    toneMapped: false,
  })
  // Flat transparent planes need a single pass, even when double sided.
  material.forceSinglePass = true
  return material
}
