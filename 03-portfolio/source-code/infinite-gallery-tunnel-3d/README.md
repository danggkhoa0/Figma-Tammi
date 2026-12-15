# Infinite Gallery Tunnel 3D

Gallery ảnh 3D toàn màn hình bằng Vite, Vanilla JavaScript, Three.js và lil-gui. Cấu hình mặc định có 12 vòng × 4 tường × 4 ô, tương ứng 192 Mesh. Bộ 18 ảnh WebP đi kèm chạy trực tiếp từ project.

[Preview desktop](../../assets/infinite-gallery-tunnel-3d/desktop.webp) · [Preview mobile](../../assets/infinite-gallery-tunnel-3d/mobile.webp)

## Chạy local

Từ thư mục gốc của workspace, dùng Node.js 22 và trình duyệt hỗ trợ WebGL 2.

```bash
cd 03-portfolio/source-code/infinite-gallery-tunnel-3d
npm install
npm run dev
```

Mở URL Vite in trong terminal. Nhấn **Press to start** để tăng tốc, di chuột để thay đổi góc nhìn và nhấn **Esc** để quay lại trạng thái chờ. Trên màn hình cảm ứng, chạm để bắt đầu. Parallax tắt khi dùng touch.

Chạy `npm test` để kiểm tra Ring Pool. Chạy `npm run build` để tạo `dist/`, sau đó dùng `npm run preview` để xem bản production. Khi deploy ở đường dẫn con, dùng `npm run build -- --base=/ten-thu-muc/`.

## Thay ảnh

1. Chép file vào [public/images/](public/images/).
2. Sửa các phần tử của `GALLERY_ITEMS` trong [src/data/images.js](src/data/images.js). Ví dụ cho một case study của Khoa

   ```js
   { id: '01', title: 'Case study 01', src: '/images/case-study-01.webp', url: '' }
   ```

3. Dùng `src: ''` để chủ động hiển thị thẻ gradient có số và tiêu đề. Thẻ này cũng xuất hiện trong khi tải và được giữ lại nếu file hỏng hoặc nguồn ngoài chặn CORS. Ảnh thật luôn được crop ở tâm theo `object-fit: cover`.

Click một ảnh sẽ ghi `item` vào console. Để mở case study hoặc gắn video sau này, sửa handler trong `setupRaycaster()` ở [TunnelApp.js](src/scene/TunnelApp.js). Mỗi Mesh có `userData` gồm `item`, `wallIndex`, `colIndex`. Khi thay material cho một ô riêng, lưu ý các ô cùng ảnh và hướng đang dùng chung material.

## Tinh chỉnh

Mở [trang debug mặc định](http://127.0.0.1:5173/?debug=true) hoặc thêm `?debug=true` vào URL Vite. Có thể bật `showGui` trong [src/config.js](src/config.js). Chọn **Copy Config JSON** và thay phần object sau `export const CONFIG =` để lưu thông số.

| Nhóm | Cách dùng |
| --- | --- |
| Structure | Đổi số tường, cột, vòng, bán kính, chiều sâu và khoảng hở. Khi thả thanh kéo, Ring Pool giải phóng geometry và material cũ, giữ lại texture rồi dựng lại các vòng. |
| Motion & camera | Tốc độ tính theo đơn vị cảnh mỗi giây. Chỉnh tốc độ, gia tốc, FOV, Fog và parallax theo thời gian thực. FOV nội suy dần sang giá trị mobile khi viewport dọc. |
| Fog | Đặt `fogNear` nhỏ hơn `fogFar`. Khoảng xa nhất tự giới hạn ở `(ringCount - 1) * ringDepth` để giấu điểm tái chế. Nếu tunnel tối đen, tăng `fogFar`, `ringDepth` hoặc `ringCount`. |

## Các module chính

- [RingPool.js](src/scene/RingPool.js) dựng mặt trong đa giác, đặt các Mesh và đưa vòng đã qua camera về cuối đường hầm.
- [tileShader.js](src/shaders/tileShader.js) tính UV theo tỷ lệ ảnh, chuyển màu sang sRGB và trộn Fog theo độ sâu trong camera space.
- [TunnelApp.js](src/scene/TunnelApp.js) quản lý renderer, camera, Raycaster, resize và vòng lặp. Khi tab bị ẩn hoặc cảnh đứng yên, ứng dụng ngừng yêu cầu frame mới.
- [debugGui.js](src/ui/debugGui.js) chỉ được tải khi bật bảng điều khiển.
- [main.js](src/main.js) khởi tạo ứng dụng và xử lý nút Start, phím Esc và dọn tài nguyên khi Vite thay module.

## Bộ ảnh mẫu

Ảnh minh họa được tạo bằng công cụ ImageGen tích hợp. Hai texture atlas 3 × 3 được tách thành 18 file WebP riêng trong [public/images/](public/images/). Có thể thay từng ảnh độc lập.

<details>
<summary>Prompt gốc của hai bộ ảnh</summary>

**Bộ 1**

```text
Use case: photorealistic-natural
Asset type: ONE square texture atlas, a borderless 3-by-3 grid of NINE square editorial photographs (equal 1:1 cells, exactly three rows, three columns). As high resolution as possible, 2048x2048. No padding, gaps, dividers, white edges, margins, type, lettering or numbers anywhere. Sheets must be trimmed flush to the edges. This is for sampling each tile in 3D. Every picture must be upright. Hard straight seams at exactly one third and two thirds on both axes. Each picture is wholly different but art directed as one exhibition of fine art photography. Every image must occupy one full cell.
Style: a magnetic, youthful, high-end international photography portfolio. Rich, highly legible tonal contrast, beautiful blacks, bold graphic shapes, single-subject compositions with focal point in the middle of each square. Analog 35mm film stills with very slight grain, luminous light, precise detail, high dynamic range. No mockup, no branding, no writing or text, no frames, no filters over the whole sheet, no illustration, no watermarks.
Collection I. The palette shifts BETWEEN photos, from passionate vermilion orange to brilliant sea blue and high contrast black-and-white.
Top row from left: (1) tight fashion portrait of a stylish adult Asian woman in profile with black bob in the wind, sunlight on face, brilliant vermilion red backdrop, black high collar. (2) Giant turquoise ocean wave breaking in direct sun against a crystal deep blue sky, white foaming crest, water level view. (3) High contrast black-and-white aerial closeup of tightly repeated curving sculptural concrete ribs of a contemporary art museum, fluid graphic curve with sharp shadows.
Middle row from left: (4) Very close cropped macro of scarlet orange California poppies seen from beneath against blue sky in sunlight, light shining through delicate petals. (5) Beautiful high contrast black-and-white photo of a single galloping black horse in profile in a dusty pale wind on a light background, slight motion blur. (6) Vogue editorial portrait of a lone adult person in a vivid orange jacket, hood up, standing with their back facing the camera in a hazy cold blue mountain landscape, centered, medium shot.
Bottom row from left: (7) wide cinematic shot of an almost black silhouette of a lone small runner mid-stride across a massive orange sand dune ridge lit by intense evening sun, abstract bright orange sky. (8) majestic snowcapped sharp mountain peak in daylight, dramatic detail, ice whites against deep cobalt sky. (9) head-on macro of a human eye, beautifully framed, eyelashes, hyper detailed high contrast black and white.
```

**Bộ 2**

```text
Use case: photorealistic-natural
Asset type: ONE square texture atlas, a borderless 3-by-3 grid of NINE square editorial photographs (equal 1:1 cells, exactly three rows, three columns). As high resolution as possible, 2048x2048. No padding, gaps, dividers, white edges, margins, type, lettering or numbers anywhere. Sheets must be trimmed flush to the edges. This is for sampling each tile in 3D. Every picture must be upright. Hard straight seams at exactly one third and two thirds on both axes. Each picture is wholly different but art directed as one exhibition of fine art photography. Every image must occupy one full cell.
Style: a magnetic, youthful, high-end international photography portfolio. Rich, highly legible tonal contrast, beautiful blacks, bold graphic shapes, single-subject compositions with focal point in the middle of each square. Analog 35mm film stills with very slight grain, luminous light, precise detail, high dynamic range. No mockup, no branding, no writing or text, no frames, no filters over the whole sheet, no illustration, no watermarks.
Collection II. Color shifts BETWEEN photos, with cobalt blue and fiery red accents amongst high-contrast monochromes.
Top row, left to right: (1) Closeup of a mirrored chrome retro motorcycle helmet on an anonymous adult fashion model in black, against a bright cloudless azur blue sky, panoramic reflections in the visor. (2) Vivid orange-red mid-century classic sports car at speed side-on panning motion blur with a dark forest background and gleaming chrome, close up rear quarter panel. (3) Two small black birds soaring above smooth charcoal dark mountain slopes in morning fog, very graphic black and white landscape, bright mist.
Middle row, left to right: (4) Backlit full figure silhouette of an athletic adult male contemporary dancer suspended in a dramatic leap, billowing black clothing on a pure white cyclorama, stark black and white editorial. (5) tight frame of saturated cobalt blue fabric rippling in the wind, glowing highlights like liquid, fluid fine pleats. (6) Close portrait of a striking young adult Black male model in red wraparound sunglasses lit by glowing deep red light, head tilted up against a fiery orange backdrop, direct side light and heavy black shadows.
Bottom row, left to right: (7) architectural graphic study of a brutalist red-orange building with a single giant circular opening cut into the wall under the light blue sky, stark angular diagonal shadow. (8) dream-like telephoto landscape of a mountainous green island in the sea against layers of distant cliffs in mist and deep teal water. (9) monochrome photograph of a giant breaking ocean wave exploding against black rocks, white spray filling the frame like a sculpture, very dark sky.
```

</details>
