import Lenis from 'lenis';
import './style.css';
import {
  SPIRAL_CONFIG,
  GALLERY_ITEMS,
} from './animations/scroll-spiral-gallery/spiral.config.js';
import { createSpiralGallery } from './animations/scroll-spiral-gallery/spiral.scene.js';

const heroSection = document.getElementById('hero');
const heroStage = document.getElementById('hero-stage');
const scrollCue = document.querySelector('.scroll-cue');

const gallery = createSpiralGallery({
  heroSection,
  stageElement: heroStage,
  config: SPIRAL_CONFIG,
  items: GALLERY_ITEMS,
});

// Khởi tạo Lenis với autoRaf: true và lắng nghe vận tốc cuộn (velocity)
const lenis = new Lenis({
  autoRaf: true,
  lerp: 0.085,
  smoothWheel: true,
});

lenis.on('scroll', ({ scroll, velocity }) => {
  gallery.updateScrollState(scroll, velocity);

  if (scrollCue) {
    scrollCue.classList.toggle('is-hidden', scroll > 24);
  }
});

// Đồng bộ vị trí cuộn ban đầu khi tải lại trang giữa chừng
gallery.updateScrollState(window.scrollY, 0);
