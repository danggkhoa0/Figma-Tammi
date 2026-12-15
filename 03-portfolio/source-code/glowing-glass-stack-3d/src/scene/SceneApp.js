import {
  Clock, Color, MathUtils, PerspectiveCamera, Raycaster, Scene, Vector2, WebGLRenderer,
} from 'three'
import { COLOR_PRESETS, CONFIG } from '../config.js'
import { DotMatrixBg } from './DotMatrixBg.js'
import { GlassStack } from './GlassStack.js'
import { fitCamera } from './fitCamera.js'

export class SceneApp extends EventTarget {
  constructor(canvas, config = CONFIG) {
    super()
    this.canvas = canvas
    this.config = config
    this.events = new AbortController()
    this.scene = new Scene()
    this.scene.background = new Color(config.bgColor)
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false })
    this.camera = new PerspectiveCamera(config.fovDesktop, 1, 0.1, 120)
    this.background = new DotMatrixBg(this.scene, config)
    this.stack = new GlassStack(this.scene, config)
    this.raycaster = new Raycaster()
    this.pointer = new Vector2()
    this.hoverZ = null
    this.progress = 0
    this.clock = new Clock(false)
    this.elapsed = 0
    this.paused = matchMedia('(prefers-reduced-motion: reduce)').matches

    const { signal } = this.events
    canvas.addEventListener('pointermove', this.onPointer, { signal })
    canvas.addEventListener('pointerdown', this.onPointer, { signal })
    canvas.addEventListener('pointerup', event => {
      if (event.pointerType !== 'mouse') this.clearPointer()
    }, { signal })
    canvas.addEventListener('pointercancel', this.clearPointer, { signal })
    canvas.addEventListener('pointerleave', this.clearPointer, { signal })
    window.addEventListener('blur', this.clearPointer, { signal })
    window.addEventListener('resize', this.resize, { signal })
    document.addEventListener('visibilitychange', this.onVisibilityChange, { signal })
    this.observer = new ResizeObserver(this.resize)
    this.observer.observe(canvas)
    this.resize()
    this.onVisibilityChange()
  }

  resize = () => {
    const width = this.canvas.clientWidth || 1
    const height = this.canvas.clientHeight || 1
    const pixelRatio = Math.min(window.devicePixelRatio, 2)
    if (width === this.width && height === this.height && pixelRatio === this.renderer.getPixelRatio()) return
    this.width = width
    this.height = height
    this.renderer.setPixelRatio(pixelRatio)
    this.renderer.setSize(this.width, this.height, false)
    this.background.resize(this.width, this.height)
    this.frameStack()
  }

  frameStack() {
    fitCamera(this.camera, this.stack, this.width, this.height)
    if (this.pointerActive) this.pick()
    this.requestFrame()
  }

  onPointer = event => {
    const rect = this.canvas.getBoundingClientRect()
    this.pointer.set(
      2 * (event.clientX - rect.left) / rect.width - 1,
      1 - 2 * (event.clientY - rect.top) / rect.height,
    )
    this.pointerActive = true
    this.pick()
    this.requestFrame()
  }

  pick() {
    const { group, raycastPlane, length } = this.stack
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const [hit] = this.raycaster.intersectObject(raycastPlane, false)
    this.hoverZ = hit
      ? MathUtils.clamp(group.worldToLocal(hit.point).z, -length / 2, length / 2)
      : null
  }

  clearPointer = () => {
    this.pointerActive = false
    this.hoverZ = null
    this.requestFrame()
  }

  onVisibilityChange = () => {
    cancelAnimationFrame(this.frame)
    this.frame = null
    if (document.hidden) {
      this.clearPointer()
      this.clock.stop()
    } else {
      this.requestFrame()
    }
  }

  setPaused(paused) {
    this.paused = paused
    this.requestFrame()
  }

  requestFrame() {
    if (this.frame != null || document.hidden || this.events.signal.aborted) return
    this.clock.start()
    this.frame = requestAnimationFrame(this.animate)
  }

  animate = () => {
    const delta = Math.min(this.clock.getDelta(), 0.05)
    if (!this.paused) {
      this.elapsed += delta
      this.background.update(delta)
    }
    // Only passive motion is paused. The glass still responds to a gesture.
    const settling = this.stack.update(delta, this.elapsed, this.hoverZ)
    this.renderer.render(this.scene, this.camera)
    this.frame = !this.paused || settling ? requestAnimationFrame(this.animate) : null
  }

  setPreset(name) {
    if (!Object.hasOwn(COLOR_PRESETS, name)) return
    Object.assign(this.config, COLOR_PRESETS[name], { preset: name })
    this.syncConfig()
  }

  syncConfig() {
    this.scene.background.set(this.config.bgColor)
    this.background.syncConfig()
    this.stack.syncConfig()
    this.frameStack()
    this.dispatchEvent(new Event('palettechange'))
  }

  rebuild() {
    this.stack.rebuild()
    this.setScrollProgress(this.progress)
  }

  // No scroll listener is attached. Call this method from the host page.
  setScrollProgress(progress) {
    this.progress = MathUtils.clamp(progress, 0, 1)
    this.stack.setScrollProgress(this.progress)
    this.frameStack()
  }

  destroy({ loseContext = !this.canvas.isConnected } = {}) {
    if (this.events.signal.aborted) return
    this.events.abort()
    this.observer.disconnect()
    cancelAnimationFrame(this.frame)
    this.clock.stop()
    this.stack.dispose()
    this.background.dispose()
    this.renderer.dispose()
    if (loseContext) this.renderer.forceContextLoss()
  }
}
