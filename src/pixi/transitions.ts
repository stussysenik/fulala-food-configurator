import { Application, Graphics } from 'pixi.js'

export function rippleTransition(app: Application) {
  const cx = app.screen.width / 2
  const cy = app.screen.height / 2
  const maxRadius = Math.max(app.screen.width, app.screen.height) * 0.5

  const gfx = new Graphics()
  gfx.position.set(cx, cy)
  app.stage.addChild(gfx)

  const duration = 400
  const born = performance.now()
  // Cycle through neon colors
  const colors = [0xff4da6, 0x3de84a, 0x00e5ff]
  const color = colors[Math.floor(Math.random() * colors.length)]

  const tick = () => {
    const age = performance.now() - born
    const progress = Math.min(age / duration, 1)
    const eased = 1 - (1 - progress) * (1 - progress)

    const radius = maxRadius * eased
    gfx.clear()
    gfx.circle(0, 0, radius)
    gfx.fill({ color, alpha: 0.08 * (1 - progress) })

    if (progress >= 1) {
      app.ticker.remove(tick)
      app.stage.removeChild(gfx)
      gfx.destroy()
    }
  }

  app.ticker.add(tick)
}
