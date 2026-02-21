import './Badge.scss'

export function AllergenBadge(number: number): HTMLElement {
  const el = document.createElement('span')
  el.className = 'badge badge--allergen'
  el.textContent = String(number)
  el.title = `Allergen ${number}`
  return el
}

export function DietaryBadge(tag: string): HTMLElement {
  const ABBREVIATIONS: Record<string, string> = {
    'gluten-free': 'GF',
    'vegetarian': 'V',
    'vegan': 'VG',
    'dairy-free': 'DF',
    'contains-seafood': '🦐',
    'contains-pork': '🐷',
    'halal': 'H',
  }
  const el = document.createElement('span')
  el.className = 'badge badge--dietary'
  el.textContent = ABBREVIATIONS[tag] ?? tag
  el.title = tag
  return el
}

export function FeaturedBadge(): HTMLElement {
  const el = document.createElement('span')
  el.className = 'badge badge--featured'
  el.textContent = '★'
  el.title = 'Featured'
  return el
}

export function SweetBadge(): HTMLElement {
  const el = document.createElement('span')
  el.className = 'badge badge--sweet'
  el.textContent = '🍮'
  el.title = 'Sweet'
  return el
}
