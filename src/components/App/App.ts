import type { State, BuilderConfig } from '../../state/machine'
import type { Action } from '../../state/actions'
import { Builder } from '../Builder/Builder'
import './App.scss'

export function App(
  state: State,
  dispatch: (a: Action) => void,
): HTMLElement {
  const el = document.createElement('div')
  el.className = 'app'

  switch (state.step) {
    case 'loading': {
      const loader = document.createElement('div')
      loader.className = 'app__loading'
      const dot = document.createElement('div')
      dot.className = 'app__loading-dot'
      const text = document.createElement('span')
      text.textContent = 'Loading menu…'
      loader.append(dot, text)
      el.appendChild(loader)
      break
    }

    case 'builder':
      el.appendChild(Builder(state.config, dispatch))
      break
  }

  return el
}

export function ErrorView(
  message: string,
  onRetry: () => void,
): HTMLElement {
  const el = document.createElement('div')
  el.className = 'app__error'

  const text = document.createElement('p')
  text.textContent = message

  const btn = document.createElement('button')
  btn.className = 'app__retry'
  btn.type = 'button'
  btn.textContent = '↻ Try Again'
  btn.addEventListener('click', onRetry)

  el.append(text, btn)
  return el
}
