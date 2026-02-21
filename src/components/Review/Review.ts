import type { MenuItem, PriceTier } from '../../client/types'
import type { Action } from '../../state/actions'
import { Chip } from '../shared/Chip'
import { AllergenBadge, DietaryBadge } from '../shared/Badge'
import './Review.scss'

function formatPrice(price: number): string {
  return `${price} Kč`
}

export function Review(
  item: MenuItem,
  modifiers: Record<string, string>,
  tier: PriceTier,
  dispatch: (a: Action) => void,
): HTMLElement {
  const el = document.createElement('section')
  el.className = 'review'

  const heading = document.createElement('h2')
  heading.className = 'review__title'
  heading.textContent = 'Your Selection'
  el.appendChild(heading)

  const card = document.createElement('div')
  card.className = 'review__card'

  // Item name + Chinese
  const nameRow = document.createElement('div')
  nameRow.className = 'review__name-row'

  const name = document.createElement('span')
  name.className = 'review__name'
  name.textContent = item.name
  nameRow.appendChild(name)

  if (item.nameChinese) {
    const cn = document.createElement('span')
    cn.className = 'review__chinese'
    cn.textContent = item.nameChinese
    nameRow.appendChild(cn)
  }
  card.appendChild(nameRow)

  if (item.description) {
    const desc = document.createElement('p')
    desc.className = 'review__desc'
    desc.textContent = item.description
    card.appendChild(desc)
  }

  // Selected modifiers
  const modKeys = Object.entries(modifiers)
  if (modKeys.length > 0) {
    const mods = document.createElement('div')
    mods.className = 'review__modifiers'

    const modLabel = document.createElement('span')
    modLabel.className = 'review__section-label'
    modLabel.textContent = 'Your choices'
    mods.appendChild(modLabel)

    const chipRow = document.createElement('div')
    chipRow.className = 'review__chip-row'
    for (const [, value] of modKeys) {
      chipRow.appendChild(Chip(value, true))
    }
    mods.appendChild(chipRow)
    card.appendChild(mods)
  }

  // Allergens
  if (item.allergenNumbers && item.allergenNumbers.length > 0) {
    const allergens = document.createElement('div')
    allergens.className = 'review__allergens'

    const label = document.createElement('span')
    label.className = 'review__section-label'
    label.textContent = 'Allergens'
    allergens.appendChild(label)

    const row = document.createElement('div')
    row.className = 'review__badge-row'
    for (const num of item.allergenNumbers) {
      row.appendChild(AllergenBadge(num))
    }
    allergens.appendChild(row)
    card.appendChild(allergens)
  }

  // Dietary tags
  if (item.dietaryTags && item.dietaryTags.length > 0) {
    const tags = document.createElement('div')
    tags.className = 'review__dietary'

    const row = document.createElement('div')
    row.className = 'review__badge-row'
    for (const tag of item.dietaryTags) {
      row.appendChild(DietaryBadge(tag))
    }
    tags.appendChild(row)
    card.appendChild(tags)
  }

  // Price + tier selection
  const priceSection = document.createElement('div')
  priceSection.className = 'review__price-section'

  if (item.priceTiers && item.priceTiers.length > 0) {
    const tierLabel = document.createElement('span')
    tierLabel.className = 'review__section-label'
    tierLabel.textContent = 'Quantity'
    priceSection.appendChild(tierLabel)

    const tierRow = document.createElement('div')
    tierRow.className = 'review__chip-row'
    for (const t of item.priceTiers) {
      tierRow.appendChild(
        Chip(
          `${t.quantity} — ${formatPrice(t.price)}`,
          tier.quantity === t.quantity,
          () => dispatch({ type: 'SELECT_TIER', tier: t }),
        ),
      )
    }
    priceSection.appendChild(tierRow)
  }

  const priceDisplay = document.createElement('div')
  priceDisplay.className = 'review__price'
  priceDisplay.textContent = formatPrice(tier.price)
  priceSection.appendChild(priceDisplay)

  card.appendChild(priceSection)
  el.appendChild(card)

  // Reset button
  const reset = document.createElement('button')
  reset.className = 'review__reset'
  reset.type = 'button'
  reset.textContent = '↻ Start Over'
  reset.addEventListener('click', () => dispatch({ type: 'RESET' }))
  el.appendChild(reset)

  return el
}
