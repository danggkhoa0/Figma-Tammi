import { buildShaderSources, CONFIG_UNIFORMS } from './shaders/fluidLight.js';
import { debounce, frameLerp, normalizePointer } from './utils.js';

/**
 * Nền WebGL full-screen: dải ánh sáng lỏng + spotlight bám chuột.
 * WebGL2 nếu có, tự rơi về WebGL1. Không phụ thuộc thư viện.
 */
export class FluidLightBackground {
  constructor({ canvas, container, config }) {
    this.canvas = canvas;
    this.container = container;
    this.config = { ...config };

    this.gl = null;
    this.isWebGL2 = false;
    this.program = null;
    this.buffer = null;
    this.uniforms = {};

    this.time = 0;
    this.lastNow = 0;
    this.rafId = 0;
    this.running = false;

    this.pageVisible = !document.hidden;
    this.inView = true;

    this.targetMouse = { x: 0.5, y: 0.5 };
    this.currentMouse = { x: 0.5, y: 0.5 };
    this.pointerInside = false;
    this.mouseActive = 0;
    this.containerRect = container.getBoundingClientRect();

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.onFrame = null; // hook tuỳ chọn (debug FPS)

    this.tick = this.tick.bind(this);
  }

  /** @returns {boolean} false nếu trình duyệt không hỗ trợ WebGL. */
  init() {
    const attrs = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    };

    let gl = this.canvas.getContext('webgl2', attrs);
    this.isWebGL2 = Boolean(gl);
    if (!gl) gl = this.canvas.getContext('webgl', attrs) || this.canvas.getContext('experimental-webgl', attrs);
    if (!gl) return false;
    this.gl = gl;

    if (!this.createProgram()) return false;
    this.bindEvents();
    this.resize();
    this.updateRunning();
    return true;
  }

  // ---------------------------------------------------------------------------
  // GL setup
  // ---------------------------------------------------------------------------
  createProgram() {
    const { gl } = this;
    const { vertex, fragment } = buildShaderSources(this.isWebGL2);

    const vs = this.compile(gl.VERTEX_SHADER, vertex);
    const fs = this.compile(gl.FRAGMENT_SHADER, fragment);
    if (!vs || !fs) return false;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, 'aPosition');
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[FluidLight] Link error:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return false;
    }
    this.program = program;

    // Full-screen triangle.
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.useProgram(program);
    const names = ['uTime', 'uResolution', 'uMouse', 'uMouseActive', ...Object.values(CONFIG_UNIFORMS)];
    this.uniforms = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
    this.applyConfigUniforms();
    return true;
  }

  compile(type, source) {
    const { gl } = this;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('[FluidLight] Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  applyConfigUniforms() {
    const { gl, uniforms, config } = this;
    if (!gl || !this.program) return;
    for (const [key, name] of Object.entries(CONFIG_UNIFORMS)) {
      let value = config[key];
      if (key === 'speed' && this.reducedMotion.matches) value *= config.reducedMotionSpeed;
      gl.uniform1f(uniforms[name], value);
    }
  }

  /** Cập nhật CONFIG lúc runtime (debug GUI / console). */
  setConfig(partial) {
    const prevScale = this.config.renderScale;
    const prevDpr = this.config.maxDpr;
    Object.assign(this.config, partial);
    this.applyConfigUniforms();
    if (this.config.renderScale !== prevScale || this.config.maxDpr !== prevDpr) this.resize();
  }

  // ---------------------------------------------------------------------------
  // Sizing
  // ---------------------------------------------------------------------------
  resize() {
    const { gl, canvas, config } = this;
    if (!gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, config.maxDpr) * config.renderScale;
    const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.uniform2f(this.uniforms.uResolution, width, height);
    this.containerRect = this.container.getBoundingClientRect();
    if (!this.running) this.render(); // giữ khung hình đúng kích thước khi đang tạm dừng
  }

  // ---------------------------------------------------------------------------
  // Events
  // ---------------------------------------------------------------------------
  bindEvents() {
    this.handlers = {
      resize: debounce(() => this.resize(), 120),
      scroll: () => {
        this.containerRect = this.container.getBoundingClientRect();
      },
      pointermove: (e) => this.handlePointer(e),
      pointerdown: (e) => this.handlePointer(e),
      pointerup: (e) => {
        if (e.pointerType === 'touch') this.pointerInside = false;
      },
      pointercancel: () => {
        this.pointerInside = false;
      },
      mouseout: (e) => {
        if (!e.relatedTarget) this.pointerInside = false; // chuột rời cửa sổ
      },
      blur: () => {
        this.pointerInside = false;
      },
      visibility: () => {
        this.pageVisible = !document.hidden;
        this.updateRunning();
      },
      motion: () => this.applyConfigUniforms(),
      contextlost: (e) => {
        e.preventDefault();
        this.program = null;
        this.stop();
      },
      contextrestored: () => {
        if (this.createProgram()) {
          this.resize();
          this.updateRunning();
        }
      },
    };

    const h = this.handlers;
    window.addEventListener('resize', h.resize);
    window.addEventListener('scroll', h.scroll, { passive: true });
    window.addEventListener('pointermove', h.pointermove, { passive: true });
    window.addEventListener('pointerdown', h.pointerdown, { passive: true });
    window.addEventListener('pointerup', h.pointerup, { passive: true });
    window.addEventListener('pointercancel', h.pointercancel, { passive: true });
    window.addEventListener('mouseout', h.mouseout);
    window.addEventListener('blur', h.blur);
    document.addEventListener('visibilitychange', h.visibility);
    this.reducedMotion.addEventListener('change', h.motion);
    this.canvas.addEventListener('webglcontextlost', h.contextlost);
    this.canvas.addEventListener('webglcontextrestored', h.contextrestored);

    this.observer = new IntersectionObserver(
      ([entry]) => {
        this.inView = entry.isIntersecting;
        this.containerRect = this.container.getBoundingClientRect();
        this.updateRunning();
      },
      { threshold: 0 },
    );
    this.observer.observe(this.container);
  }

  handlePointer(e) {
    const { x, y, inside } = normalizePointer(e.clientX, e.clientY, this.containerRect);
    this.targetMouse.x = x;
    this.targetMouse.y = y;
    // Lần đầu vào trang: đặt quầng sáng ngay tại con trỏ rồi fade-in, không trượt từ tâm.
    if (inside && this.mouseActive < 0.02) {
      this.currentMouse.x = x;
      this.currentMouse.y = y;
    }
    this.pointerInside = inside;
  }

  // ---------------------------------------------------------------------------
  // Loop
  // ---------------------------------------------------------------------------
  updateRunning() {
    const shouldRun = this.pageVisible && this.inView && Boolean(this.program);
    if (shouldRun && !this.running) this.start();
    else if (!shouldRun && this.running) this.stop();
  }

  start() {
    this.running = true;
    this.lastNow = performance.now(); // bỏ qua khoảng thời gian bị tạm dừng → không giật
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  tick(now) {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.tick);

    const dt = Math.min(Math.max((now - this.lastNow) / 1000, 0), 0.1);
    this.lastNow = now;
    this.time += dt;

    const { config } = this;
    const k = frameLerp(config.mouseLerp, dt);
    this.currentMouse.x += (this.targetMouse.x - this.currentMouse.x) * k;
    this.currentMouse.y += (this.targetMouse.y - this.currentMouse.y) * k;

    const activeTarget = this.pointerInside ? 1 : 0;
    this.mouseActive += (activeTarget - this.mouseActive) * frameLerp(config.activeLerp, dt);

    this.render();
    if (this.onFrame) this.onFrame(dt);
  }

  render() {
    const { gl, uniforms } = this;
    if (!gl || !this.program) return;
    gl.uniform1f(uniforms.uTime, this.time);
    gl.uniform2f(uniforms.uMouse, this.currentMouse.x, this.currentMouse.y);
    gl.uniform1f(uniforms.uMouseActive, this.mouseActive);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    this.stop();
    const h = this.handlers;
    if (h) {
      window.removeEventListener('resize', h.resize);
      window.removeEventListener('scroll', h.scroll);
      window.removeEventListener('pointermove', h.pointermove);
      window.removeEventListener('pointerdown', h.pointerdown);
      window.removeEventListener('pointerup', h.pointerup);
      window.removeEventListener('pointercancel', h.pointercancel);
      window.removeEventListener('mouseout', h.mouseout);
      window.removeEventListener('blur', h.blur);
      document.removeEventListener('visibilitychange', h.visibility);
      this.reducedMotion.removeEventListener('change', h.motion);
      this.canvas.removeEventListener('webglcontextlost', h.contextlost);
      this.canvas.removeEventListener('webglcontextrestored', h.contextrestored);
    }
    this.observer?.disconnect();
    if (this.gl) {
      this.gl.deleteBuffer(this.buffer);
      this.gl.deleteProgram(this.program);
    }
    this.program = null;
  }
}
