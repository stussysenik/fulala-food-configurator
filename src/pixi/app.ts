import { Application } from 'pixi.js'
import { RadialScene, type SceneState } from './scene'
import { burstParticles } from './particles'

let app: Application | null = null
let scene: RadialScene | null = null
let initialized = false

export async function initPixi(): Promise<void> {
  if (initialized) return
  initialized = true

  app = new Application()
  await app.init({
    resizeTo: window,
    background: 0x1e1510,
    antialias: true,
  })

  const canvas = app.canvas as HTMLCanvasElement
  canvas.style.cssText = 'position:fixed;inset:0;z-index:0;'
  canvas.style.opacity = '0'
  canvas.style.transition = 'opacity 0.6s ease-out'
  document.body.prepend(canvas)

  requestAnimationFrame(() => {
    canvas.style.opacity = '1'
  })

  scene = new RadialScene(app)

  window.addEventListener('resize', () => scene?.resize())
}

export function getScene(): RadialScene | null {
  return scene
}

export function emitStepChange(_from: string, _to: string) {
  // No-op for now — radial scene handles its own transitions
}

export function emitSelection() {
  if (!app) return
  const cx = app.screen.width / 2
  const cy = app.screen.height / 2
  burstParticles(app, cx, cy)
}
