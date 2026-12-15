import * as THREE from 'three';
import gsap from 'gsap';
import {
  diagonalCardVertexShader,
  diagonalCardFragmentShader,
} from './diagonal.shader.js';
import { loadProjectTexture } from './diagonal.textures.js';

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Khởi tạo 3D Diagonal Scroll Card Gallery.
 */
export function createDiagonalCardGallery({
  sectionElement,
  avatarsColumn,
  toastElement,
  config,
  projects,
}) {
  const scene = new THREE.Scene();

  const width = sectionElement.clientWidth || window.innerWidth;
  const height = sectionElement.clientHeight || window.innerHeight;
  const aspect = width / Math.max(height, 1);

  const camera = new THREE.PerspectiveCamera(config.cameraFov, aspect, 0.1, 100);
  let baseCameraZ = computeResponsiveCameraZ(aspect, config);
  camera.position.set(0, 0, baseCameraZ);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  sectionElement.appendChild(renderer.domElement);

  // Quỹ đạo đường cong 3D CatmullRomCurve3
  const controlVectors = config.curvePoints.map(
    (p) => new THREE.Vector3(p.x, p.y, p.z)
  );
  const curve = new THREE.CatmullRomCurve3(controlVectors, false, 'centripetal');
  const curveLength = curve.getLength();
  const tangentStart = curve.getTangentAt(0).clone();
  const tangentEnd = curve.getTangentAt(1).clone();
  const tempPos = new THREE.Vector3();

  function sampleCurveWithExtrapolation(t, target) {
    if (t < 0) {
      curve.getPointAt(0, target);
      target.addScaledVector(tangentStart, t * curveLength);
      return target;
    }
    if (t > 1) {
      curve.getPointAt(1, target);
      target.addScaledVector(tangentEnd, (t - 1) * curveLength);
      return target;
    }
    return curve.getPointAt(t, target);
  }

  // Geometry dùng chung cho toàn bộ card (16:9, chia 32x16 segment để uốn cong mượt)
  const cardGeometry = new THREE.PlaneGeometry(
    config.cardWidth,
    config.cardHeight,
    config.widthSegments,
    config.heightSegments
  );
  const cardAspect = config.cardWidth / config.cardHeight;

  const textureLoader = new THREE.TextureLoader();
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  const cards = projects.map((project, index) => {
    const texture = loadProjectTexture(
      textureLoader,
      maxAnisotropy,
      project,
      index
    );

    const material = new THREE.ShaderMaterial({
      vertexShader: diagonalCardVertexShader,
      fragmentShader: diagonalCardFragmentShader,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTexture: { value: texture },
        uCurveStrength: { value: config.curveStrength },
        uVelocity: { value: 0 },
        uVelocityBendStrength: { value: config.velocityBendStrength },
        uAspect: { value: cardAspect },
        uCornerRadius: { value: config.cornerRadius },
        uBrightness: { value: 1.0 },
        uOpacity: { value: 1.0 },
        uHover: { value: 0.0 },
      },
    });

    const mesh = new THREE.Mesh(cardGeometry, material);
    mesh.userData = { project, index };
    scene.add(mesh);

    return {
      index,
      project,
      mesh,
      material,
      texture,
      currentT: 0,
      hoverAmount: 0,
    };
  });

  // Trạng thái cuộn & quán tính
  let targetProgress = 0;
  let currentProgress = 0;
  let previousActiveIndex = -1;
  let activeIndex = 0;
  let avatarTransitionToken = 0;
  let toastTimer = null;

  // Trạng thái chuột (Parallax & Raycaster)
  const pointerNDC = new THREE.Vector2(0, 0);
  const targetParallax = new THREE.Vector2(0, 0);
  const currentParallax = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  let hasPointerMoved = false;
  let isHoveringCenterCard = false;

  // Khởi tạo avatar ngay cho dự án đầu tiên (không cần chờ fade-out)
  renderAvatarsImmediately(projects[0]?.avatars || []);
  previousActiveIndex = 0;

  function renderAvatarsImmediately(avatars) {
    if (!avatarsColumn) return;
    avatarsColumn.innerHTML = '';
    avatars.slice(0, 4).forEach((avatar) => {
      const img = document.createElement('img');
      img.className = 'avatar-item';
      img.src = avatar.src;
      img.alt = avatar.name || 'Thành viên dự án';
      img.width = 44;
      img.height = 44;
      img.decoding = 'async';
      avatarsColumn.appendChild(img);
    });
  }

  function syncAvatarsForProject(nextIndex) {
    if (!avatarsColumn || nextIndex === previousActiveIndex) return;
    previousActiveIndex = nextIndex;
    avatarTransitionToken += 1;
    const token = avatarTransitionToken;

    const nextAvatars = (projects[nextIndex]?.avatars || []).slice(0, 4);
    const existingItems = avatarsColumn.querySelectorAll('.avatar-item');

    gsap.killTweensOf(existingItems);

    const mountAndReveal = () => {
      if (token !== avatarTransitionToken) return;
      renderAvatarsImmediately(nextAvatars);
      const newItems = avatarsColumn.querySelectorAll('.avatar-item');
      if (newItems.length === 0) return;

      gsap.fromTo(
        newItems,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    };

    if (existingItems.length > 0) {
      gsap.to(existingItems, {
        opacity: 0,
        y: -8,
        duration: 0.16,
        ease: 'power2.in',
        onComplete: mountAndReveal,
      });
    } else {
      mountAndReveal();
    }
  }

  function showToast(project) {
    if (!toastElement) return;
    toastElement.textContent = `${project.title} — ${project.url}`;
    toastElement.classList.add('is-visible');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toastElement.classList.remove('is-visible');
    }, 2600);
  }

  function handlePointerMove(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    pointerNDC.set(nx, ny);
    targetParallax.set(
      nx * config.parallaxAmplitude,
      ny * config.parallaxAmplitude
    );
    hasPointerMoved = true;
  }

  function handlePointerLeave() {
    targetParallax.set(0, 0);
    hasPointerMoved = false;
    isHoveringCenterCard = false;
    renderer.domElement.style.cursor = 'default';
  }

  function handleClick() {
    if (!hasPointerMoved) return;
    const activeCard = cards[activeIndex];
    if (!activeCard || !activeCard.mesh.visible) return;

    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObject(activeCard.mesh, false);
    if (hits.length > 0) {
      const { project } = activeCard;
      console.log('[UXCamp Project Click]', {
        id: project.id,
        title: project.title,
        url: project.url,
        avatars: project.avatars,
      });
      showToast(project);

      if (project.openInNewTab && project.url) {
        window.open(project.url, '_blank', 'noopener,noreferrer');
      }
    }
  }

  function handleResize() {
    const w = sectionElement.clientWidth || window.innerWidth;
    const h = sectionElement.clientHeight || window.innerHeight;
    const nextAspect = w / Math.max(h, 1);

    camera.aspect = nextAspect;
    camera.updateProjectionMatrix();

    baseCameraZ = computeResponsiveCameraZ(nextAspect, config);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
  }

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  sectionElement.addEventListener('pointerleave', handlePointerLeave);
  renderer.domElement.addEventListener('click', handleClick);
  window.addEventListener('resize', handleResize);

  function updateFrame() {
    // 1. Quán tính cuộn (Lerp) & vận tốc cho shader
    currentProgress += (targetProgress - currentProgress) * config.lerpFactor;
    const velocity = targetProgress - currentProgress;

    // 2. Làm mượt camera parallax
    currentParallax.x +=
      (targetParallax.x - currentParallax.x) * config.parallaxLerp;
    currentParallax.y +=
      (targetParallax.y - currentParallax.y) * config.parallaxLerp;
    camera.position.set(currentParallax.x, currentParallax.y, baseCameraZ);
    camera.lookAt(0, 0, 0);

    // 3. Cập nhật vị trí, góc xoay, scale và tìm card ở chính giữa (gần t = 0.5 nhất)
    let closestIndex = 0;
    let minCenterDist = Infinity;
    const totalSteps = Math.max(cards.length - 1, 1);

    for (let i = 0; i < cards.length; i += 1) {
      const card = cards[i];
      const t = 0.5 + (currentProgress * totalSteps - i) * config.cardSpacing;
      card.currentT = t;

      const distToCenter = Math.abs(t - 0.5);
      if (distToCenter < minCenterDist) {
        minCenterDist = distToCenter;
        closestIndex = i;
      }

      const isVisible =
        t >= config.visibleRange.min && t <= config.visibleRange.max;
      card.mesh.visible = isVisible;
      if (!isVisible) continue;

      // Vị trí trên đường cong 3D
      sampleCurveWithExtrapolation(t, tempPos);
      card.mesh.position.copy(tempPos);

      // Góc xoay nội suy mượt về 0 ở chính giữa (t ∈ [0.42, 0.58])
      const diff = t - 0.5;
      const edgeBlend = smoothstep(
        config.centerFlatInner,
        config.centerFlatOuter,
        distToCenter
      );

      const rotZ = config.rotationZMax * edgeBlend;
      const rotY = Math.sign(diff) * config.rotationYMax * edgeBlend;
      const rotX = -Math.sign(diff) * config.rotationXMax * edgeBlend;
      card.mesh.rotation.set(rotX, rotY, rotZ);

      // Tỷ lệ thu nhỏ nhẹ về hai đầu quỹ đạo
      const scale = THREE.MathUtils.lerp(
        config.maxScale,
        config.minScale,
        smoothstep(0.05, 0.5, distToCenter)
      );
      card.mesh.scale.setScalar(scale);

      // Uniforms shader
      const brightness =
        1.0 - config.edgeDimAmount * smoothstep(0.08, 0.55, distToCenter);

      let edgeFade = 1.0;
      if (t < 0.0) {
        edgeFade = 1.0 - smoothstep(0.0, config.visibleRange.min, t);
      } else if (t > 1.0) {
        edgeFade = 1.0 - smoothstep(1.0, config.visibleRange.max, t);
      }

      card.material.uniforms.uVelocity.value = velocity;
      card.material.uniforms.uBrightness.value = brightness;
      card.material.uniforms.uOpacity.value = edgeFade;
    }

    activeIndex = closestIndex;
    syncAvatarsForProject(activeIndex);

    // 4. Raycaster kiểm tra hover trên card đang ở giữa
    const activeCard = cards[activeIndex];
    let nextHovering = false;
    if (hasPointerMoved && activeCard && activeCard.mesh.visible) {
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObject(activeCard.mesh, false);
      nextHovering = hits.length > 0;
    }

    if (nextHovering !== isHoveringCenterCard) {
      isHoveringCenterCard = nextHovering;
      renderer.domElement.style.cursor = isHoveringCenterCard
        ? 'pointer'
        : 'default';
    }

    for (let i = 0; i < cards.length; i += 1) {
      const card = cards[i];
      const targetHover = i === activeIndex && isHoveringCenterCard ? 1 : 0;
      card.hoverAmount += (targetHover - card.hoverAmount) * 0.14;
      card.material.uniforms.uHover.value = card.hoverAmount;
    }

    renderer.render(scene, camera);
  }

  return {
    setTargetProgress(progress) {
      targetProgress = THREE.MathUtils.clamp(progress, 0, 1);
    },
    updateFrame,
    getActiveProject() {
      return projects[activeIndex] || null;
    },
    destroy() {
      window.removeEventListener('pointermove', handlePointerMove);
      sectionElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);
      if (toastTimer) window.clearTimeout(toastTimer);

      cardGeometry.dispose();
      cards.forEach((card) => {
        card.material.dispose();
        card.texture.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

/**
 * Tự động lùi camera theo trục Z trên màn hình hẹp / mobile
 * để card tỷ lệ 16:9 ở tâm không bị tràn chiều ngang.
 */
function computeResponsiveCameraZ(aspect, config) {
  const fovRad = THREE.MathUtils.degToRad(config.cameraFov);
  const halfTan = Math.tan(fovRad / 2);
  const cardZAtCenter = config.curvePoints[1]?.z ?? 0.5;
  const requiredVisibleWidth = config.cardWidth * 1.18;
  const minDistance = requiredVisibleWidth / (2 * halfTan * Math.max(aspect, 0.45));
  return Math.max(config.cameraZ, cardZAtCenter + minDistance);
}
