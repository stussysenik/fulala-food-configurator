import type { BuilderConfig } from '../../state/machine'
import type { Action } from '../../state/actions'
import './Overlay.scss'

const ALLERGEN_LABELS: Record<number, string> = {
  1: 'Gluten', 2: 'Shellfish', 3: 'Eggs', 4: 'Fish',
  5: 'Peanuts', 6: 'Soy', 7: 'Milk', 8: 'Nuts',
  9: 'Celery', 10: 'Mustard', 11: 'Sesame', 12: 'Sulphites',
  13: 'Lupin', 14: 'Molluscs',
}

const MODIFIER_LABELS: Record<string, string> = {
  noodleType: 'Noodle', spiceLevel: 'Spice', brothType: 'Broth',
  temperature: 'Temp', fryingDegree: 'Fry',
}

function formatPrice(p: number): string {
  return `${p} Kč`
}

export function OverlayUI(
  config: BuilderConfig,
  dispatch: (a: Action) => void,
): HTMLElement {
  const el = document.createElement('div')
  el.className = 'overlay'

  // ─── Top bar: logo + category tabs ───
  const topBar = document.createElement('div')
  topBar.className = 'overlay__top'

  const logo = document.createElement('span')
  logo.className = 'overlay__logo'
  logo.textContent = 'fulala'
  topBar.appendChild(logo)

  const tabs = document.createElement('div')
  tabs.className = 'overlay__tabs'
  for (const cat of config.categories) {
    const tab = document.createElement('button')
    tab.className = `overlay__tab ${cat._id === config.selectedCategory?._id ? 'overlay__tab--active' : ''}`
    tab.type = 'button'
    tab.textContent = cat.displayName
    tab.addEventListener('click', () => dispatch({ type: 'SELECT_CATEGORY', categoryId: cat._id }))
    tabs.appendChild(tab)
  }
  topBar.appendChild(tabs)
  el.appendChild(topBar)

  // ─── Allergen strip ───
  const allAllergens = new Set<number>()
  for (const cat of config.categories) {
    for (const item of cat.items) {
      item.allergenNumbers?.forEach((a) => allAllergens.add(a))
    }
  }
  if (allAllergens.size > 0) {
    const strip = document.createElement('div')
    strip.className = 'overlay__allergens'
    const label = document.createElement('span')
    label.className = 'overlay__allergen-label'
    label.textContent = 'bez:'
    strip.appendChild(label)

    for (const num of [...allAllergens].sort((a, b) => a - b)) {
      const isActive = config.allergenFilter.includes(num)
      const btn = document.createElement('button')
      btn.className = `overlay__allergen ${isActive ? 'overlay__allergen--active' : ''}`
      btn.type = 'button'
      btn.title = ALLERGEN_LABELS[num] ?? `${num}`
      btn.textContent = String(num)
      btn.addEventListener('click', () => dispatch({ type: 'TOGGLE_ALLERGEN', allergenNumber: num }))
      strip.appendChild(btn)
    }
    el.appendChild(strip)
  }

  // ─── Bottom bar: modifiers + price ───
  if (config.selectedItem) {
    const item = config.selectedItem
    const bottom = document.createElement('div')
    bottom.className = 'overlay__bottom'

    // Modifier chips
    if (item.modifiers) {
      for (const [key, options] of Object.entries(item.modifiers)) {
        if (!options || options.length === 0) continue
        const row = document.createElement('div')
        row.className = 'overlay__mod-row'

        const modLabel = document.createElement('span')
        modLabel.className = 'overlay__mod-label'
        modLabel.textContent = MODIFIER_LABELS[key] ?? key

        const chips = document.createElement('div')
        chips.className = 'overlay__mod-chips'
        for (const opt of options) {
          const chip = document.createElement('button')
          chip.className = `overlay__chip ${config.modifiers[key] === opt ? 'overlay__chip--active' : ''}`
          chip.type = 'button'
          chip.textContent = opt
          chip.addEventListener('click', () => dispatch({ type: 'SET_MODIFIER', key, value: opt }))
          chips.appendChild(chip)
        }
        row.append(modLabel, chips)
        bottom.appendChild(row)
      }
    }

    // Tier selector
    if (item.priceTiers && item.priceTiers.length > 0) {
      const row = document.createElement('div')
      row.className = 'overlay__mod-row'
      const tierLabel = document.createElement('span')
      tierLabel.className = 'overlay__mod-label'
      tierLabel.textContent = 'Qty'
      const chips = document.createElement('div')
      chips.className = 'overlay__mod-chips'
      for (const t of item.priceTiers) {
        const chip = document.createElement('button')
        chip.className = `overlay__chip ${config.tier?.quantity === t.quantity ? 'overlay__chip--active' : ''}`
        chip.type = 'button'
        chip.textContent = `${t.quantity} · ${formatPrice(t.price)}`
        chip.addEventListener('click', () => dispatch({ type: 'SELECT_TIER', tier: t }))
        chips.appendChild(chip)
      }
      row.append(tierLabel, chips)
      bottom.appendChild(row)
    }

    // Price
    const priceEl = document.createElement('div')
    priceEl.className = 'overlay__price'
    priceEl.textContent = formatPrice(config.tier?.price ?? item.price)
    bottom.appendChild(priceEl)

    el.appendChild(bottom)
  }

  return el
}
