import { ShaderMaterial, Vector2 } from 'three'

const vertexShader = `
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vUv = uv;
    vDepth = -viewPosition.z;
    gl_Position = projectionMatrix * viewPosition;
  }
`

const fragmentShader = `
  uniform sampler2D uTexture;
  uniform vec2 uImageResolution;
  uniform vec2 uPlaneResolution;
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    // Center-crop only the axis that overflows the bounds of the plane.
    float imageAspect = uImageResolution.x / uImageResolution.y;
    float planeAspect = uPlaneResolution.x / uPlaneResolution.y;
    vec2 crop = min(vec2(planeAspect / imageAspect, imageAspect / planeAspect), 1.0);
    vec2 uv = (vUv - 0.5) * crop + 0.5;
    gl_FragColor = texture2D(uTexture, uv);
    #include <colorspace_fragment>

    float fog = clamp((vDepth - uFogNear) / max(0.001, uFogFar - uFogNear), 0.0, 1.0);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uFogColor, fog);
  }
`

export function createTileMaterial(texture, width, height, fog) {
  const { width: w, height: h } = texture.image
  return new ShaderMaterial({
    uniforms: {
      uTexture: { value: texture },
      uImageResolution: { value: new Vector2(w, h) },
      uPlaneResolution: { value: new Vector2(width, height) },
      ...fog,
    },
    vertexShader,
    fragmentShader,
  })
}
