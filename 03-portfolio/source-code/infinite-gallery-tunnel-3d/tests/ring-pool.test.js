import assert from 'node:assert/strict'
import test from 'node:test'
import { Scene, Texture, Vector3 } from 'three'
import { CONFIG } from '../src/config.js'
import { RingPool } from '../src/scene/RingPool.js'

function fixture(walls = 4) {
  const config = { ...CONFIG, walls, tunnelRadius: 4, ringDepth: 2.5, gap: 0.08 }
  const items = Array.from({ length: 16 }, (_, id) => ({ id, title: String(id), src: '', url: '' }))
  const textures = items.map(() => new Texture({ width: 800, height: 600 }))
  const scene = new Scene()
  const pool = new RingPool(scene, config, items, textures)
  return { pool, config, items, textures, scene }
}

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-5, `Expected ${expected}, got ${actual}`)
}

function faceNormal(tile) {
  return new Vector3().fromBufferAttribute(tile.geometry.attributes.normal, 0)
    .transformDirection(tile.matrixWorld)
}

for (let walls = 3; walls <= 8; walls++) {
  test(`${walls} walls face inward and keep the requested gaps`, () => {
    const { pool, config, items, scene } = fixture(walls)
    const { tunnelRadius, colsPerWall, ringDepth, gap } = config
    const pitch = 2 * tunnelRadius * Math.tan(Math.PI / walls) / colsPerWall
    const angles = []
    scene.updateMatrixWorld(true)
    const tiles = pool.rings[0].children
    assert.equal(tiles.length, walls * colsPerWall)

    for (let wall = 0; wall < walls; wall++) {
      const row = tiles.filter(tile => tile.userData.wallIndex === wall)
      const columns = row.map(tile => tile.userData.colIndex).sort((a, b) => a - b)
      assert.deepEqual(columns, Array.from({ length: colsPerWall }, (_, i) => i))
      const inward = faceNormal(row[0])
      close(inward.z, 0)
      if (walls === 4) close(Math.abs(inward.x * inward.y), 0)
      angles.push(Math.atan2(inward.y, inward.x))
      const tangent = new Vector3(inward.y, -inward.x, 0)

      // Measure transformed vertices so the tests also cover scaled, shared geometry.
      const starts = row.map(tile => {
        assert.ok(tile.isMesh && items.includes(tile.userData.item))
        const { position } = tile.geometry.attributes
        close(faceNormal(tile).dot(inward), 1)
        const points = Array.from({ length: position.count }, (_, i) =>
          new Vector3().fromBufferAttribute(position, i).applyMatrix4(tile.matrixWorld))
        for (const p of points) close(p.dot(inward), -tunnelRadius)
        const z = points.map(p => p.z)
        const u = points.map(p => p.dot(tangent))
        close(Math.max(...z) - Math.min(...z), ringDepth - gap)
        close(Math.max(...u) - Math.min(...u), pitch - gap)
        return Math.min(...u)
      })
      starts.sort((a, b) => a - b).forEach((start, i) =>
        close(start, (i - colsPerWall / 2) * pitch + gap / 2))
    }
    angles.sort((a, b) => a - b)
    for (let i = 1; i < walls; i++) close(angles[i] - angles[i - 1], 2 * Math.PI / walls)
    pool.dispose()
  })
}

function meshes(scene) {
  const result = []
  scene.traverse(node => { if (node.isMesh) result.push(node) })
  return result
}

test('each ring wraps by exactly one tunnel length without replacing any mesh', () => {
  const { pool, config, scene } = fixture()
  const { ringDepth, ringCount, colsPerWall, walls } = config
  const original = new Set(meshes(scene))
  assert.equal(original.size, ringCount * walls * colsPerWall)
  assert.equal(pool.rings.length, ringCount)
  const wrapped = new Set()
  const step = ringDepth / 4
  for (let frame = 0; frame < ringCount * 8; frame++) {
    const before = new Map(pool.rings.map(ring => [ring, ring.position.z]))
    pool.advance(step)
    for (const ring of pool.rings) {
      const dz = ring.position.z - before.get(ring)
      if (dz < 0) wrapped.add(ring)
      close(dz, dz < 0 ? step - ringCount * ringDepth : step)
    }
    const z = pool.rings.map(ring => ring.position.z).sort((a, b) => a - b)
    for (let i = 1; i < ringCount; i++) close(z[i] - z[i - 1], ringDepth)
  }
  assert.equal(wrapped.size, ringCount)
  const current = meshes(scene)
  assert.equal(current.length, original.size)
  assert.ok(current.every(tile => original.has(tile)))
  pool.dispose()
})

test('rebuild releases old GPU resources once and leaves caller-owned textures intact', () => {
  const { pool, config, scene, textures } = fixture()
  const resources = new Set(meshes(scene).flatMap(tile => [tile.geometry, tile.material]))
  for (const resource of resources) {
    resource.addEventListener('dispose', () => assert.ok(resources.delete(resource)))
  }
  for (const texture of textures) texture.addEventListener('dispose', () => assert.fail('Texture disposed'))
  config.walls = 5
  pool.rebuild()
  assert.equal(resources.size, 0)
  assert.equal(meshes(scene).length, config.walls * config.colsPerWall * config.ringCount)
  pool.dispose()
  assert.equal(meshes(scene).length, 0)
})

test('changing fog updates existing tiles and never reveals the pool boundary', () => {
  const { pool, config } = fixture()
  const tile = pool.rings[0].children[0]
  config.fogNear = 3
  config.fogFar = 15
  pool.updateFog()
  assert.equal(tile.material.uniforms.uFogNear.value, 3)
  assert.equal(tile.material.uniforms.uFogFar.value, 15)
  config.fogFar = 100
  pool.updateFog()
  close(tile.material.uniforms.uFogFar.value, (config.ringCount - 1) * config.ringDepth)
  assert.equal(pool.rings[0].children[0], tile)
  pool.dispose()
})

test('a portrait loaded after rebuild replaces every copy of the original landscape texture', () => {
  const { pool, items, textures, scene } = fixture()
  pool.rebuild()
  textures[0] = new Texture({ width: 400, height: 800 })
  pool.updateTexture(0, textures[0])
  for (const tile of meshes(scene)) {
    const i = items.indexOf(tile.userData.item)
    const { uTexture, uPlaneResolution, uImageResolution } = tile.material.uniforms
    assert.equal(uTexture.value, textures[i])
    assert.deepEqual(uImageResolution.value.toArray(), i === 0 ? [400, 800] : [800, 600])
    const { width, height } = tile.geometry.parameters
    assert.deepEqual(uPlaneResolution.value.toArray(), [width, height])
  }
  pool.dispose()
})
