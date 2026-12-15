/**
 * Custom GLSL Shader cho thẻ ảnh cong 3D:
 * - Vertex Shader truyền uv, worldNormal và worldPosition sang Fragment Shader.
 * - Fragment Shader tính góc nhìn từ bề mặt tới camera để tạo sáng/tối nổi khối.
 */
export const spiralVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const spiralFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uCameraPos;
  uniform float uHoverHighlight;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec4 texColor = texture2D(uMap, vUv);

    // Hướng từ bề mặt thẻ tới camera
    vec3 viewDir = normalize(uCameraPos - vWorldPosition);

    // Đảo pháp tuyến khi nhìn mặt trong (DoubleSide) để ánh sáng vẫn chính xác
    vec3 normal = normalize(vWorldNormal);
    if (!gl_FrontFacing) {
      normal = -normal;
    }

    // Mức độ hướng trực diện về phía camera (0..1)
    float facing = clamp(dot(normal, viewDir), 0.0, 1.0);

    // Thẻ hướng trực diện sáng rõ; thẻ xoay nghiêng/ra sau tối nhẹ tạo chiều sâu 3D
    float lighting = mix(0.32, 1.06, pow(facing, 0.85));

    // Giảm nhẹ độ sáng cho mặt trong để phân biệt lớp trước/sau
    if (!gl_FrontFacing) {
      lighting *= 0.72;
    }

    // Tăng nhẹ độ nổi khi hover
    lighting += uHoverHighlight * 0.14;

    vec3 finalColor = texColor.rgb * lighting;
    gl_FragColor = vec4(finalColor, texColor.a);
  }
`;
