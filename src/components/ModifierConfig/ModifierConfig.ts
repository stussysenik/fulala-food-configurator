import type { MenuItem } from '../../client/types'
import type { Action } from '../../state/actions'
import { Chip } from '../shared/Chip'
import './ModifierConfig.scss'

const LABELS: Record<string, string> = {
  noodleType: 'Noodle Type',
  spiceLevel: 'Spice Level',
  brothType: 'Broth',
  temperature: 'Temperature',
  fryingDegree: 'Frying',
}

export function ModifierConfig(
  item: MenuItem,
  modifiers: Record<string, string>,
  dispatch: (a: Action) => void,
): HTMLElement {
  const el = document.createElement('section')
  el.className = 'modifier-config'

  const header = document.createElement('div')
  header.className = 'modifier-config__header'

  const back = document.createElement('button')
  back.className = 'modifier-config__back'
  back.type = 'button'
  back.textContent = '← Back'
  back.addEventListener('click', () => dispatch({ type: 'BACK' }))

  const heading = document.createElement('h2')
  heading.className = 'modifier-config__title'
  heading.textContent = `Configure: ${item.name}`

  header.append(back, heading)
  el.appendChild(header)

  if (item.modifiers) {
    for (const [key, options] of Object.entries(item.modifiers)) {
      if (!options || options.length === 0) continue

      const group = document.createElement('div')
      group.className = 'modifier-config__group'

      const label = document.createElement('h3')
      label.className = 'modifier-config__label'
      label.textContent = LABELS[key] ?? key

      const chips = document.createElement('div')
      chips.className = 'modifier-config__chips'

      for (const opt of options) {
        chips.appendChild(
          Chip(opt, modifiers[key] === opt, () =>
            dispatch({ type: 'SET_MODIFIER', key, value: opt }),
          ),
        )
      }

      group.append(label, chips)
      el.appendChild(group)
    }
  }

  const confirm = document.createElement('button')
  confirm.className = 'modifier-config__confirm'
  confirm.type = 'button'
  confirm.textContent = 'Continue →'
  confirm.addEventListener('click', () => dispatch({ type: 'CONFIRM_MODIFIERS' }))
  el.appendChild(confirm)

  return el
}
