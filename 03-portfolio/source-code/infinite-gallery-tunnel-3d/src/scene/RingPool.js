import { Color, Group, Matrix4, Mesh, PlaneGeometry, Vector3 } from 'three'
import { createTileMaterial } from '../shaders/tileShader.js'

// The requested angle points to a polygon corner. The wall normal bisects
// the arc between that corner and the next (axis-aligned for four walls).
function wallBasis(wallIndex, walls, radius) {
  const angle = (wallIndex / walls) * Math.PI * 2 + Math.PI / walls
  const mid = angle + Math.PI / walls
  const outward = new Vector3(Math.cos(mid), Math.sin(mid), 0)
  const tangent = new Vector3(-outward.y, outward.x, 0)
  const center = outward.clone().multiplyScalar(radius)
  const inward = outward.clone().negate()

  // Keep side-wall portraits upright. On the ceiling/floor the width
  // follows the circumference, and the height runs along the tunnel.
  const side = Math.abs(inward.x) > Math.abs(inward.y)
  const up = side
    ? tangent.clone().multiplyScalar(Math.sign(tangent.y))
    : new Vector3(0, 0, -Math.sign(inward.y))
  const right = new Vector3().crossVectors(up, inward)
  return { center, tangent, side, rotation: new Matrix4().makeBasis(right, up, inward) }
}

export class RingPool {
  constructor(scene, config, items, textures) {
    this.scene = scene
    this.config = config
    this.items = items
    this.textures = textures
    this.rings = []
    this.surfaces = []
    this.fog = {
      uFogColor: { value: new Color(config.fogColor).convertLinearToSRGB() },
      uFogNear: { value: 0 },
      uFogFar: { value: 0 },
    }
    this.rebuild()
  }

  rebuild() {
    this.dispose()
    const { walls, colsPerWall, ringCount, tunnelRadius, ringDepth, gap } = this.config
    const pitch = 2 * tunnelRadius * Math.tan(Math.PI / walls) / colsPerWall
    const width = pitch - gap
    const depth = ringDepth - gap
    this.length = ringCount * ringDepth
    this.recycleZ = ringDepth / 2
    this.updateFog()

    const bases = Array.from({ length: walls }, (_, w) => wallBasis(w, walls, tunnelRadius))
    // Share geometry and per-image uniforms within each plane orientation.
    this.surfaces = [[width, depth], [depth, width]].map(([w, h]) => ({
      geometry: new PlaneGeometry(w, h),
      materials: this.textures.map(texture => createTileMaterial(texture, w, h, this.fog)),
    }))

    for (let r = 0; r < ringCount; r++) {
      const ring = new Group()
      ring.position.z = -r * ringDepth
      // Stagger consecutive rows by roughly a third of the collection.
      // One extra slot every two rows breaks up repeating columns.
      const firstItem = Math.floor(r * this.items.length / 3) + Math.floor(r / 2)

      bases.forEach(({ center, tangent, side, rotation }, wallIndex) => {
        const { geometry, materials } = this.surfaces[Number(side)]
        for (let colIndex = 0; colIndex < colsPerWall; colIndex++) {
          const offset = (colIndex + 0.5 - colsPerWall / 2) * pitch
          const slot = wallIndex * colsPerWall + colIndex
          const index = (slot + firstItem) % this.items.length
          const mesh = new Mesh(geometry, materials[index])
          mesh.userData = { item: this.items[index], wallIndex, colIndex }
          mesh.position.copy(center).addScaledVector(tangent, offset)
          mesh.setRotationFromMatrix(rotation)
          mesh.updateMatrix()
          mesh.matrixAutoUpdate = false
          ring.add(mesh)
        }
      })
      this.rings.push(ring)
      this.scene.add(ring)
    }
  }

  updateTexture(index, texture) {
    for (const { materials } of this.surfaces) {
      const { uniforms } = materials[index]
      uniforms.uTexture.value = texture
      uniforms.uImageResolution.value.set(texture.image.width, texture.image.height)
    }
  }

  updateFog() {
    const { fogNear, fogFar, ringDepth } = this.config
    // A short pool must already be black where its last ring wraps.
    const far = Math.min(fogFar, this.length - ringDepth)
    this.fog.uFogNear.value = Math.min(fogNear, far - 0.01)
    this.fog.uFogFar.value = far
    return far
  }

  advance(distance) {
    for (const ring of this.rings) {
      ring.position.z += distance
      if (ring.position.z > this.recycleZ) ring.position.z -= this.length
    }
  }

  dispose() {
    for (const ring of this.rings) ring.removeFromParent()
    this.rings.length = 0
    for (const { geometry, materials } of this.surfaces) {
      geometry.dispose()
      for (const material of materials) material.dispose()
    }
    this.surfaces.length = 0
  }
}
