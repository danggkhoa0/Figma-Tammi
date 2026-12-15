# Scroll Spiral Gallery 3D

Bản chuẩn tham chiếu cho hiệu ứng **3D Scroll-Driven Spiral Image Gallery** (Vite + Three.js + Lenis + Custom GLSL Shader). Dùng làm template gốc để nhân bản hoặc biến tấu thành các phiên bản animation khác trong `03-portfolio/source-code/`.

## Chạy nhanh

```bash
cd 03-portfolio/source-code/scroll-spiral-gallery-3d
npm install
npm run dev
```

## Cấu trúc module animation

```text
src/
├── main.js                                      # Khởi tạo Lenis và kết nối scroll -> 3D gallery
├── style.css                                    # Layout .hero / .about, typography & hover badge
└── animations/
    └── scroll-spiral-gallery/
        ├── spiral.config.js                     # Toàn bộ thông số hình học, chuyển động & danh sách ảnh
        ├── spiral.geometry.js                   # Tính tileEdges & dựng BufferGeometry thẻ uốn cong + slope
        ├── spiral.shader.js                     # Vertex + Fragment GLSL Shader tạo sáng/tối nổi khối
        └── spiral.scene.js                      # Scene, Camera, Renderer, TextureLoader, Raycaster & animate()
```

## Gợi ý biến tấu nhanh cho các version sau (chỉnh trong `spiral.config.js`)

| Mục tiêu biến thể | Thông số cần chỉnh |
| :--- | :--- |
| Tháp đảo ngược (đỉnh nhỏ, đáy phình to) | Đổi `topRadius: 1.85`, `bottomRadius: 4.4` |
| Hình trụ xoắn đều | Đặt `topRadius === bottomRadius` |
| Xoắn dày / nhiều tầng hơn | Tăng `totalTurns` hoặc giảm `rowSpacing` |
| Đảo chiều tự xoay | Đặt `baseRotationSpeed` âm (vd `-0.0022`) |
| Nghiêng mạnh hơn khi rê chuột | Tăng `mouseParallaxStrength` (vd `0.24`) |
| Thay bộ ảnh dự án | Thay ảnh trong `public/images/` và cập nhật `GALLERY_ITEMS` |
