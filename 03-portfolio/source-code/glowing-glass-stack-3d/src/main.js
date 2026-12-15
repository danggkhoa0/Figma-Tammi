import './style.css'
import { CONFIG, COLOR_PRESETS } from './config.js'
import { SceneApp } from './scene/SceneApp.js'

function init(canvas) {
  const app = new SceneApp(canvas)
  const { signal } = app.events
  const root = document.documentElement
  const swatches = document.querySelector('#swatches')
  const label = document.querySelector('#preset-name')
  const controls = document.querySelector('#controls')
  const expand = document.querySelector('#expand')
  const motion = document.querySelector('#motion')

  for (const [name, colors] of Object.entries(COLOR_PRESETS)) {
    const button = document.createElement('button')
    button.className = 'swatch'
    button.title = name
    button.setAttribute('aria-label', name)
    button.style.setProperty('--light', colors.highlightColor)
    button.style.setProperty('--rim', colors.rimColor)
    button.style.setProperty('--core', colors.coreColor)
    button.addEventListener('click', () => app.setPreset(name), { signal })
    swatches.appendChild(button)
  }

  function reflectPalette() {
    const selected = Object.keys(COLOR_PRESETS).find(name =>
      Object.entries(COLOR_PRESETS[name]).every(([key, color]) => color === CONFIG[key]),
    )
    for (const button of swatches.children) {
      button.setAttribute('aria-pressed', String(button.title === selected))
    }
    label.textContent = selected || 'Custom'
    root.style.setProperty('--accent', CONFIG.rimColor)
    root.style.background = CONFIG.bgColor
  }
  app.addEventListener('palettechange', reflectPalette, { signal })
  reflectPalette()

  function reflectMotion() {
    const action = app.paused ? 'Play motion' : 'Pause motion'
    motion.querySelector('.motion-text').textContent = action
    motion.setAttribute('aria-label', action)
    motion.classList.toggle('paused', app.paused)
  }
  reflectMotion()
  motion.addEventListener('click', () => {
    app.setPaused(!app.paused)
    reflectMotion()
  }, { signal })

  expand.hidden = !document.fullscreenEnabled
  expand.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await root.requestFullscreen()
    } catch {
      expand.hidden = true
    }
  }, { signal })
  document.addEventListener('fullscreenchange', () => {
    expand.title = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'
    expand.setAttribute('aria-label', expand.title)
  }, { signal })

  let gui
  let debug = CONFIG.showGui === true || new URLSearchParams(location.search).get('debug') === 'true'
  async function toggleGui(visible) {
    debug = visible
    controls.setAttribute('aria-expanded', String(debug))
    if (!debug) return gui?.hide()
    if (!gui) {
      const { createDebugGui } = await import('./ui/debugGui.js')
      if (signal.aborted || !debug) return
      gui ??= createDebugGui(app)
    }
    gui.show().open()
  }
  function changeDebug(visible) {
    const url = new URL(location.href)
    if (visible) url.searchParams.set('debug', 'true')
    else url.searchParams.delete('debug')
    history.replaceState(history.state, '', url)
    toggleGui(visible)
  }
  toggleGui(debug)
  controls.addEventListener('click', () => changeDebug(!debug), { signal })
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && debug) changeDebug(false)
  }, { signal, capture: true })

  signal.addEventListener('abort', () => {
    gui?.destroy()
    swatches.replaceChildren()
  }, { once: true })
  if (import.meta.hot) import.meta.hot.dispose(() => app.destroy())
}

const canvas = document.querySelector('#scene')
if (canvas.getContext('webgl2', { antialias: true })) {
  init(canvas)
} else {
  document.querySelector('.overlay').hidden = true
  document.querySelector('#error').hidden = false
}
