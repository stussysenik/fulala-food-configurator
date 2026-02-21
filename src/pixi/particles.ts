import { Application, Graphics, Container } from 'pixi.js'

const COLORS = [0xff4da6, 0x3de84a, 0x00e5ff, 0xffd700, 0xff8c42]
const PARTICLE_COUNT = 14
const LIFETIME = 500

export function burstParticles(app: Application, cx: number, cy: number) {
  const container = new Container()
  app.stage.addChild(container)

  const particles: { gfx: Graphics; vx: number; vy: number; born: number }[] = []

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const angle = (Math.PI * 2 * i) / PARTICLE_COUNT + Math.random() * 0.4
    const speed = 3 + Math.random() * 4
    const gfx = new Graphics()
    const size = 2 + Math.random() * 4
    // Mix of circles and squares for arcade feel
    if (i % 3 === 0) {
      gfx.rect(-size / 2, -size / 2, size, size)
    } else {
      gfx.circle(0, 0, size)
    }
    gfx.fill({ color: COLORS[i % COLORS.length], alpha: 0.9 })
    gfx.position.set(cx, cy)
    container.addChild(gfx)

    particles.push({
      gfx,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      born: performance.now(),
    })
  }

  const tick = () => {
    const now = performance.now()
    let alive = false

    for (const p of particles) {
      const age = now - p.born
      if (age > LIFETIME) {
        p.gfx.visible = false
        continue
      }
      alive = true
      const progress = age / LIFETIME
      p.gfx.position.x += p.vx
      p.gfx.position.y += p.vy
      p.vy += 0.1 // gravity
      p.gfx.alpha = 0.9 * (1 - progress)
      p.gfx.scale.set(1 - progress * 0.3)
    }

    if (!alive) {
      app.ticker.remove(tick)
      app.stage.removeChild(container)
      container.destroy({ children: true })
    }
  }

  app.ticker.add(tick)
}
