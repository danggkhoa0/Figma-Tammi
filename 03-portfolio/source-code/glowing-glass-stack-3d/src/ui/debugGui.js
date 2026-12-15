import GUI from 'lil-gui'
import { COLOR_PRESETS, CONFIG } from '../config.js'

export function createDebugGui(app) {
  const gui = new GUI({ title: 'Glass Stack', width: 300, closeFolders: true })
  gui.domElement.style.maxWidth = 'calc(100vw - 24px)'
  const { signal } = app.events

  let copyTimer
  const copyButton = gui.add({
    async copy() {
      const json = JSON.stringify(CONFIG, null, 2)
      try {
        await navigator.clipboard.writeText(json)
        if (signal.aborted) return
        copyButton.name('Copied!')
        clearTimeout(copyTimer)
        copyTimer = setTimeout(() => copyButton.name('Copy Config JSON'), 1400)
      } catch {
        if (!signal.aborted) window.prompt('Copy Config JSON', json)
      }
    },
  }, 'copy').name('Copy Config JSON')
  signal.addEventListener('abort', () => clearTimeout(copyTimer), { once: true })

  const palette = gui.addFolder('Palette').open()
  // Keep the last base preset in CONFIG while allowing it to be reselected
  // after an individual color has been adjusted.
  const selection = { preset: CONFIG.preset }
  const presets = Object.keys(COLOR_PRESETS)
  const preset = palette.add(selection, 'preset', presets).onChange(name => app.setPreset(name))
  const colors = ['bgColor', 'coreColor', 'rimColor', 'highlightColor', 'dotColor']
  for (const key of colors) {
    palette.addColor(CONFIG, key).onChange(() => app.syncConfig())
  }

  function syncPreset() {
    const base = COLOR_PRESETS[CONFIG.preset]
    selection.preset = base && colors.every(key => CONFIG[key] === base[key]) ? CONFIG.preset : 'Custom'
    preset.updateDisplay()
  }
  syncPreset()
  app.addEventListener('palettechange', () => {
    syncPreset()
    palette.controllers.forEach(controller => controller.updateDisplay())
  }, { signal })

  const structure = gui.addFolder('Structure')
  structure.add(CONFIG, 'cardCount', 8, 30, 1)
  structure.add(CONFIG, 'cardWidth', 1, 6, 0.05)
  structure.add(CONFIG, 'cardHeight', 1, 6, 0.05)
  structure.add(CONFIG, 'cardSpacing', 0.08, 1, 0.01)
  structure.add(CONFIG, 'cornerRadius', 0, 1, 0.01)
  for (const axis of ['rotX', 'rotY', 'rotZ']) structure.add(CONFIG, axis, -3.14, 3.14, 0.01)
  structure.onFinishChange(() => app.rebuild())

  const motion = gui.addFolder('Motion & hover')
  motion.add(CONFIG, 'waveSpeed', 0, 6, 0.05)
  motion.add(CONFIG, 'waveAmplitude', 0, 1, 0.01)
  motion.add(CONFIG, 'waveFrequency', 0, 3, 0.01)
  motion.add(CONFIG, 'hoverLift', 0, 2, 0.01)
  motion.add(CONFIG, 'hoverRadius', 0.05, 3, 0.01)
  motion.add(CONFIG, 'hoverTilt', -0.6, 0.6, 0.01)
  motion.add(CONFIG, 'hoverSmoothness', 1, 40, 0.5)

  const glass = gui.addFolder('Glass')
  glass.add(CONFIG, 'blending', ['AdditiveBlending', 'NormalBlending'])
  glass.add(CONFIG, 'rimIntensity', 0, 3, 0.01)
  glass.add(CONFIG, 'coreOpacity', 0, 1, 0.005)

  const dots = gui.addFolder('Dot matrix')
  dots.add(CONFIG, 'dotVisible')
  dots.add(CONFIG, 'gridDensity', 10, 120, 1)
  dots.add(CONFIG, 'dotSize', 0.25, 3, 0.05)
  dots.add(CONFIG, 'dotOpacity', 0, 1, 0.01)
  dots.add(CONFIG, 'dotSpeed', 0, 2, 0.01)

  const camera = gui.addFolder('Camera')
  camera.add(CONFIG, 'cameraZDesktop', 4, 40, 0.1)
  camera.add(CONFIG, 'cameraZMobile', 4, 40, 0.1)
  camera.add(CONFIG, 'fovDesktop', 20, 90, 1)
  camera.add(CONFIG, 'fovMobile', 20, 90, 1)

  for (const folder of [motion, glass, dots, camera]) {
    folder.onChange(() => app.syncConfig())
  }
  return gui
}
