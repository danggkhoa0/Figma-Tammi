import {
  MathUtils, PerspectiveCamera, Raycaster, Scene, Vector2, WebGLRenderer,
} from 'three'
import { CONFIG } from '../config.js'
import { GALLERY_ITEMS, loadGallery } from '../data/images.js'
import { RingPool } from './RingPool.js'

export class TunnelApp {
  constructor(canvas) {
    this.canvas = canvas
    this.scene = new Scene()
    this.camera = new PerspectiveCamera(CONFIG.fovDesktop, 1, 0.05, CONFIG.fogFar)
    this.renderer = new WebGLRenderer({ canvas, antialias: true })
    this.renderer.setClearColor(CONFIG.fogColor)
    this.events = new AbortController()
    this.pointer = new Vector2()
    this.hovering = false
    this.playing = false
    this.currentSpeed = CONFIG.idleSpeed
    this.frame = null
    this.previousTime = null

    this.gallery = loadGallery(GALLERY_ITEMS, this.renderer, (index, texture) => {
      this.pool.updateTexture(index, texture)
      this.requestFrame()
    })
    this.pool = new RingPool(this.scene, CONFIG, GALLERY_ITEMS, this.gallery.textures)
    this.setupRaycaster()

    const { signal } = this.events
    window.addEventListener('resize', this.resize, { signal })
    document.addEventListener('visibilitychange', this.onVisibilityChange, { signal })
    this.resize()
  }

  resize = () => {
    const { innerWidth: width, innerHeight: height, devicePixelRatio } = window
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.updateView()
  }

  updateView() {
    const portrait = MathUtils.clamp((1 - this.camera.aspect) * 2, 0, 1)
    this.camera.fov = MathUtils.lerp(CONFIG.fovDesktop, CONFIG.fovMobile, portrait)
    // Cull everything past the point where the shader is fully black.
    this.camera.far = this.pool.updateFog()
    this.camera.updateProjectionMatrix()
    this.requestFrame()
  }

  rebuild() {
    this.pool.rebuild()
    this.updateView()
  }

  setPlaying(playing) {
    this.playing = playing
    this.requestFrame()
  }

  onVisibilityChange = () => {
    if (document.hidden) {
      cancelAnimationFrame(this.frame)
      this.frame = null
      this.previousTime = null
    } else {
      this.requestFrame()
    }
  }

  requestFrame() {
    if (this.frame === null && !document.hidden) {
      this.frame = requestAnimationFrame(this.animate)
    }
  }

  animate = time => {
    this.frame = null
    const delta = Math.min((time - (this.previousTime ?? time)) / 1000, 0.05)
    this.previousTime = time

    const targetSpeed = this.playing ? CONFIG.speed : CONFIG.idleSpeed
    this.currentSpeed = MathUtils.damp(this.currentSpeed, targetSpeed, CONFIG.acceleration, delta)
    if (Math.abs(this.currentSpeed - targetSpeed) < 0.0001) this.currentSpeed = targetSpeed
    this.pool.advance(this.currentSpeed * delta)

    // Interpret parallaxLerp as the interpolation factor at 60 Hz.
    const alpha = 1 - (1 - CONFIG.parallaxLerp) ** (delta * 60)
    const x = this.pointer.x * CONFIG.parallaxStrength
    const y = this.pointer.y * CONFIG.parallaxStrength
    const { position } = this.camera
    position.x = MathUtils.lerp(position.x, x, alpha)
    position.y = MathUtils.lerp(position.y, y, alpha)
    this.camera.lookAt(0, 0, -10)

    this.renderer.render(this.scene, this.camera)
    if (this.hovering) this.canvas.style.cursor = this.pick(this.pointer) ? 'pointer' : 'default'

    // Let an idle gallery sleep until the next texture, input or GUI event.
    const moving = Math.abs(position.x - x) + Math.abs(position.y - y) > 0.0001
    if (moving || targetSpeed || this.currentSpeed) this.requestFrame()
    else this.previousTime = null
  }

  setupRaycaster() {
    const raycaster = new Raycaster()
    const { canvas, pointer } = this
    const { signal } = this.events
    const normalize = event => new Vector2(
      event.clientX / window.innerWidth * 2 - 1,
      1 - event.clientY / window.innerHeight * 2,
    )

    this.pick = point => {
      raycaster.setFromCamera(point, this.camera)
      const [hit] = raycaster.intersectObjects(this.pool.rings, true)
      if (!hit) return null
      const depth = -hit.point.applyMatrix4(this.camera.matrixWorldInverse).z
      return depth < this.camera.far ? hit.object : null
    }

    canvas.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return
      this.hovering = true
      pointer.copy(normalize(event))
      this.requestFrame()
    }, { signal })
    canvas.addEventListener('pointerleave', () => {
      this.hovering = false
      pointer.set(0, 0)
      canvas.style.cursor = ''
      this.requestFrame()
    }, { signal })
    canvas.addEventListener('click', event => {
      const mesh = this.pick(normalize(event))
      if (!mesh) return
      // Hook for a project detail overlay or a VideoTexture.
      const { item } = mesh.userData
      console.log(item)
    }, { signal })
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.events.abort()
    this.pool.dispose()
    this.gallery.dispose()
    this.renderer.dispose()
  }
}
