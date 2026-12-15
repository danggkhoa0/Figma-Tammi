/**
 * Custom GLSL Shader cho thẻ dự án 3D:
 * - Vertex Shader: uốn cong lồi nhẹ bề mặt theo uv.x (uCurveStrength) và
 *   tạo độ mềm mại linh hoạt theo vận tốc cuộn (uVelocity).
 * - Fragment Shader: vẽ bo góc 4 cạnh sắc nét bằng SDF + smoothstep khử răng cưa,
 *   áp dụng độ sáng 100% tại tâm và tối nhẹ khi di chuyển ra hai biên.
 */
export const diagonalCardVertexShader = /* glsl */ `
  uniform float uCurveStrength;
  uniform float uVelocity;
  uniform float uVelocityBendStrength;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Uốn cong lồi nhẹ theo phương ngang (uv.x ∈ [0, 1])
    float horizontalArc = sin(uv.x * 3.14159265);
    pos.z += horizontalArc * uCurveStrength;

    // Biến dạng mềm mại theo vận tốc cuộn hiện tại
    float centeredX = uv.x - 0.5;
    float centeredY = uv.y - 0.5;
    pos.z += centeredX * uVelocity * uVelocityBendStrength;
    pos.z += horizontalArc * abs(uVelocity) * (uVelocityBendStrength * 0.45);
    pos.y += centeredX * uVelocity * (uVelocityBendStrength * 0.3);
    pos.x += centeredY * uVelocity * (uVelocityBendStrength * 0.16);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const diagonalCardFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uAspect;
  uniform float uCornerRadius;
  uniform float uBrightness;
  uniform float uOpacity;
  uniform float uHover;

  varying vec2 vUv;

  // Signed Distance Field cho hình chữ nhật bo góc
  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    // Quy đổi UV về hệ tọa độ có tỷ lệ thực (16:9) để 4 góc bo tròn đều, không méo elip
    vec2 centered = vUv - 0.5;
    vec2 scaledPos = vec2(centered.x * uAspect, centered.y);
    vec2 halfSize = vec2(0.5 * uAspect, 0.5);

    float dist = sdRoundedBox(scaledPos, halfSize, uCornerRadius);

    // Khử răng cưa sắc nét theo mật độ pixel trên màn hình
    float aa = max(fwidth(dist), 0.0015);
    float mask = 1.0 - smoothstep(-aa, aa, dist);

    if (mask <= 0.001) {
      discard;
    }

    vec4 texColor = texture2D(uTexture, vUv);

    // Thẻ ở giữa luôn sáng rõ 100%, thẻ xa tâm tối nhẹ tạo chiều sâu
    float hoverLift = uHover * 0.05;
    vec3 finalColor = texColor.rgb * (uBrightness + hoverLift);

    gl_FragColor = vec4(finalColor, texColor.a * mask * uOpacity);

    #include <colorspace_fragment>
  }
`;
