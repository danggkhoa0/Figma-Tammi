// ============================================================================
// CONFIG — tinh chỉnh nhanh. Thêm `?debug=true` vào URL để chỉnh trực tiếp bằng GUI.
// ============================================================================
const CONFIG = {
  speed: 0.35,              // tốc độ chảy của ánh sáng
  glowIntensity: 0.95,      // độ sáng tổng của dải sáng
  spotlightRadius: 0.09,    // độ rộng quầng sáng chuột (0.06 – 0.12)
  spotlightIntensity: 0.35, // độ sáng quầng chuột
  mouseLerp: 0.06,          // độ trễ bám chuột (nhỏ = trễ nhiều, mượt hơn)

  // --- Nâng cao ---
  activeLerp: 0.05,         // tốc độ fade spotlight khi chuột vào/ra
  mouseForce: 0.1,          // lực đẩy dải sáng quanh chuột
  mouseSwirl: 0.035,        // lực xoáy tiếp tuyến quanh chuột
  noiseScale: 0.85,         // mật độ dải sáng (lớn = nhiều sợi, nhỏ hơn)
  warpStrength: 1.65,       // độ uốn lượn của domain warping
  strandIntensity: 0.35,    // độ sáng 2 sợi phụ song song (nếp lụa)
  strandOffset: 0.12,       // khoảng cách giữa sợi chính và 2 sợi phụ
  lineSharpness: 2.6,       // độ mảnh của sợi — lớn = mảnh hơn, nền đen nhiều hơn
  densityMask: 0.8,         // 0 = phủ đều, 1 = có mảng đen lớn xen kẽ dải sáng
  blackPoint: 0.16,         // ngưỡng cắt tối — tăng để nền đen sâu hơn
  maxDpr: 2,                // trần devicePixelRatio
  renderScale: 1,           // giảm (0.5 – 0.75) nếu GPU yếu
  reducedMotionSpeed: 0.3,  // hệ số tốc độ khi bật prefers-reduced-motion
};

import './style.css';
import { FluidLightBackground } from './FluidLightBackground.js';

const container = document.querySelector('.hero-section');
const canvas = container.querySelector('.shader-bg');

const background = new FluidLightBackground({ canvas, container, config: CONFIG });

if (!background.init()) {
  container.classList.add('no-webgl');
  console.warn('[FluidLight] WebGL không khả dụng — dùng nền gradient tĩnh.');
} else if (new URLSearchParams(window.location.search).has('debug')) {
  setupDebug(background);
}

async function setupDebug(bg) {
  const { default: GUI } = await import('lil-gui');
  const gui = new GUI({ title: 'Fluid Light' });
  const cfg = bg.config;
  const update = () => bg.setConfig({});

  const fps = { value: 0 };
  let frames = 0;
  let acc = 0;
  bg.onFrame = (dt) => {
    frames += 1;
    acc += dt;
    if (acc >= 0.5) {
      fps.value = Math.round(frames / acc);
      frames = 0;
      acc = 0;
    }
  };
  gui.add(fps, 'value').name('FPS').listen().disable();

  const main = gui.addFolder('Chính');
  main.add(cfg, 'speed', 0, 2, 0.01).onChange(update);
  main.add(cfg, 'glowIntensity', 0, 2, 0.01).onChange(update);
  main.add(cfg, 'spotlightRadius', 0.01, 0.4, 0.005).onChange(update);
  main.add(cfg, 'spotlightIntensity', 0, 1.5, 0.01).onChange(update);
  main.add(cfg, 'mouseLerp', 0.01, 1, 0.01);

  const adv = gui.addFolder('Nâng cao');
  adv.add(cfg, 'activeLerp', 0.01, 1, 0.01);
  adv.add(cfg, 'mouseForce', 0, 0.5, 0.005).onChange(update);
  adv.add(cfg, 'mouseSwirl', 0, 0.5, 0.005).onChange(update);
  adv.add(cfg, 'noiseScale', 0.3, 4, 0.01).onChange(update);
  adv.add(cfg, 'warpStrength', 0, 4, 0.01).onChange(update);
  adv.add(cfg, 'strandIntensity', 0, 1, 0.01).onChange(update);
  adv.add(cfg, 'strandOffset', 0, 0.5, 0.005).onChange(update);
  adv.add(cfg, 'lineSharpness', 0.5, 6, 0.05).onChange(update);
  adv.add(cfg, 'densityMask', 0, 1, 0.01).onChange(update);
  adv.add(cfg, 'blackPoint', 0, 0.5, 0.005).onChange(update);
  adv.add(cfg, 'maxDpr', 0.5, 3, 0.25).onChange(update);
  adv.add(cfg, 'renderScale', 0.25, 1, 0.05).onChange(update);
  adv.close();

  gui.add(
    {
      copy: async () => {
        const json = JSON.stringify(cfg, null, 2);
        try {
          await navigator.clipboard.writeText(json);
        } catch {
          console.log(json);
        }
      },
    },
    'copy',
  ).name('Copy CONFIG JSON');

  window.fluidLight = bg; // chỉnh nhanh từ console: fluidLight.setConfig({ speed: 0.6 })
}
