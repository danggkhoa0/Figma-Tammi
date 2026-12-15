import * as THREE from 'three';

/**
 * Vẽ mockup 16:9 độ phân giải cao (1280×720) ra dataURL để nạp qua THREE.TextureLoader
 * khi dự án chưa gắn ảnh chụp thật.
 */
function buildMockupDataUrl(project, index) {
  const width = 1280;
  const height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const [bgDark, bgMid, accent] = project.palette || [
    '#141418',
    '#27272A',
    '#F59E0B',
  ];

  // Nền gradient chéo
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, bgDark);
  bgGrad.addColorStop(0.58, bgMid);
  bgGrad.addColorStop(1, '#09090B');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Vầng sáng mềm góc trên-phải
  const glow = ctx.createRadialGradient(
    width * 0.78,
    height * 0.22,
    20,
    width * 0.78,
    height * 0.22,
    460
  );
  glow.addColorStop(0, `${accent}55`);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Lưới chấm tinh tế nền UI
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  for (let x = 56; x < width; x += 48) {
    for (let y = 56; y < height; y += 48) {
      ctx.beginPath();
      ctx.arc(x, y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Khung mockup giao diện bên phải
  ctx.save();
  ctx.fillStyle = 'rgba(12, 12, 16, 0.72)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  roundRect(ctx, 640, 96, 568, 528, 24);
  ctx.fill();
  ctx.stroke();

  // Header bar của mockup
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  roundRect(ctx, 668, 124, 512, 46, 12);
  ctx.fill();

  const dots = ['#FF5F56', '#FFBD2E', '#27C93F'];
  dots.forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(694 + idx * 20, 147, 5.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Hero block trong mockup
  const cardGrad = ctx.createLinearGradient(668, 192, 1180, 390);
  cardGrad.addColorStop(0, `${accent}CC`);
  cardGrad.addColorStop(1, `${bgMid}EE`);
  ctx.fillStyle = cardGrad;
  roundRect(ctx, 668, 192, 512, 200, 18);
  ctx.fill();

  // Hai widget card nhỏ phía dưới trong mockup
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  roundRect(ctx, 668, 416, 244, 176, 16);
  ctx.fill();
  roundRect(ctx, 936, 416, 244, 176, 16);
  ctx.fill();

  // Đường biểu đồ trang trí trong widget trái
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(696, 540);
  ctx.bezierCurveTo(745, 520, 775, 458, 825, 488);
  ctx.bezierCurveTo(855, 508, 875, 445, 892, 452);
  ctx.stroke();

  // Thanh progress trong widget phải
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  roundRect(ctx, 964, 458, 188, 14, 7);
  ctx.fill();
  ctx.fillStyle = accent;
  roundRect(ctx, 964, 458, 132, 14, 7);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  roundRect(ctx, 964, 496, 188, 14, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  roundRect(ctx, 964, 496, 98, 14, 7);
  ctx.fill();
  ctx.restore();

  // Số thứ tự & tag góc trên-trái
  ctx.fillStyle = accent;
  ctx.font = '600 22px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(`0${index + 1}`.slice(-2) + `  /  ${project.year}`, 76, 118);

  // Pill category
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  roundRect(ctx, 76, 148, 300, 42, 21);
  ctx.fill();
  ctx.fillStyle = '#F4F4F5';
  ctx.font = '500 18px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(project.tag || 'UXCamp Showcase', 98, 175);

  // Tiêu đề dự án bên trái
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 54px "Plus Jakarta Sans", -apple-system, sans-serif';
  drawWrappedText(ctx, project.title, 76, 305, 510, 66);

  // Mô tả ngắn
  ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
  ctx.font = '400 26px "Plus Jakarta Sans", -apple-system, sans-serif';
  drawWrappedText(ctx, project.subtitle || '', 76, 468, 500, 36);

  // Footer CTA trên card
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.font = '500 19px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText('Click để xem chi tiết dự án →', 76, 608);

  return canvas.toDataURL('image/png');
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }

  if (line) {
    ctx.fillText(line, x, currentY);
  }
}

/**
 * Nạp texture cho danh sách dự án qua THREE.TextureLoader,
 * thiết lập SRGBColorSpace và anisotropy tối đa để chữ & mockup luôn sắc nét khi nghiêng.
 */
export function loadProjectTexture(textureLoader, maxAnisotropy, project, index) {
  const resolvedUrl =
    project.imageUrl && project.imageUrl.trim().length > 0
      ? project.imageUrl
      : buildMockupDataUrl(project, index);

  const texture = textureLoader.load(
    resolvedUrl,
    undefined,
    undefined,
    () => {
      // Fallback sang canvas mockup nếu ảnh ngoài lỗi tải
      const fallbackUrl = buildMockupDataUrl(project, index);
      textureLoader.load(fallbackUrl, (fallbackTex) => {
        fallbackTex.colorSpace = THREE.SRGBColorSpace;
        fallbackTex.anisotropy = maxAnisotropy;
        texture.image = fallbackTex.image;
        texture.needsUpdate = true;
      });
    }
  );

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;

  return texture;
}
