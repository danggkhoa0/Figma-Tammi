export const COLOR_PRESETS = {
  'Relay Indigo': {
    bgColor: '#05050a', coreColor: '#3320c2', rimColor: '#7051ff',
    highlightColor: '#d6ecff', dotColor: '#9691d4',
  },
  'Cyber Cyan': {
    bgColor: '#03090e', coreColor: '#064fa5', rimColor: '#16c9ff',
    highlightColor: '#c8fbff', dotColor: '#77c8e8',
  },
  'Emerald Glass': {
    bgColor: '#030a09', coreColor: '#00604e', rimColor: '#21df9b',
    highlightColor: '#daffec', dotColor: '#77ceb3',
  },
  'Warm Amber': {
    bgColor: '#0e0705', coreColor: '#b13a06', rimColor: '#ff9736',
    highlightColor: '#fff3cf', dotColor: '#dfae81',
  },
}

// Keep colors explicit in exported JSON so custom color picker values survive a reload.
export const CONFIG = {
  preset: 'Relay Indigo',
  ...COLOR_PRESETS['Relay Indigo'],
  blending: 'AdditiveBlending', // or 'NormalBlending'
  cardCount: 18,
  cardWidth: 3.2,
  cardHeight: 3.2,
  cardSpacing: 0.42,
  cornerRadius: 0.26,
  // Group rotations and hoverTilt are radians.
  rotX: 0.53,
  rotY: 0.93,
  rotZ: -0.04,

  waveSpeed: 1.35,
  waveAmplitude: 0.12,
  waveFrequency: 0.48,
  hoverLift: 0.78,
  hoverRadius: 0.55,
  hoverTilt: 0.09,
  hoverSmoothness: 11,
  rimIntensity: 1,
  coreOpacity: 0.095,

  dotVisible: true,
  gridDensity: 50,
  dotSize: 0.95,
  dotOpacity: 0.43,
  dotSpeed: 0.16,

  cameraZDesktop: 18,
  cameraZMobile: 24,
  fovDesktop: 24,
  fovMobile: 34,
  showGui: false,
}
