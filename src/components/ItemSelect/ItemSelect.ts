import type { Category, MenuItem } from '../../client/types'
import type { Action } from '../../state/actions'
import { Card } from '../shared/Card'
import { FeaturedBadge, SweetBadge } from '../shared/Badge'
import './ItemSelect.scss'

function formatPrice(price: number): string {
  return `${price} Kč`
}

export function ItemSelect(
  category: Category,
  items: MenuItem[],
  dispatch: (a: Action) => void,
): HTMLElement {
  const el = document.createElement('section')
  el.className = 'item-select'

  const header = document.createElement('div')
  header.className = 'item-select__header'

  const back = document.createElement('button')
  back.className = 'item-select__back'
  back.type = 'button'
  back.textContent = '← Back'
  back.addEventListener('click', () => dispatch({ type: 'BACK' }))

  const heading = document.createElement('h2')
  heading.className = 'item-select__title'
  heading.textContent = category.displayName

  header.append(back, heading)
  el.appendChild(header)

  if (items.length === 0) {
    const empty = document.createElement('p')
    empty.className = 'item-select__empty'
    empty.textContent = 'No items available right now'
    el.appendChild(empty)
    return el
  }

  const list = document.createElement('div')
  list.className = 'item-select__list'

  for (const item of items) {
    const inner = document.createElement('div')
    inner.className = 'item-select__card-inner'

    const top = document.createElement('div')
    top.className = 'item-select__top'

    const nameRow = document.createElement('div')
    nameRow.className = 'item-select__name-row'

    const name = document.createElement('span')
    name.className = 'item-select__name'
    name.textContent = item.name

    nameRow.appendChild(name)

    if (item.nameChinese) {
      const cn = document.createElement('span')
      cn.className = 'item-select__chinese'
      cn.textContent = item.nameChinese
      nameRow.appendChild(cn)
    }

    const badges = document.createElement('span')
    badges.className = 'item-select__badges'
    if (item.isFeatured) badges.appendChild(FeaturedBadge())
    if (item.isSweet) badges.appendChild(SweetBadge())

    top.append(nameRow, badges)
    inner.appendChild(top)

    if (item.description) {
      const desc = document.createElement('p')
      desc.className = 'item-select__desc'
      desc.textContent = item.description
      inner.appendChild(desc)
    }

    const price = document.createElement('span')
    price.className = 'item-select__price'
    price.textContent = formatPrice(item.price)
    if (item.quantity) price.textContent += ` / ${item.quantity}`
    inner.appendChild(price)

    list.appendChild(Card(inner, () => dispatch({ type: 'SELECT_ITEM', item })))
  }

  el.appendChild(list)
  return el
}
