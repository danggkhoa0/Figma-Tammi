import {
  AdditiveBlending, DoubleSide, Group, Mesh, MeshBasicMaterial, NormalBlending,
  PlaneGeometry, Vector3,
} from 'three'
import { createGlassMaterial } from '../shaders/glassShader.js'

export class GlassStack {
  constructor(scene, config) {
    this.scene = scene
    this.config = config
    this.cards = []
    this.group = new Group()
    this.rebuild()
  }

  rebuild() {
    this.dispose()
    const { cardWidth, cardHeight, cardCount, cardSpacing } = this.config
    this.length = (cardCount - 1) * cardSpacing
    this.geometry = new PlaneGeometry(cardWidth, cardHeight)

    for (let index = 0; index < cardCount; index++) {
      const layer = index / (cardCount - 1)
      const mesh = new Mesh(this.geometry, createGlassMaterial(this.config, layer))
      mesh.position.z = index * cardSpacing - this.length / 2
      mesh.userData = { index }
      this.cards.push(mesh)
      this.group.add(mesh)
    }

    // A single, stationary surface covers the gaps and stays independent
    // of the changing height and tilt of individual cards.
    this.raycastPlane = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ side: DoubleSide }),
    )
    this.raycastPlane.visible = false
    this.group.add(this.raycastPlane)
    this.scene.add(this.group)
    this.setScrollProgress(0)
    this.syncConfig()
  }

  setScrollProgress(progress) {
    const { rotX, rotY, rotZ } = this.config
    this.group.rotation.set(rotX, rotY + progress * 0.4, rotZ)
    // Orient the invisible surface toward the camera while keeping local Z
    // in the plane. This also handles large rotZ adjustments in the GUI.
    const view = new Vector3(0, 0, 1).applyQuaternion(this.group.quaternion.clone().invert())
    this.endOn = Math.hypot(view.x, view.y) < 0.001
    this.raycastPlane.rotation.set(0, this.endOn ? 0 : Math.PI / 2, Math.atan2(view.y, view.x), 'ZYX')
    this.sizeRaycastPlane()
  }

  sizeRaycastPlane() {
    const { cardWidth, cardHeight, hoverLift, waveAmplitude } = this.config
    const diagonal = Math.hypot(cardWidth, cardHeight)
    const span = this.endOn ? diagonal : this.length + diagonal
    this.raycastPlane.scale.set(span, diagonal + 2 * (hoverLift + waveAmplitude), 1)
  }

  syncConfig() {
    const c = this.config
    this.sizeRaycastPlane()
    for (const { material } of this.cards) {
      const u = material.uniforms
      // The shader blends the selected CSS colors directly in display space.
      u.uCoreColor.value.set(c.coreColor).convertLinearToSRGB()
      u.uRimColor.value.set(c.rimColor).convertLinearToSRGB()
      u.uHighlightColor.value.set(c.highlightColor).convertLinearToSRGB()
      u.uCoreOpacity.value = c.coreOpacity
      u.uRimIntensity.value = c.rimIntensity
      material.blending = c.blending === 'NormalBlending' ? NormalBlending : AdditiveBlending
    }
  }

  update(delta, elapsed, hoverZ) {
    const c = this.config
    const damping = 1 - Math.exp(-c.hoverSmoothness * delta)
    let settling = false
    for (const card of this.cards) {
      const { index } = card.userData
      const wave = Math.sin(elapsed * c.waveSpeed - index * c.waveFrequency) * c.waveAmplitude
      const hover = card.material.uniforms.uHover
      const dist = hoverZ === null ? Infinity : hoverZ - card.position.z
      const target = Math.exp(-(dist * dist) / (2 * c.hoverRadius * c.hoverRadius))
      hover.value += (target - hover.value) * damping
      if (Math.abs(hover.value - target) < 0.0001) hover.value = target
      else settling = true
      card.position.y = wave + hover.value * c.hoverLift
      card.rotation.z = -hover.value * c.hoverTilt
    }
    return settling
  }

  dispose() {
    this.group.removeFromParent()
    this.group.clear()
    for (const card of this.cards) card.material.dispose()
    this.cards.length = 0
    this.geometry?.dispose()
    this.raycastPlane?.geometry.dispose()
    this.raycastPlane?.material.dispose()
    this.geometry = null
    this.raycastPlane = null
  }
}
