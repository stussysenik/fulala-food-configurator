import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js'
import type { MenuItem } from '../client/types'

// ─── Color palette ───
const PLATE_COLOR = 0xf5f0e8
const PLATE_SHADOW = 0x1a1208
const PLATE_RIM = 0xe8e0d0
const ORBIT_RING = 0x3a2a1a
const TOKEN_COLORS = [0xff4da6, 0x3de84a, 0x00e5ff, 0xffd700, 0xff8c42, 0xe83636]
const SELECTED_GLOW = 0x00e5ff
const HOVER_GLOW = 0xffd700

// ─── Food emoji lookup ───
const FOOD_EMOJI: Record<string, string> = {
  'steamed-dumplings': '🥟',
  'noodle-soups': '🍜',
  'fried-dishes': '🍳',
  'rice-dishes': '🍚',
  'drinks': '🍵',
  'desserts': '🍮',
}

function emojiForItem(item: MenuItem, categoryName: string): string {
  if (item.isSweet) return '🍮'
  if (item.isGlutenFree) return '🌾'
  if (item.isFeatured) return '⭐'
  return FOOD_EMOJI[categoryName] ?? '🍽️'
}

export interface SceneState {
  items: MenuItem[]
  selectedId: string | null
  categoryName: string
}

interface FoodToken {
  container: Container
  item: MenuItem
  targetAngle: number
  currentAngle: number
  targetScale: number
  currentScale: number
  baseRadius: number
  glow: Graphics
  circle: Graphics
}

export class RadialScene {
  private app: Application
  private root: Container
  private plate: Container
  private tokensContainer: Container
  private tokens: FoodToken[] = []
  private centerLabel: Text
  private centerChinese: Text
  private centerPrice: Text
  private plateRadius = 0
  private orbitRadius = 0
  private selectedId: string | null = null
  private onSelect: ((item: MenuItem) => void) | null = null
  private animFrame = 0

  private orbitRing: Graphics
  private woodBg: Graphics

  constructor(app: Application) {
    this.app = app
    this.root = new Container()
    app.stage.addChild(this.root)

    // Wood grain background
    this.woodBg = new Graphics()
    this.root.addChild(this.woodBg)

    // Orbit ring (dashed circle showing the orbit path)
    this.orbitRing = new Graphics()
    this.root.addChild(this.orbitRing)

    // Plate layer
    this.plate = new Container()
    this.root.addChild(this.plate)

    // Tokens orbit layer
    this.tokensContainer = new Container()
    this.root.addChild(this.tokensContainer)

    // Center text on plate
    const nameStyle = new TextStyle({
      fontFamily: 'system-ui, sans-serif',
      fontSize: 22,
      fontWeight: '900',
      fill: 0x1a1a2e,
      align: 'center',
      wordWrap: true,
      wordWrapWidth: 160,
    })
    this.centerLabel = new Text({ text: '', style: nameStyle })
    this.centerLabel.anchor.set(0.5, 0.5)

    const chineseStyle = new TextStyle({
      fontFamily: 'system-ui, sans-serif',
      fontSize: 28,
      fontWeight: '600',
      fill: 0x8b4513,
      align: 'center',
    })
    this.centerChinese = new Text({ text: '', style: chineseStyle })
    this.centerChinese.anchor.set(0.5, 0.5)

    const priceStyle = new TextStyle({
      fontFamily: 'system-ui, sans-serif',
      fontSize: 18,
      fontWeight: '800',
      fill: 0x2a6e4a,
      align: 'center',
    })
    this.centerPrice = new Text({ text: '', style: priceStyle })
    this.centerPrice.anchor.set(0.5, 0.5)

    this.plate.addChild(this.centerLabel, this.centerChinese, this.centerPrice)

    this.layout()
    this.drawPlate()

    // Animation loop
    app.ticker.add(() => this.tick())
  }

  private layout() {
    const w = this.app.screen.width
    const h = this.app.screen.height
    const short = Math.min(w, h)

    this.plateRadius = short * 0.18
    this.orbitRadius = short * 0.38

    this.root.position.set(w / 2, h / 2)
  }

  private drawPlate() {
    // Remove old plate graphics (keep the 3 text children)
    while (this.plate.children.length > 3) {
      this.plate.removeChildAt(0)
    }

    const r = this.plateRadius

    // ─── Wood grain subtle rings ───
    this.woodBg.clear()
    const grainCount = 12
    for (let i = 0; i < grainCount; i++) {
      const gr = this.orbitRadius * 0.5 + i * (this.orbitRadius * 0.12)
      this.woodBg.circle(0, 0, gr)
      this.woodBg.stroke({ color: 0x3a2a18, width: 1, alpha: 0.06 + (i % 3) * 0.02 })
    }

    // ─── Orbit ring (dashed look via segments) ───
    this.orbitRing.clear()
    const segments = 60
    for (let i = 0; i < segments; i++) {
      if (i % 3 === 0) continue // gap every 3rd segment
      const a1 = (Math.PI * 2 * i) / segments
      const a2 = (Math.PI * 2 * (i + 1)) / segments
      this.orbitRing.moveTo(
        Math.cos(a1) * this.orbitRadius,
        Math.sin(a1) * this.orbitRadius,
      )
      this.orbitRing.lineTo(
        Math.cos(a2) * this.orbitRadius,
        Math.sin(a2) * this.orbitRadius,
      )
    }
    this.orbitRing.stroke({ color: ORBIT_RING, width: 2, alpha: 0.3 })

    // ─── Plate shadow ───
    const shadow = new Graphics()
    shadow.circle(0, 6, r + 10)
    shadow.fill({ color: PLATE_SHADOW, alpha: 0.25 })
    this.plate.addChildAt(shadow, 0)

    // ─── Plate outer edge ───
    const outer = new Graphics()
    outer.circle(0, 0, r + 4)
    outer.fill({ color: 0xddd8cc })
    this.plate.addChildAt(outer, 1)

    // ─── Plate body ───
    const body = new Graphics()
    body.circle(0, 0, r)
    body.fill({ color: PLATE_COLOR })
    this.plate.addChildAt(body, 2)

    // ─── Plate rim (inner ring) ───
    const rim = new Graphics()
    rim.circle(0, 0, r * 0.82)
    rim.stroke({ color: PLATE_RIM, width: 1.5, alpha: 0.5 })
    this.plate.addChildAt(rim, 3)

    // Position center texts
    const gap = r * 0.18
    this.centerLabel.position.set(0, -gap)
    this.centerChinese.position.set(0, gap * 0.6)
    this.centerPrice.position.set(0, gap * 1.8)
  }

  setOnSelect(cb: (item: MenuItem) => void) {
    this.onSelect = cb
  }

  update(state: SceneState) {
    this.selectedId = state.selectedId
    this.rebuildTokens(state.items, state.categoryName)
    this.updateCenterText(state.items.find((i) => i._id === state.selectedId) ?? null)
  }

  private updateCenterText(item: MenuItem | null) {
    if (!item) {
      this.centerLabel.text = ''
      this.centerChinese.text = ''
      this.centerPrice.text = ''
      return
    }
    this.centerLabel.text = item.name
    this.centerChinese.text = item.nameChinese ?? ''
    this.centerPrice.text = `${item.price} Kč`

    // Adjust word wrap to plate size
    ;(this.centerLabel.style as TextStyle).wordWrapWidth = this.plateRadius * 1.4
    ;(this.centerLabel.style as TextStyle).fontSize = Math.max(14, this.plateRadius * 0.16)
    ;(this.centerChinese.style as TextStyle).fontSize = Math.max(16, this.plateRadius * 0.2)
    ;(this.centerPrice.style as TextStyle).fontSize = Math.max(12, this.plateRadius * 0.13)

    const gap = this.plateRadius * 0.18
    this.centerLabel.position.y = -gap
    this.centerChinese.position.y = gap * 0.6
    this.centerPrice.position.y = gap * 1.8
  }

  private rebuildTokens(items: MenuItem[], categoryName: string) {
    // Clear old
    for (const t of this.tokens) {
      this.tokensContainer.removeChild(t.container)
      t.container.destroy({ children: true })
    }
    this.tokens = []

    const count = items.length
    if (count === 0) return

    const angleStep = (Math.PI * 2) / count
    const tokenRadius = Math.max(24, Math.min(44, this.orbitRadius * 0.18))

    items.forEach((item, i) => {
      const angle = -Math.PI / 2 + angleStep * i
      const isSelected = item._id === this.selectedId
      const color = TOKEN_COLORS[i % TOKEN_COLORS.length]

      const container = new Container()
      container.position.set(
        Math.cos(angle) * this.orbitRadius,
        Math.sin(angle) * this.orbitRadius,
      )
      container.eventMode = 'static'
      container.cursor = 'pointer'

      // Glow ring (hidden unless selected/hovered)
      const glow = new Graphics()
      glow.circle(0, 0, tokenRadius + 6)
      glow.fill({ color: isSelected ? SELECTED_GLOW : HOVER_GLOW, alpha: isSelected ? 0.35 : 0 })
      container.addChild(glow)

      // Main circle
      const circle = new Graphics()
      circle.circle(0, 0, tokenRadius)
      circle.fill({ color, alpha: 0.9 })
      circle.stroke({ color: 0xffffff, width: 2, alpha: 0.6 })
      container.addChild(circle)

      // Emoji
      const emoji = new Text({
        text: emojiForItem(item, categoryName),
        style: new TextStyle({ fontSize: tokenRadius * 0.7 }),
      })
      emoji.anchor.set(0.5, 0.5)
      emoji.position.set(0, -2)
      container.addChild(emoji)

      // Label below
      const label = new Text({
        text: item.name.length > 18 ? item.name.slice(0, 16) + '…' : item.name,
        style: new TextStyle({
          fontFamily: 'system-ui, sans-serif',
          fontSize: Math.max(9, tokenRadius * 0.28),
          fontWeight: '700',
          fill: 0xe8e8f0,
          align: 'center',
          wordWrap: true,
          wordWrapWidth: tokenRadius * 3,
        }),
      })
      label.anchor.set(0.5, 0)
      label.position.set(0, tokenRadius + 6)
      container.addChild(label)

      // Connect line to plate
      const line = new Graphics()
      line.moveTo(0, 0)
      line.lineTo(
        -Math.cos(angle) * (this.orbitRadius - this.plateRadius - 16),
        -Math.sin(angle) * (this.orbitRadius - this.plateRadius - 16),
      )
      line.stroke({ color: isSelected ? SELECTED_GLOW : 0x4a3a2a, width: isSelected ? 2 : 1, alpha: isSelected ? 0.6 : 0.2 })
      container.addChildAt(line, 0)

      // Events
      container.on('pointerover', () => {
        if (item._id !== this.selectedId) {
          glow.clear()
          glow.circle(0, 0, tokenRadius + 6)
          glow.fill({ color: HOVER_GLOW, alpha: 0.3 })
        }
      })
      container.on('pointerout', () => {
        if (item._id !== this.selectedId) {
          glow.clear()
          glow.circle(0, 0, tokenRadius + 6)
          glow.fill({ color: HOVER_GLOW, alpha: 0 })
        }
      })
      container.on('pointertap', () => {
        this.onSelect?.(item)
      })

      this.tokensContainer.addChild(container)

      this.tokens.push({
        container,
        item,
        targetAngle: angle,
        currentAngle: angle,
        targetScale: isSelected ? 1.15 : 1,
        currentScale: 0.01,
        baseRadius: tokenRadius,
        glow,
        circle,
      })
    })

    // Entrance animation - stagger
    this.animFrame = 0
  }

  private tick() {
    this.animFrame++

    for (let i = 0; i < this.tokens.length; i++) {
      const t = this.tokens[i]
      const isSelected = t.item._id === this.selectedId

      // Entrance scale animation (staggered)
      const staggerDelay = i * 4
      const progress = Math.min(1, Math.max(0, (this.animFrame - staggerDelay) / 20))
      const eased = 1 - Math.pow(1 - progress, 3)

      t.targetScale = isSelected ? 1.15 : 1
      t.currentScale += (t.targetScale * eased - t.currentScale) * 0.15
      t.container.scale.set(t.currentScale)

      // Gentle orbit float
      const wobble = Math.sin(performance.now() * 0.001 + i * 1.2) * 3
      const ox = Math.cos(t.targetAngle) * this.orbitRadius
      const oy = Math.sin(t.targetAngle) * this.orbitRadius + wobble
      t.container.position.set(
        t.container.position.x + (ox - t.container.position.x) * 0.08,
        t.container.position.y + (oy - t.container.position.y) * 0.08,
      )
    }
  }

  resize() {
    this.layout()
    this.drawPlate()
  }

  destroy() {
    this.root.destroy({ children: true })
  }
}
