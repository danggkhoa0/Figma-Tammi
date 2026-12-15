import { CanvasTexture, SRGBColorSpace, TextureLoader } from 'three'

// Put files in public/images/ and edit the entries below. An empty src
// deliberately shows the generated card. The URL is reserved for click actions.
export const GALLERY_ITEMS = [
  { id: '01', title: 'Vermilion',  src: '/images/vermilion.webp',  url: '' },
  { id: '02', title: 'Gallop',     src: '/images/gallop.webp',     url: '' },
  { id: '03', title: 'Cobalt',     src: '/images/cobalt.webp',     url: '' },
  { id: '04', title: 'Poppies',    src: '/images/poppies.webp',    url: '' },
  { id: '05', title: 'Outpost',    src: '/images/outpost.webp',    url: '' },
  { id: '06', title: 'Impact',     src: '/images/impact.webp',     url: '' },
  { id: '07', title: 'Leap',       src: '/images/leap.webp',       url: '' },
  { id: '08', title: 'Aperture',   src: '/images/aperture.webp',   url: '' },
  { id: '09', title: 'Iris',       src: '/images/iris.webp',       url: '' },
  { id: '10', title: 'Crest',      src: '/images/crest.webp',      url: '' },
  { id: '11', title: 'Velocity',   src: '/images/velocity.webp',   url: '' },
  { id: '12', title: 'Flight',     src: '/images/flight.webp',     url: '' },
  { id: '13', title: 'Dune',       src: '/images/dune.webp',       url: '' },
  { id: '14', title: 'Summit',     src: '/images/summit.webp',     url: '' },
  { id: '15', title: 'Afterglow',  src: '/images/afterglow.webp',  url: '' },
  { id: '16', title: 'Island',     src: '/images/island.webp',     url: '' },
  { id: '17', title: 'Concrete',   src: '/images/concrete.webp',   url: '' },
  { id: '18', title: 'Chrome',     src: '/images/chrome.webp',     url: '' },
]

export function createPlaceholder(item, index) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  const accent = ['#314578', '#9f371d', '#53565b', '#1a514e'][index % 4]
  const gradient = ctx.createRadialGradient(400, 100, 10, 350, 130, 480)
  gradient.addColorStop(0, accent)
  gradient.addColorStop(1, '#090a0e')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 512, 512)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 136px Helvetica, Arial, sans-serif'
  ctx.fillText(String(item.id).padStart(2, '0'), 256, 287, 340)
  ctx.font = '24px Helvetica, Arial, sans-serif'
  ctx.fillText(item.title, 256, 348, 340)
  return new CanvasTexture(canvas)
}

export function loadGallery(items, renderer, onLoad) {
  const loader = new TextureLoader()
  const anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)
  function prepare(texture) {
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = anisotropy
    return texture
  }

  // Each slot is drawable from frame one. A failed or CORS-blocked request
  // leaves its original card in place without blocking any other image.
  let disposed = false
  const textures = items.map((item, i) => prepare(createPlaceholder(item, i)))
  items.forEach(({ src }, i) => {
    if (!src?.trim()) return
    const path = src.startsWith('/images/') ? import.meta.env.BASE_URL + src.slice(1) : src
    loader.load(path, texture => {
      if (disposed) return texture.dispose()
      textures[i].dispose()
      textures[i] = prepare(texture)
      onLoad(i, texture)
    }, undefined, () => { /* Keep the placeholder. */ })
  })

  return {
    textures,
    dispose() {
      disposed = true
      textures.forEach(texture => texture.dispose())
    },
  }
}
