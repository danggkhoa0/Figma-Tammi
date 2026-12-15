import { Box2, MathUtils, Vector2, Vector3 } from 'three'

// Fit the rotated volume in a region of the viewport. A projection shift
// leaves the camera facing the stack head-on and keeps raycasting in sync.
export function fitCamera(camera, stack, width, height) {
  const c = stack.config
  const aspect = width / height
  const portrait = aspect <= 1
  const t = MathUtils.clamp((1 - aspect) / 0.5, 0, 1)
  camera.aspect = aspect
  camera.fov = MathUtils.lerp(c.fovDesktop, c.fovMobile, t)
  const distance = MathUtils.lerp(c.cameraZDesktop, c.cameraZMobile, t)
  camera.position.z = Math.max(distance, Math.hypot(c.cardWidth, c.cardHeight, stack.length))
  const focal = 0.5 / Math.tan(MathUtils.degToRad(camera.fov / 2))

  const bounds = new Box2()
  const lifted = new Box2()
  const point = new Vector3()
  const projected = new Vector2()
  const axis = new Vector3(0, 0, 1)
  function project(target) {
    point.applyQuaternion(stack.group.quaternion)
    const scale = focal / (camera.position.z - point.z)
    target.expandByPoint(projected.set(point.x * scale / aspect, -point.y * scale))
  }
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      for (const z of [-1, 1]) {
        for (const lift of [0, 0.5, 1]) {
          point.set(x * c.cardWidth / 2, y * c.cardHeight / 2, z * stack.length / 2)
          point.applyAxisAngle(axis, -lift * c.hoverTilt)
          point.y += y * c.waveAmplitude + lift * c.hoverLift
          project(lift === 0 ? bounds : lifted)
        }
      }
    }
  }

  const size = bounds.getSize(new Vector2())
  const center = bounds.getCenter(new Vector2())
  const region = portrait
    ? { x: 0.5, y: 0.37, width: 0.90, height: 0.44 }
    : { x: 0.657, y: 0.51, width: 0.59, height: 0.78 }
  // Leave space for the most elevated corners without moving the camera on hover.
  const reach = lifted.max.clone().sub(center).max(center.clone().sub(lifted.min))
  camera.zoom = Math.min(1, region.width / size.x, region.height / size.y,
    (portrait ? 0.48 : 0.32) / reach.x, (portrait ? 0.25 : 0.47) / reach.y)
  const dx = (0.5 - region.x + center.x * camera.zoom) * width
  const dy = (0.5 - region.y + center.y * camera.zoom) * height
  camera.setViewOffset(width, height, dx, dy, width, height)
  camera.updateMatrixWorld()
  stack.group.updateMatrixWorld(true)
}
