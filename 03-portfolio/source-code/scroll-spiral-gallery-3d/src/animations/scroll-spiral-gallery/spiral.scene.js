import * as THREE from 'three';
import { buildTileEdges, createCurvedCardGeometry } from './spiral.geometry.js';
import { spiralVertexShader, spiralFragmentShader } from './spiral.shader.js';

/**
 * Khởi tạo 3D Spiral Gallery trong container `.hero-stage`
 */
export function createSpiralGallery({ heroSection, stageElement, config, items }) {
  const scene = new THREE.Scene();

  const getStageSize = () => ({
    width: stageElement.clientWidth || window.innerWidth,
    height: stageElement.clientHeight || window.innerHeight,
  });

  const isMobileView = () => window.innerWidth <= config.mobileBreakpoint;

  const { width: initW, height: initH } = getStageSize();
  const camera = new THREE.PerspectiveCamera(
    config.cameraFov,
    initW / initH,
    0.1,
    100
  );
  camera.position.set(
    0,
    0,
    isMobileView() ? config.mobileCameraDepth : config.cameraDepth
  );

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, config.maxPixelRatio)
  );
  renderer.setSize(initW, initH);
  renderer.setClearColor(0x000000, 0);

  stageElement.appendChild(renderer.domElement);

  // Nạp texture kèm cấu hình lọc sắc nét khi nhìn nghiêng
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const textureLoader = new THREE.TextureLoader();
  const activeItems = items.slice(0, config.imageCount);

  const textures = activeItems.map((item) => {
    const texture = textureLoader.load(item.src);
    texture.anisotropy = maxAnisotropy;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    return texture;
  });

  // Dựng tháp ảnh xoắn ốc
  const { edges, totalTiles, angleStep } = buildTileEdges(config);
  const totalHeight = Math.abs(edges[totalTiles].y - edges[0].y);
  const centerOffsetY = totalHeight * 0.5;
  const cameraTravelHalfRange =
    centerOffsetY * config.cameraVerticalAmplitude;

  const spiral = new THREE.Group();
  const cardMeshes = [];

  for (let i = 0; i < totalTiles; i++) {
    const edgeStart = edges[i];
    const edgeEnd = edges[i + 1];
    const itemIndex = i % textures.length;

    const geometry = createCurvedCardGeometry(
      edgeStart,
      edgeEnd,
      angleStep,
      config
    );

    const material = new THREE.ShaderMaterial({
      vertexShader: spiralVertexShader,
      fragmentShader: spiralFragmentShader,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: textures[itemIndex] },
        uCameraPos: { value: camera.position.clone() },
        uHoverHighlight: { value: 0 },
      },
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData = {
      index: i,
      title: activeItems[itemIndex].title,
    };
    cardMeshes.push(mesh);

    const tileGroup = new THREE.Group();
    tileGroup.rotation.y = i * angleStep;
    tileGroup.position.y = edgeStart.y + centerOffsetY;
    tileGroup.add(mesh);

    spiral.add(tileGroup);
  }

  scene.add(spiral);

  // Đặt camera khởi đầu tại đỉnh tháp xoắn ốc
  camera.position.y = cameraTravelHalfRange;

  // Badge vàng chạy theo chuột khi hover (tích hợp Raycaster)
  const hoverBadge = document.createElement('div');
  hoverBadge.className = 'spiral-hover-badge';
  document.body.appendChild(hoverBadge);

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(999, 999);
  const pointerClient = { x: -999, y: -999 };
  const mouseTarget = { x: 0, y: 0 };
  const mouseCurrent = { x: 0, y: 0 };
  let isPointerInsideStage = false;
  let hoveredMesh = null;

  // Trạng thái chuyển động
  let targetCameraY = cameraTravelHalfRange;
  let spinVelocity = 0;
  let lastScrollProgress = 0;

  const updateScrollState = (scrollY, velocity = 0) => {
    const heroTop = heroSection.offsetTop;
    const maxHeroScroll = Math.max(
      1,
      heroSection.offsetHeight - window.innerHeight
    );
    const progress = THREE.MathUtils.clamp(
      (scrollY - heroTop) / maxHeroScroll,
      0,
      1
    );

    lastScrollProgress = progress;
    targetCameraY = THREE.MathUtils.lerp(
      cameraTravelHalfRange,
      -cameraTravelHalfRange,
      progress
    );

    // Cộng xung lực xoay theo vận tốc cuộn khi đang trong hành trình hero
    if (scrollY <= heroTop + maxHeroScroll + 120) {
      spinVelocity += velocity * config.scrollImpulseFactor;
    }
  };

  const hideBadge = () => {
    hoverBadge.classList.remove('is-visible');
    hoveredMesh = null;
    renderer.domElement.style.cursor = 'default';
  };

  const handlePointerMove = (event) => {
    const rect = stageElement.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    isPointerInsideStage = inside;

    if (!inside) {
      mouseTarget.x = 0;
      mouseTarget.y = 0;
      hideBadge();
      return;
    }

    const normX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const normY = -(((event.clientY - rect.top) / rect.height) * 2 - 1);

    pointerNdc.set(normX, normY);
    pointerClient.x = event.clientX;
    pointerClient.y = event.clientY;

    mouseTarget.x = normX;
    mouseTarget.y = normY;
  };

  const handlePointerLeave = () => {
    isPointerInsideStage = false;
    mouseTarget.x = 0;
    mouseTarget.y = 0;
    hideBadge();
  };

  const handleResize = () => {
    const { width, height } = getStageSize();
    camera.aspect = width / height;
    camera.position.z = isMobileView()
      ? config.mobileCameraDepth
      : config.cameraDepth;
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, config.maxPixelRatio)
    );
    renderer.setSize(width, height);

    if (isMobileView()) {
      hideBadge();
    }
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  stageElement.addEventListener('pointerleave', handlePointerLeave);
  window.addEventListener('resize', handleResize);

  let rafId = 0;
  let lastTime = performance.now();

  const updateRaycaster = () => {
    if (
      isMobileView() ||
      !isPointerInsideStage ||
      lastScrollProgress >= 0.995
    ) {
      if (hoveredMesh) hideBadge();
      return;
    }

    raycaster.setFromCamera(pointerNdc, camera);
    const intersects = raycaster.intersectObjects(cardMeshes, false);

    if (intersects.length > 0) {
      const hitMesh = intersects[0].object;
      if (hoveredMesh !== hitMesh) {
        hoveredMesh = hitMesh;
        hoverBadge.textContent = hitMesh.userData.title;
      }

      const badgeWidth = hoverBadge.offsetWidth || 160;
      const offsetX =
        pointerClient.x + badgeWidth + 24 > window.innerWidth
          ? pointerClient.x - badgeWidth - 14
          : pointerClient.x + 16;
      const offsetY = pointerClient.y + 18;

      hoverBadge.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(1)`;
      hoverBadge.classList.add('is-visible');
      renderer.domElement.style.cursor = 'pointer';
    } else if (hoveredMesh) {
      hideBadge();
    }
  };

  const animate = (now) => {
    rafId = requestAnimationFrame(animate);

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const frameScale = dt * 60;
    const lerpFactor = 1 - Math.pow(1 - config.easing, frameScale);

    // 1. Trượt mượt camera dọc theo trục Y
    camera.position.y += (targetCameraY - camera.position.y) * lerpFactor;

    // 2. Xoay nền + quán tính xoay từ cuộn trang
    spiral.rotation.y +=
      (config.baseRotationSpeed + spinVelocity) * frameScale;
    spinVelocity *= Math.pow(config.rotationDecay, frameScale);

    if (Math.abs(spinVelocity) < 0.00001) {
      spinVelocity = 0;
    }

    // 3. Parallax chuột theo trục X và Z (tắt trên mobile)
    if (isMobileView()) {
      spiral.rotation.x += (0 - spiral.rotation.x) * lerpFactor;
      spiral.rotation.z += (0 - spiral.rotation.z) * lerpFactor;
    } else {
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * lerpFactor;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * lerpFactor;

      const targetTiltX = mouseCurrent.y * config.mouseParallaxStrength;
      const targetTiltZ = -mouseCurrent.x * config.mouseParallaxStrength;

      spiral.rotation.x += (targetTiltX - spiral.rotation.x) * lerpFactor;
      spiral.rotation.z += (targetTiltZ - spiral.rotation.z) * lerpFactor;
    }

    // 4. Raycaster nhận diện thẻ hover
    updateRaycaster();

    // 5. Cập nhật uniform vị trí camera & highlight cho GLSL Shader
    for (let i = 0; i < cardMeshes.length; i++) {
      const mesh = cardMeshes[i];
      const uniforms = mesh.material.uniforms;
      uniforms.uCameraPos.value.copy(camera.position);

      const targetHighlight = mesh === hoveredMesh ? 1 : 0;
      uniforms.uHoverHighlight.value +=
        (targetHighlight - uniforms.uHoverHighlight.value) * lerpFactor;
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  const destroy = () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', handlePointerMove);
    stageElement.removeEventListener('pointerleave', handlePointerLeave);
    window.removeEventListener('resize', handleResize);

    cardMeshes.forEach((mesh) => {
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    textures.forEach((tex) => tex.dispose());
    renderer.dispose();
    renderer.domElement.remove();
    hoverBadge.remove();
  };

  return {
    updateScrollState,
    destroy,
  };
}
