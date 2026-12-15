import GUI from 'lil-gui'
import { CONFIG } from '../config.js'

export function createDebugGui(app) {
  const gui = new GUI({ title: 'Gallery Tunnel', width: 290 })
  const structure = gui.addFolder('Structure')
  structure.add(CONFIG, 'walls', 3, 8, 1)
  structure.add(CONFIG, 'colsPerWall', 2, 6, 1)
  structure.add(CONFIG, 'ringCount', 8, 20, 1)
  structure.add(CONFIG, 'tunnelRadius', 2, 8, 0.05)
  structure.add(CONFIG, 'ringDepth', 1, 6, 0.05)
  structure.add(CONFIG, 'gap', 0, 0.2, 0.005)
  structure.onFinishChange(() => {
    app.rebuild()
    checkFog()
  })

  const motion = gui.addFolder('Motion & camera')
  motion.add(CONFIG, 'speed', 0, 12, 0.1)
  motion.add(CONFIG, 'idleSpeed', 0, 3, 0.05)
  motion.add(CONFIG, 'acceleration', 0.1, 8, 0.1)
  motion.add(CONFIG, 'fovDesktop', 40, 100, 1)
  motion.add(CONFIG, 'fovMobile', 55, 115, 1)
  motion.add(CONFIG, 'fogNear', 0, 35, 0.1)
  motion.add(CONFIG, 'fogFar', 1, 100, 0.1)
  motion.add(CONFIG, 'parallaxStrength', 0, 1, 0.01)
  motion.add(CONFIG, 'parallaxLerp', 0.005, 0.5, 0.005)
  motion.onChange(() => {
    app.updateView()
    checkFog()
  })

  const notice = document.createElement('div')
  notice.className = 'fog-notice'
  notice.setAttribute('role', 'status')
  gui.$children.appendChild(notice)
  function checkFog() {
    const { fov, far, aspect } = app.camera
    const halfHeight = far * Math.tan(fov * Math.PI / 360)
    if (halfHeight * Math.max(1, aspect) <= CONFIG.tunnelRadius) {
      notice.textContent = 'Fog may hide all tiles. Increase fogFar, ringDepth or ringCount.'
    } else if (CONFIG.fogNear >= far) {
      notice.textContent = 'Lower fogNear below ' + far.toFixed(1) + ' to keep the fade visible.'
    } else if (CONFIG.fogFar > far) {
      notice.textContent = 'Fog ends at ' + far.toFixed(1) + ' to hide the end of the tunnel.'
    } else {
      notice.textContent = ''
    }
  }
  window.addEventListener('resize', checkFog, { signal: app.events.signal })
  checkFog()

  let timer
  const copyButton = gui.add({
    async copy() {
      const json = JSON.stringify(CONFIG, null, 2)
      try {
        await navigator.clipboard.writeText(json)
        copyButton.name('Copied!')
        clearTimeout(timer)
        timer = setTimeout(() => copyButton.name('Copy Config JSON'), 1400)
      } catch {
        window.prompt('Copy Config JSON', json)
      }
    },
  }, 'copy').name('Copy Config JSON')
  return gui
}
