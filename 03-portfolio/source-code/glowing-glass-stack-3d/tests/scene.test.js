import assert from 'node:assert/strict'
import test from 'node:test'
import { NormalBlending, PerspectiveCamera, Raycaster, Scene, Vector3 } from 'three'
import { CONFIG, COLOR_PRESETS } from '../src/config.js'
import { DotMatrixBg } from '../src/scene/DotMatrixBg.js'
import { GlassStack } from '../src/scene/GlassStack.js'
import { fitCamera } from '../src/scene/fitCamera.js'

test('presets and blending update live without replacing the geometry', t => {
  const config = { ...CONFIG }
  const stack = new GlassStack(new Scene(), config)
  t.after(() => stack.dispose())
  const mesh = stack.cards[0]
  for (const colors of Object.values(COLOR_PRESETS)) {
    Object.assign(config, colors, { blending: 'NormalBlending' })
    stack.syncConfig()
    assert.equal(mesh, stack.cards[0])
    assert.equal(mesh.material.blending, NormalBlending)
    assert.equal(mesh.material.uniforms.uRimColor.value.clone().convertSRGBToLinear().getHexString(), colors.rimColor.slice(1))
  }
})

test('camera fits lifted corners and the pointer reaches both ends and gaps', t => {
  const stack = new GlassStack(new Scene(), { ...CONFIG })
  t.after(() => stack.dispose())
  const camera = new PerspectiveCamera()
  const raycaster = new Raycaster()
  for (const [width, height] of [[1440, 900], [900, 900], [768, 1024], [390, 844], [844, 390]]) {
    fitCamera(camera, stack, width, height)
    for (const card of stack.cards) {
      const center = card.getWorldPosition(new Vector3()).project(camera)
      raycaster.setFromCamera(center, camera)
      const [hit] = raycaster.intersectObject(stack.raycastPlane)
      assert.ok(hit)
      assert.ok(Math.abs(stack.group.worldToLocal(hit.point).z - card.position.z) < 1e-5)
      for (const lift of [0, 1]) {
        card.position.y = lift * CONFIG.hoverLift
        card.rotation.z = -lift * CONFIG.hoverTilt
        const positions = card.geometry.attributes.position
        for (let i = 0; i < positions.count; i++) {
          const p = card.localToWorld(new Vector3().fromBufferAttribute(positions, i)).project(camera)
          assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < 1)
          if (width <= height) assert.ok(p.y > -0.24, 'Keep the space below the stack free for the title')
        }
      }
      card.position.y = card.rotation.z = 0
    }
  }
})

test('the dot field tracks CSS pixels, advances with delta and can be hidden', () => {
  const config = { ...CONFIG }
  const scene = new Scene()
  const bg = new DotMatrixBg(scene, config)
  bg.resize(390, 844)
  assert.deepEqual(bg.uniforms.uResolution.value.toArray(), [390, 844])
  bg.update(0.02)
  assert.equal(bg.uniforms.uTime.value, 0.02 * config.dotSpeed)
  config.dotVisible = false
  bg.syncConfig()
  assert.equal(bg.mesh.visible, false)
  bg.dispose()
  assert.equal(scene.children.length, 0)
})
