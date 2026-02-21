import type { Category } from '../../client/types'
import type { Action } from '../../state/actions'
import { Card } from '../shared/Card'
import './CategorySelect.scss'

export function CategorySelect(
  categories: Category[],
  dispatch: (a: Action) => void,
): HTMLElement {
  const el = document.createElement('section')
  el.className = 'category-select'

  const heading = document.createElement('h1')
  heading.className = 'category-select__title'
  heading.textContent = 'What are you craving?'
  el.appendChild(heading)

  const grid = document.createElement('div')
  grid.className = 'category-select__grid'

  for (const cat of categories) {
    const inner = document.createElement('div')
    inner.className = 'category-select__card-inner'

    const name = document.createElement('span')
    name.className = 'category-select__name'
    name.textContent = cat.displayName

    const count = document.createElement('span')
    count.className = 'category-select__count'
    count.textContent = `${cat.items.filter((i) => i.isAvailable).length} items`

    if (cat.displayNameLocal) {
      const local = document.createElement('span')
      local.className = 'category-select__local'
      local.textContent = cat.displayNameLocal
      inner.append(name, local, count)
    } else {
      inner.append(name, count)
    }

    grid.appendChild(Card(inner, () => dispatch({ type: 'SELECT_CATEGORY', categoryId: cat._id })))
  }

  el.appendChild(grid)
  return el
}
