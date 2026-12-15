# Fluid Light Spotlight Shader

Hero WebGL toàn màn hình trên nền đen `#000000`, gồm hai lớp chạy cùng lúc:

1. **Dải ánh sáng lỏng**: các sợi sáng trắng bạc có lõi sắc và viền khói bloom, chuyển động liên tục như caustics dưới nước hoặc lụa khói.
2. **Hover spotlight**: quầng sáng tròn xám bạc bám theo chuột có quán tính, cộng sáng với dải khói và đẩy, xoáy nhẹ các sợi sáng khi rê qua.

Toàn bộ hình ảnh do một Fragment Shader GLSL vẽ ra. Project không dùng video, model 3D hay texture ảnh, và không cần Three.js: chỉ dùng WebGL2 thuần, tự rơi về WebGL1 nếu trình duyệt không hỗ trợ.

## Chạy local

Cần Node.js 22.

```bash
cd 03-portfolio/source-code/fluid-light-spotlight-shader
npm install
npm run dev
```

- `?debug=true` mở bảng lil-gui để chỉnh thông số trực tiếp, kèm FPS và nút **Copy CONFIG JSON**. Ở chế độ debug có thể gõ `fluidLight.setConfig({ speed: 0.6 })` trong console.
- `npm test` kiểm tra hàm lerp, cách chuẩn hoá toạ độ chuột và header shader.
- `npm run build` rồi `npm run preview` để xem bản production. lil-gui được tách thành chunk riêng nên chỉ tải khi bật debug.

## Tinh chỉnh nhanh: `CONFIG` ở đầu [src/main.js](src/main.js)

| Key | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `speed` | 0.35 | Tốc độ chảy của ánh sáng |
| `glowIntensity` | 0.95 | Độ sáng tổng của dải sáng |
| `spotlightRadius` | 0.09 | Độ rộng quầng chuột (gợi ý 0.06 – 0.12) |
| `spotlightIntensity` | 0.35 | Độ sáng quầng chuột |
| `mouseLerp` | 0.06 | Độ trễ bám chuột. Giá trị nhỏ thì trễ nhiều và mượt hơn |
| `activeLerp` | 0.05 | Tốc độ fade spotlight khi chuột vào hoặc rời trang |
| `mouseForce` / `mouseSwirl` | 0.1 / 0.035 | Lực đẩy và lực xoáy dải sáng quanh chuột |
| `noiseScale` | 0.85 | Mật độ sợi sáng |
| `warpStrength` | 1.65 | Độ uốn lượn của domain warping |
| `strandIntensity` / `strandOffset` | 0.35 / 0.12 | Độ sáng và khoảng cách của 2 sợi phụ song song (nếp lụa). Đặt `strandIntensity: 0` để chỉ giữ một sợi chính |
| `lineSharpness` | 2.6 | Độ mảnh của sợi. Tăng lên thì sợi mảnh hơn và nền đen nhiều hơn |
| `densityMask` | 0.8 | `0` phủ sáng đều toàn màn hình, `1` tạo các mảng đen lớn xen kẽ dải sáng |
| `blackPoint` | 0.16 | Ngưỡng cắt tối. Tăng lên để nền đen sâu hơn |
| `maxDpr` | 2 | Trần `devicePixelRatio` |
| `renderScale` | 1 | Giảm xuống 0.5 – 0.75 nếu GPU yếu |

## Cấu trúc

```text
index.html                    .hero-section > canvas.shader-bg + .hero-content
src/main.js                   CONFIG, khởi tạo, debug GUI
src/FluidLightBackground.js   WebGL setup, vòng lặp rAF, chuột, resize, pause
src/shaders/fluidLight.js     Vertex và Fragment Shader (GLSL ES 3.00 / 1.00)
src/utils.js                  frameLerp, normalizePointer, debounce
src/style.css                 Layout hero, nav, typography
tests/                        node --test
```

## Shader làm gì

1. **Aspect ratio**: đưa `uv` về tâm và nhân trục x với `width / height`, nhờ vậy spotlight luôn tròn.
2. **Double domain warping**: `snoise` là 2D Simplex của Ashima/Gustavson, `fbm` có 4 octave xoay. Kết quả `fbm` lần 1, trôi theo `uTime`, được cộng vào toạ độ của `fbm` lần 2. Quanh `uMouse`, toạ độ được cộng thêm một vector đẩy và một vector xoáy tiếp tuyến, cả hai cùng giảm dần theo hàm Gaussian. Hai vector này dùng `p − m` thay vì `normalize(p − m)`, nên lực bằng 0 ngay tại con trỏ và trường biến dạng không bị điểm xoắn gãy.
3. **Lõi và bloom**: `ridge = |n| · lineSharpness`, `core = 0.035 / (ridge + 0.035)` và `glow = pow(1 − ridge·1.4, 3)`, trộn theo `0.65 / 0.45`, sau đó `smoothstep(blackPoint, …)` cắt ngưỡng để nền rơi hẳn về đen. Nếu dùng nguyên `|n|` như công thức gốc, glow phủ gần hết dải giá trị của fbm và cả màn hình bị xám, vì vậy cần hệ số `lineSharpness`. Lõi có màu trắng thuần, viền glow ánh xanh bạc `vec3(0.88, 0.94, 1.0)`. Shader còn vẽ thêm 2 sợi phụ tại `n ± strandOffset`, một mặt nạ mật độ tỷ lệ lớn (`densityMask`) và vignette nhẹ.
4. **Spotlight và dither**: `exp(−d² / radius) · intensity · uMouseActive`, cộng vào cường độ và làm dải khói sáng hơn khi chuột đi qua. Cuối cùng áp dither ±1/255 bằng hash ổn định trên mobile để khử color banding.

## Hiệu năng và tương tác

- Shader vẽ một full-screen triangle (3 đỉnh) và tắt antialias, depth, stencil. DPR tối đa là `min(devicePixelRatio, 2)`.
- Lerp chuột được quy đổi để không phụ thuộc frame-rate: ở 60fps đúng bằng `0.06` mỗi frame, ở màn 120Hz cảm giác vẫn giống hệt.
- Toạ độ chuột tính theo khung `.hero-section`, nên vẫn đúng khi trang đã cuộn. Lần đầu chuột vào, quầng sáng xuất hiện ngay tại con trỏ rồi fade-in. Khi chuột rời cửa sổ hoặc tab mất focus, quầng sáng fade-out.
- Vòng rAF dừng hẳn khi tab bị ẩn (`visibilitychange`) hoặc hero ra khỏi màn hình (`IntersectionObserver`). `uTime` không bị nhảy khi chạy lại.
- Sự kiện `resize` được debounce 120ms. Project xử lý `webglcontextlost` và `webglcontextrestored`. Khi bật `prefers-reduced-motion`, tốc độ chảy giảm còn 30%.
- Nếu không có WebGL, hero hiển thị nền gradient tĩnh.
