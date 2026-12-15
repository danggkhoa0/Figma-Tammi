# Glass Stack 3D

Hiệu ứng 18 tấm kính phát sáng trên nền Dot Matrix tương tác, dựng bằng Vite, Vanilla JavaScript, Three.js và lil-gui. Kính và nền đều được vẽ bằng shader. Font Geist được đóng gói cùng ứng dụng. Không cần model, texture hay CDN.

[Desktop](../../assets/glowing-glass-stack-3d/desktop.webp) · [Hover](../../assets/glowing-glass-stack-3d/hover.webp) · [Mobile](../../assets/glowing-glass-stack-3d/mobile.webp)

## Chạy local

Đã thử với Node.js 22 và Chrome hỗ trợ WebGL 2. Từ thư mục gốc của workspace, chạy

```bash
cd 03-portfolio/source-code/glowing-glass-stack-3d
npm install
npm run dev
```

Mở [Glass Stack](http://127.0.0.1:5174/) hoặc [bảng debug](http://127.0.0.1:5174/?debug=true). Nếu cổng 5174 đang bận, dùng địa chỉ Vite in trong terminal.

- Rê chuột hoặc kéo ngón tay dọc dải kính để nâng các tấm gần con trỏ. Khi thả tay, kính trở về sóng tự động.
- Chọn một trong bốn màu ở góc dưới trái để đổi cả kính, nền, chấm và màu nhấn UI.
- **Pause motion** tạm dừng sóng và chấm, vẫn cho phép nâng kính. Trình duyệt bật Reduce Motion sẽ bắt đầu ở trạng thái này.
- Nút cạnh **Controls** bật toàn màn hình nếu trình duyệt hỗ trợ.

## Chỉnh hiệu ứng

Mở **Controls** để thêm `?debug=true` vào URL và tải lil-gui. Bấm lại hoặc nhấn Esc để đóng. Đặt `showGui: true` trong [src/config.js](src/config.js) nếu muốn luôn mở khi khởi tạo.

| Nhóm | Thông số |
| --- | --- |
| Palette | Relay Indigo, Cyber Cyan, Emerald Glass, Warm Amber và năm bộ chọn màu. Chỉnh một màu riêng sẽ hiện nhãn Custom. |
| Structure | Số tấm từ 8 đến 30, kích thước, khoảng cách, bo góc và ba góc xoay tính bằng radian. Thả thanh kéo để dựng lại và dọn tài nguyên cũ. |
| Motion & hover | Tốc độ, biên độ và lệch pha của sóng. Tăng `hoverRadius` để nâng nhiều tấm hơn hoặc tăng `hoverSmoothness` để phản hồi nhanh hơn. |
| Glass | Độ sáng viền, độ đục lõi và chế độ hòa trộn `AdditiveBlending` hoặc `NormalBlending`. |
| Dot matrix | Ẩn hiện lưới, mật độ, bán kính chấm theo CSS pixel, độ đậm và tốc độ dao động. |
| Camera | Khoảng cách camera và FOV theo độ trên desktop và mobile. Camera tự giới hạn zoom để giữ kính trong khung khi nâng. |

Để lưu thay đổi, chọn **Copy Config JSON** rồi thay phần object sau `export const CONFIG =` trong [src/config.js](src/config.js). Giữ nguyên `COLOR_PRESETS` để tiếp tục dùng các preset. Các thay đổi trên giao diện chỉ áp dụng cho phiên hiện tại.

## Cấu trúc và tích hợp

- [index.html](index.html), [style.css](src/style.css) và [main.js](src/main.js) chứa UI mẫu Khoa Lab, các nút và phần khởi tạo. Container overlay cho phép sự kiện đi qua tới canvas.
- [GlassStack.js](src/scene/GlassStack.js) quản lý Group, Mesh dùng chung geometry, mặt phẳng bắt chuột và hiệu ứng nâng theo Gaussian. Mỗi Mesh có `userData.index` và uniform `uHover` riêng.
- [glassShader.js](src/shaders/glassShader.js) dùng SDF để tạo bo góc, viền, phản chiếu và quầng sáng.
- [DotMatrixBg.js](src/scene/DotMatrixBg.js) và [dotMatrixShader.js](src/shaders/dotMatrixShader.js) vẽ lưới chấm với Simplex Noise 2D và vignette.
- [SceneApp.js](src/scene/SceneApp.js) quản lý WebGL, pointer, nhịp render và trạng thái tab. [fitCamera.js](src/scene/fitCamera.js) đặt dải kính bên phải ở khổ ngang và phía trên ở khổ dọc. Chỉnh `region` nếu đổi vị trí chữ.
- [debugGui.js](src/ui/debugGui.js) khởi tạo các nhóm tùy chỉnh và xuất JSON.

Để nhúng vào trang khác, truyền canvas có kích thước CSS xác định. Có thể gọi các phương thức sau từ vòng đời component hoặc sự kiện của trang.

```js
import { SceneApp } from './src/scene/SceneApp.js'
import { CONFIG } from './src/config.js'

const app = new SceneApp(document.querySelector('#scene'), { ...CONFIG })
app.setPreset('Cyber Cyan')
app.config.hoverLift = 0.9
app.syncConfig()             // Cập nhật màu, vật liệu, chuyển động, nền và camera
app.config.cardCount = 22
app.rebuild()                // Dùng khi đổi cấu trúc

// Trong callback của ScrollTrigger, truyền self.progress từ 0 đến 1.
// app.setScrollProgress(self.progress)

// Khi tháo component, ngắt sự kiện, hủy animation và dọn tài nguyên.
// app.destroy()
```

Ứng dụng không tự gắn sự kiện cuộn. `destroy()` tự giải phóng WebGL context nếu canvas đã bị gỡ khỏi DOM. Dùng `destroy({ loseContext: true })` nếu bỏ hẳn canvas đang gắn trên trang. Nếu tái sử dụng cùng canvas, giữ `loseContext: false`.

## Kiểm tra

- `npm test` chạy các test về vị trí tấm kính, raycast qua khe, Gaussian, damping 60/120 Hz, preset, Dot Matrix, camera và giải phóng tài nguyên.
- `npm run build` tạo bản production trong `dist/`.
- `npm run preview` chạy bản production trên máy.
