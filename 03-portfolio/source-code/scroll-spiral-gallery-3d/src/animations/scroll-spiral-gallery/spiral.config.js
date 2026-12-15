/**
 * Cấu hình tập trung cho 3D Scroll-Driven Spiral Image Gallery.
 * Tách riêng thông số cấu trúc hình học và thông số chuyển động / tương tác
 * để dễ nhân bản và tạo các phiên bản biến thể (variants) khác nhau.
 */
export const SPIRAL_CONFIG = {
  // --- Thông số cấu trúc tháp xoắn ốc ---
  imageCount: 8, // Số ảnh gốc (lặp theo phép chia lấy dư %)
  cardsPerTurn: 12, // Số thẻ ảnh trên 1 vòng xoay
  totalTurns: 4.5, // Tổng số vòng xoắn
  topRadius: 4.4, // Bán kính vòng trên cùng
  bottomRadius: 1.85, // Bán kính vòng dưới cùng (thu nhỏ dần về đáy)
  cardHeightRatio: 1.28, // Tỷ lệ chiều cao / độ rộng cung tròn của mỗi thẻ
  curveSegments: 16, // Số segment uốn cong theo cung tròn
  rowSpacing: 0.42, // Khoảng cách dọc giữa các hàng/vòng
  overlap: -0.06, // Độ chồng mí ngang (dương: chồng mí, âm: khe hở nhẹ)

  // --- Thông số camera & chuyển động ---
  cameraDepth: 9.8, // Độ sâu camera trên desktop
  mobileCameraDepth: 12.6, // Độ sâu camera trên mobile
  mobileBreakpoint: 768, // Ngưỡng responsive mobile (px)
  cameraFov: 42, // Góc nhìn camera (độ)
  easing: 0.08, // Độ mượt nội suy (lerp) cho camera & parallax
  baseRotationSpeed: 0.0022, // Tốc độ tự xoay nền quanh trục Y
  scrollImpulseFactor: 0.00055, // Hệ số xung lực xoay cộng thêm từ vận tốc cuộn
  rotationDecay: 0.94, // Hệ số giảm tốc quán tính xoay (0..1)
  cameraVerticalAmplitude: 0.92, // Biên độ di chuyển dọc của camera theo chiều cao tháp
  mouseParallaxStrength: 0.14, // Độ mạnh nghiêng tháp theo con trỏ chuột (radian)
  maxPixelRatio: 2, // Giới hạn DPR để tối ưu hiệu năng WebGL
};

/**
 * Danh sách ảnh local trong public/images/ kèm tên dự án cho Raycaster hover badge.
 */
export const GALLERY_ITEMS = [
  { src: '/images/work-01.png', title: '01 / TAMMI DESIGN SYSTEM' },
  { src: '/images/work-02.png', title: '02 / KINETIC TYPE LAB' },
  { src: '/images/work-03.png', title: '03 / MONOLITH ARCHIVE' },
  { src: '/images/work-04.png', title: '04 / NORDIC EDITORIAL' },
  { src: '/images/work-05.png', title: '05 / BOTANICA BRANDING' },
  { src: '/images/work-06.png', title: '06 / SOLARIS MOTION' },
  { src: '/images/work-07.png', title: '07 / SPATIAL INTERFACE' },
  { src: '/images/work-08.png', title: '08 / STUDIO FOLIO 26' },
];
