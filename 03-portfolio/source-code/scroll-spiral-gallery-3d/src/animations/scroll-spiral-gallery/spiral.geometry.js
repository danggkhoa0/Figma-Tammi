import * as THREE from 'three';

/**
 * Tính trước mảng mép dọc (tileEdges) của tháp xoắn ốc,
 * nội suy bán kính nhỏ dần từ trên xuống dưới theo tiến độ (progress).
 */
export function buildTileEdges(config) {
  const totalTiles = Math.round(config.cardsPerTurn * config.totalTurns);
  const angleStep = (Math.PI * 2) / config.cardsPerTurn;
  const edges = [];

  let currentY = 0;

  for (let i = 0; i <= totalTiles; i++) {
    const progress = i / totalTiles;
    const radius = THREE.MathUtils.lerp(
      config.topRadius,
      config.bottomRadius,
      progress
    );
    const arcWidth = radius * angleStep * (1 + config.overlap);
    const height = arcWidth * config.cardHeightRatio;
    const stepY = (height + config.rowSpacing) / config.cardsPerTurn;

    edges.push({
      progress,
      radius,
      arcWidth,
      height,
      y: currentY,
    });

    currentY -= stepY;
  }

  return { edges, totalTiles, angleStep };
}

/**
 * Tạo BufferGeometry thủ công cho từng thẻ ảnh:
 * uốn cong theo cung tròn (sin/cos) và nghiêng nhẹ theo độ dốc tự nhiên (slope).
 */
export function createCurvedCardGeometry(edgeStart, edgeEnd, angleStep, config) {
  const cols = config.curveSegments;
  const rows = Math.max(4, Math.round(config.curveSegments * 0.5));
  const angleSpan = angleStep * (1 + config.overlap);
  const slopeY = edgeEnd.y - edgeStart.y;

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= rows; iy++) {
    const v = iy / rows;
    for (let ix = 0; ix <= cols; ix++) {
      const u = ix / cols;

      const radius = THREE.MathUtils.lerp(edgeStart.radius, edgeEnd.radius, u);
      const height = THREE.MathUtils.lerp(edgeStart.height, edgeEnd.height, u);
      const theta = (u - 0.5) * angleSpan;

      const x = radius * Math.sin(theta);
      const z = radius * Math.cos(theta);
      const y = (v - 0.5) * height + (u - 0.5) * slopeY;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const rowStride = cols + 1;
  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const a = iy * rowStride + ix;
      const b = a + 1;
      const c = a + rowStride + 1;
      const d = a + rowStride;

      indices.push(a, b, c);
      indices.push(a, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}
