import assert from 'node:assert/strict'
import test from 'node:test'
import { DoubleSide, Raycaster, Scene, Vector3 } from 'three'
import { CONFIG } from '../src/config.js'
import { GlassStack } from '../src/scene/GlassStack.js'

function setup(t, overrides = {}) {
  const scene = new Scene()
  const config = { ...CONFIG, ...overrides }
  const stack = new GlassStack(scene, config)
  t.after(() => stack.dispose())
  return { stack, config, scene }
}

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-6, `Expected ${expected}, got ${actual}`)
}

const hover = card => card.material.uniforms.uHover.value

test('cards are centered along local Z with independent hover uniforms', t => {
  const { stack, config } = setup(t)
  const { cards, group } = stack
  assert.equal(cards.length, config.cardCount)
  assert.equal(new Set(cards.map(card => card.material.uniforms.uHover)).size, cards.length)
  cards.forEach((card, i) => {
    assert.ok(card.isMesh && card.parent === group)
    assert.equal(card.userData.index, i)
    close(card.position.z, (i - (cards.length - 1) / 2) * config.cardSpacing)
    assert.ok(card.material.transparent && !card.material.depthWrite)
    assert.equal(card.material.side, DoubleSide)
  })
})

test('the raycast plane covers the gaps between adjacent cards', t => {
  const { stack, scene } = setup(t, { cardCount: 9 })
  scene.updateMatrixWorld(true)
  const plane = stack.raycastPlane
  const normal = new Vector3(0, 0, 1).transformDirection(plane.matrixWorld)
  for (let i = 1; i < stack.cards.length; i++) {
    const z = (stack.cards[i].position.z + stack.cards[i - 1].position.z) / 2
    const point = stack.group.localToWorld(new Vector3(0, 0, z))
    const ray = new Raycaster(point.clone().addScaledVector(normal, 10), normal.clone().negate())
    const [hit] = ray.intersectObject(plane)
    assert.ok(hit, `No hit at z = ${z}`)
    close(stack.group.worldToLocal(hit.point).z, z)
  }
})

test('Gaussian lift follows the pointer and decays back to the idle wave', t => {
  const { stack, config } = setup(t, { hoverSmoothness: 12, hoverRadius: 0.7 })
  const z = stack.cards[5].position.z
  for (let i = 1; i <= 240; i++) stack.update(1 / 60, i / 60, z)
  stack.cards.forEach((card, i) => {
    const dist = card.position.z - z
    const factor = Math.exp(-dist * dist / (2 * config.hoverRadius ** 2))
    const wave = Math.sin(4 * config.waveSpeed - i * config.waveFrequency) * config.waveAmplitude
    close(hover(card), factor)
    close(card.position.y, wave + factor * config.hoverLift)
  })
  for (let i = 241; i <= 480; i++) stack.update(1 / 60, i / 60, null)
  stack.cards.forEach((card, i) => {
    close(hover(card), 0)
    close(card.position.y, Math.sin(8 * config.waveSpeed - i * config.waveFrequency) * config.waveAmplitude)
  })
})

test('damping reaches the same intermediate value at 60 and 120 Hz', t => {
  for (const hz of [60, 120]) {
    const { stack } = setup(t, { hoverSmoothness: 8 })
    const card = stack.cards[4]
    for (let i = 1; i <= hz / 10; i++) stack.update(1 / hz, i / hz, card.position.z)
    close(hover(card), 1 - Math.exp(-0.8))
  }
})

test('rebuild replaces old cards and disposes each shared resource once', t => {
  const { stack, config, scene } = setup(t)
  const resources = new Set(stack.cards.flatMap(card => [card.geometry, card.material]))
  for (const resource of resources) {
    resource.addEventListener('dispose', () => assert.ok(resources.delete(resource)))
  }
  config.cardCount = 27
  stack.rebuild()
  assert.equal(resources.size, 0)
  assert.equal(stack.cards.length, config.cardCount)
  const meshes = []
  scene.traverse(node => { if (node.isMesh) meshes.push(node) })
  assert.equal(meshes.length, config.cardCount + 1)
})
