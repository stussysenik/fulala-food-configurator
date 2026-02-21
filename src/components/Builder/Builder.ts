import type { BuilderConfig } from '../../state/machine'
import { getAvailableItems } from '../../state/machine'
import type { Action } from '../../state/actions'
import type { MenuItem } from '../../client/types'
import { Chip } from '../shared/Chip'
import { AllergenBadge } from '../shared/Badge'
import './Builder.scss'

const ALLERGEN_LABELS: Record<number, string> = {
  1: 'Gluten', 2: 'Shellfish', 3: 'Eggs', 4: 'Fish',
  5: 'Peanuts', 6: 'Soy', 7: 'Milk', 8: 'Nuts',
  9: 'Celery', 10: 'Mustard', 11: 'Sesame', 12: 'Sulphites',
  13: 'Lupin', 14: 'Molluscs',
}

const MODIFIER_EMOJI: Record<string, string> = {
  noodleType: '🍜', spiceLevel: '🌶️', brothType: '🥣',
  temperature: '🌡️', fryingDegree: '🔥',
}

const MODIFIER_LABELS: Record<string, string> = {
  noodleType: 'Noodle', spiceLevel: 'Spice', brothType: 'Broth',
  temperature: 'Temp', fryingDegree: 'Fry',
}

function formatPrice(p: number): string {
  return `${p} Kč`
}

export function Builder(
  config: BuilderConfig,
  dispatch: (a: Action) => void,
): HTMLElement {
  const el = document.createElement('div')
  el.className = 'builder'

  // ─── Header bar ───
  const header = document.createElement('header')
  header.className = 'builder__header'
  const logo = document.createElement('h1')
  logo.className = 'builder__logo'
  logo.textContent = 'Fulala'
  const sub = document.createElement('span')
  sub.className = 'builder__sub'
  sub.textContent = 'configurator'
  logo.appendChild(sub)
  header.appendChild(logo)
  el.appendChild(header)

  // ─── Allergen filter strip ───
  const filterStrip = document.createElement('div')
  filterStrip.className = 'builder__filters'
  const filterLabel = document.createElement('span')
  filterLabel.className = 'builder__filter-label'
  filterLabel.textContent = 'bez / without:'
  filterStrip.appendChild(filterLabel)

  // Collect all allergens from data
  const allAllergens = new Set<number>()
  for (const cat of config.categories) {
    for (const item of cat.items) {
      item.allergenNumbers?.forEach((a) => allAllergens.add(a))
    }
  }
  const sortedAllergens = [...allAllergens].sort((a, b) => a - b)

  for (const num of sortedAllergens) {
    const isActive = config.allergenFilter.includes(num)
    const chip = document.createElement('button')
    chip.className = `builder__allergen-chip ${isActive ? 'builder__allergen-chip--active' : ''}`
    chip.type = 'button'
    chip.title = `${isActive ? 'Allow' : 'Exclude'} ${ALLERGEN_LABELS[num] ?? num}`
    chip.innerHTML = `<span class="builder__allergen-num">${num}</span>`
    chip.addEventListener('click', () => dispatch({ type: 'TOGGLE_ALLERGEN', allergenNumber: num }))
    filterStrip.appendChild(chip)
  }
  el.appendChild(filterStrip)

  // ─── Category tabs ───
  const catTabs = document.createElement('div')
  catTabs.className = 'builder__cat-tabs'
  for (const cat of config.categories) {
    const tab = document.createElement('button')
    tab.className = `builder__cat-tab ${cat._id === config.selectedCategory?._id ? 'builder__cat-tab--active' : ''}`
    tab.type = 'button'
    tab.textContent = cat.displayName
    tab.addEventListener('click', () => dispatch({ type: 'SELECT_CATEGORY', categoryId: cat._id }))
    catTabs.appendChild(tab)
  }
  el.appendChild(catTabs)

  // ─── Main visual area ───
  const main = document.createElement('div')
  main.className = 'builder__main'

  // Left: item picker (scrollable)
  const picker = document.createElement('div')
  picker.className = 'builder__picker'
  const available = getAvailableItems(config)

  for (const item of available) {
    const btn = document.createElement('button')
    btn.className = `builder__item ${item._id === config.selectedItem?._id ? 'builder__item--selected' : ''}`
    btn.type = 'button'

    const name = document.createElement('span')
    name.className = 'builder__item-name'
    name.textContent = item.name

    const meta = document.createElement('span')
    meta.className = 'builder__item-meta'
    const parts: string[] = []
    if (item.nameChinese) parts.push(item.nameChinese)
    parts.push(formatPrice(item.price))
    meta.textContent = parts.join(' · ')

    btn.append(name, meta)
    btn.addEventListener('click', () => dispatch({ type: 'SELECT_ITEM', item }))
    picker.appendChild(btn)
  }

  if (available.length === 0) {
    const empty = document.createElement('div')
    empty.className = 'builder__empty'
    empty.textContent = 'No items match your filters'
    picker.appendChild(empty)
  }

  main.appendChild(picker)

  // Center: hero visual + modifiers
  const center = document.createElement('div')
  center.className = 'builder__center'

  if (config.selectedItem) {
    const item = config.selectedItem

    // Hero food card
    const hero = document.createElement('div')
    hero.className = 'builder__hero'

    const heroName = document.createElement('div')
    heroName.className = 'builder__hero-name'
    heroName.textContent = item.name

    if (item.nameChinese) {
      const cn = document.createElement('div')
      cn.className = 'builder__hero-chinese'
      cn.textContent = item.nameChinese
      hero.append(heroName, cn)
    } else {
      hero.appendChild(heroName)
    }

    if (item.description) {
      const desc = document.createElement('div')
      desc.className = 'builder__hero-desc'
      desc.textContent = item.description
      hero.appendChild(desc)
    }

    // Allergen badges row
    if (item.allergenNumbers && item.allergenNumbers.length > 0) {
      const badges = document.createElement('div')
      badges.className = 'builder__hero-badges'
      for (const num of item.allergenNumbers) {
        badges.appendChild(AllergenBadge(num))
      }
      hero.appendChild(badges)
    }

    center.appendChild(hero)

    // Modifier panels — each is a tappable row
    if (item.modifiers) {
      const modsEl = document.createElement('div')
      modsEl.className = 'builder__modifiers'

      for (const [key, options] of Object.entries(item.modifiers)) {
        if (!options || options.length === 0) continue

        const row = document.createElement('div')
        row.className = 'builder__mod-row'

        const label = document.createElement('span')
        label.className = 'builder__mod-label'
        label.textContent = `${MODIFIER_EMOJI[key] ?? '⚙️'} ${MODIFIER_LABELS[key] ?? key}`

        const chips = document.createElement('div')
        chips.className = 'builder__mod-chips'

        for (const opt of options) {
          chips.appendChild(
            Chip(opt, config.modifiers[key] === opt, () =>
              dispatch({ type: 'SET_MODIFIER', key, value: opt }),
            ),
          )
        }

        row.append(label, chips)
        modsEl.appendChild(row)
      }

      center.appendChild(modsEl)
    }

    // Tier selector
    if (item.priceTiers && item.priceTiers.length > 0) {
      const tierEl = document.createElement('div')
      tierEl.className = 'builder__tiers'

      const tierLabel = document.createElement('span')
      tierLabel.className = 'builder__mod-label'
      tierLabel.textContent = '📦 Quantity'

      const tierChips = document.createElement('div')
      tierChips.className = 'builder__mod-chips'

      for (const t of item.priceTiers) {
        tierChips.appendChild(
          Chip(
            `${t.quantity} — ${formatPrice(t.price)}`,
            config.tier?.quantity === t.quantity,
            () => dispatch({ type: 'SELECT_TIER', tier: t }),
          ),
        )
      }

      tierEl.append(tierLabel, tierChips)
      center.appendChild(tierEl)
    }

    // Price display — the big number
    const priceBar = document.createElement('div')
    priceBar.className = 'builder__price-bar'

    const priceLabel = document.createElement('span')
    priceLabel.className = 'builder__price-label'
    priceLabel.textContent = 'Total'

    const priceValue = document.createElement('span')
    priceValue.className = 'builder__price-value'
    priceValue.textContent = formatPrice(config.tier?.price ?? item.price)

    priceBar.append(priceLabel, priceValue)
    center.appendChild(priceBar)
  }

  main.appendChild(center)
  el.appendChild(main)

  return el
}
