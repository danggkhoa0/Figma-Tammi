import { Color, Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three'
import { fragmentShader, vertexShader } from '../shaders/dotMatrixShader.js'

export class DotMatrixBg {
  constructor(scene, config) {
    this.config = config
    this.uniforms = {
      uResolution: { value: new Vector2(1, 1) },
      uTime: { value: 0 },
      uBgColor: { value: new Color() },
      uDotColor: { value: new Color() },
      uGridDensity: { value: 0 },
      uDotSize: { value: 0 },
      uDotOpacity: { value: 0 },
    }
    const material = new ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    })
    this.mesh = new Mesh(new PlaneGeometry(2, 2), material)
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = -1
    this.syncConfig()
    scene.add(this.mesh)
  }

  resize(width, height) {
    this.uniforms.uResolution.value.set(width, height)
  }

  syncConfig() {
    const { config, uniforms } = this
    this.mesh.visible = config.dotVisible && config.dotOpacity > 0 && config.dotSize > 0
    // Blend the two CSS colors in the same sRGB space as the canvas output.
    uniforms.uBgColor.value.set(config.bgColor).convertLinearToSRGB()
    uniforms.uDotColor.value.set(config.dotColor).convertLinearToSRGB()
    uniforms.uGridDensity.value = Math.max(1, config.gridDensity)
    uniforms.uDotSize.value = config.dotSize
    uniforms.uDotOpacity.value = config.dotOpacity
  }

  update(delta) {
    if (this.mesh.visible) this.uniforms.uTime.value += delta * this.config.dotSpeed
  }

  dispose() {
    this.mesh.removeFromParent()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}
