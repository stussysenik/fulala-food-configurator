import { Application, Graphics, Container } from 'pixi.js'

// Dark neon palette — low opacity orbs
const COLORS = [0xff4da6, 0x3de84a, 0x00e5ff, 0xffd700, 0xff8c42]

interface Blob {
  gfx: Graphics
  baseX: number
  baseY: number
  baseScale: number
  speed: number
  offset: number
}

export function createBlobs(app: Application): Blob[] {
  const container = new Container()
  app.stage.addChildAt(container, 0)

  return COLORS.map((color, i) => {
    const gfx = new Graphics()
    gfx.circle(0, 0, 60 + Math.random() * 80)
    gfx.fill({ color, alpha: 0.06 })

    const baseX = Math.random() * app.screen.width
    const baseY = Math.random() * app.screen.height
    const baseScale = 2 + Math.random() * 2
    gfx.position.set(baseX, baseY)
    gfx.scale.set(baseScale)

    container.addChild(gfx)

    return {
      gfx,
      baseX,
      baseY,
      baseScale,
      speed: 0.0002 + Math.random() * 0.0002,
      offset: i * 1.3,
    }
  })
}

export function animateBlobs(blobs: Blob[], elapsed: number) {
  const t = elapsed * 0.001
  for (const blob of blobs) {
    const sin = Math.sin(t * blob.speed * 1000 + blob.offset)
    const cos = Math.cos(t * blob.speed * 700 + blob.offset)
    blob.gfx.position.set(
      blob.baseX + sin * 40,
      blob.baseY + cos * 25,
    )
    blob.gfx.scale.set(blob.baseScale + sin * 0.15)
  }
}
