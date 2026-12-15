import './style.css'
import { CONFIG } from './config.js'
import { TunnelApp } from './scene/TunnelApp.js'

const canvas = document.querySelector('#tunnel')
const start = document.querySelector('#start')

function init() {
  const app = new TunnelApp(canvas)
  const { signal } = app.events

  start.addEventListener('click', () => {
    start.disabled = true
    app.setPlaying(true)
  }, { signal })

  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && app.playing) {
      app.setPlaying(false)
      start.disabled = false
      start.focus({ preventScroll: true })
    }
  }, { signal })

  let gui
  if (CONFIG.showGui === true || new URLSearchParams(location.search).get('debug') === 'true') {
    import('./ui/debugGui.js').then(({ createDebugGui }) => {
      if (!signal.aborted) gui = createDebugGui(app)
    })
  }

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      gui?.destroy()
      app.dispose()
      start.disabled = false
    })
  }
}

if (canvas.getContext('webgl2', { antialias: true })) {
  init()
} else {
  start.hidden = true
  document.querySelector('#error').hidden = false
}
