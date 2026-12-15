import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import './style.css';
import {
  CONFIG,
  PROJECTS,
} from './animations/diagonal-card-gallery/diagonal.config.js';
import { createDiagonalCardGallery } from './animations/diagonal-card-gallery/diagonal.scene.js';

gsap.registerPlugin(ScrollTrigger);

const projectsSection = document.getElementById('projects-section');
const avatarsColumn = document.getElementById('avatars-column');
const toastElement = document.getElementById('project-toast');

const gallery = createDiagonalCardGallery({
  sectionElement: projectsSection,
  avatarsColumn,
  toastElement,
  config: CONFIG,
  projects: PROJECTS,
});

// Khởi tạo Lenis smooth scroll và đồng bộ với GSAP ScrollTrigger
const lenis = new Lenis({
  lerp: 0.085,
  smoothWheel: true,
});

lenis.on('scroll', ScrollTrigger.update);

// Ghim cố định .projects-section và ánh xạ tiến độ cuộn dọc sang targetProgress
ScrollTrigger.create({
  trigger: projectsSection,
  start: 'top top',
  end: () => `+=${PROJECTS.length * CONFIG.scrollPerCard}`,
  pin: true,
  anticipatePin: 1,
  onUpdate: (self) => {
    gallery.setTargetProgress(self.progress);
  },
});

// Vòng lặp requestAnimationFrame thống nhất: Lenis + Quán tính Card 3D + Render Three.js
let rafId = 0;
function animate(time) {
  lenis.raf(time);
  gallery.updateFrame();
  rafId = window.requestAnimationFrame(animate);
}

rafId = window.requestAnimationFrame(animate);

window.addEventListener('beforeunload', () => {
  window.cancelAnimationFrame(rafId);
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  lenis.destroy();
  gallery.destroy();
});
