# 3D Diagonal Scroll Card Gallery

Section full-screen nền đen hiển thị chuỗi thẻ dự án 3D (tỷ lệ 16:9, bo góc SDF) bay theo đường chéo cong từ dưới-trái → chính giữa → thoát ra trên-phải khi cuộn trang, đồng bộ cột avatar thành viên bên trái (1–4 ảnh).

## Chạy nhanh

```bash
cd 03-portfolio/source-code/diagonal-scroll-card-gallery-3d
npm install
npm run dev
```

## Cấu trúc module

```text
src/
├── main.js                                           # Khởi tạo Lenis, GSAP ScrollTrigger (pin: true) & rAF loop
├── style.css                                         # .projects-section 100vw × 100vh #000000 & lớp UI Overlay
└── animations/
    └── diagonal-card-gallery/
        ├── diagonal.config.js                        # Object CONFIG tinh chỉnh nhanh & mảng PROJECTS (8 dự án)
        ├── diagonal.textures.js                      # Tạo mockup 16:9 & nạp texture qua THREE.TextureLoader
        ├── diagonal.shader.js                        # Vertex + Fragment GLSL Shader (uCurveStrength, uVelocity, SDF)
        └── diagonal.scene.js                         # Scene, CatmullRomCurve3, Transform, Avatar Sync, Raycaster & Resize
```

## Tinh chỉnh nhanh trong `CONFIG` (`src/animations/diagonal-card-gallery/diagonal.config.js`)

| Thông số | Ý nghĩa |
| :--- | :--- |
| `curvePoints` | 3 điểm quỹ đạo `CatmullRomCurve3` (dưới-trái, tâm, trên-phải) |
| `cardSpacing` | Khoảng cách theo thang `t` giữa các thẻ liên tiếp (`0.32`) |
| `rotationYMax` / `rotationZMax` | Biên độ xoay Y/Z tối đa ở 2 đầu quỹ đạo (`0.35` / `0.25` rad) |
| `lerpFactor` | Độ mượt quán tính khi cuộn (`0.08`) |
| `curveStrength` | Độ cong lồi bề mặt thẻ theo phương ngang (`0.18`) |
| `scrollPerCard` | Quãng đường cuộn tính bằng px cho mỗi thẻ (`600`) |
