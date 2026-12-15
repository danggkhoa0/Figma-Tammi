/**
 * Chuyển hệ số lerp "mỗi frame @60fps" sang hệ số độc lập frame-rate.
 * Ở 60fps (dt = 1/60) kết quả đúng bằng `factor`; ở 120fps mỗi bước nhỏ hơn
 * nhưng tổng quãng đường mỗi giây giữ nguyên.
 */
export function frameLerp(factor, dt) {
  const f = Math.min(Math.max(factor, 0), 1);
  if (f === 1) return 1;
  return 1 - Math.pow(1 - f, dt * 60);
}

/**
 * Chuẩn hoá toạ độ con trỏ theo khung chứa sang [0, 1], lật trục Y cho khớp WebGL.
 * Trả về `inside` để biết con trỏ có nằm trong khung không.
 */
export function normalizePointer(clientX, clientY, rect) {
  const x = (clientX - rect.left) / rect.width;
  const y = 1 - (clientY - rect.top) / rect.height;
  return { x, y, inside: x >= 0 && x <= 1 && y >= 0 && y <= 1 };
}

export function debounce(fn, wait) {
  let id = 0;
  return (...args) => {
    clearTimeout(id);
    id = setTimeout(() => fn(...args), wait);
  };
}
