import './styles/main.scss'
import { fetchFullMenu } from './client/api'
import { createStore, transition, getAvailableItems, type Store } from './state/machine'
import type { Action } from './state/actions'
import { initPixi, getScene, emitSelection } from './pixi/app'
import { OverlayUI } from './components/Overlay/Overlay'

let store: Store = createStore()
const root = document.querySelector<HTMLDivElement>('#app')!

function syncScene() {
  const scene = getScene()
  if (!scene || store.state.step !== 'builder') return

  const config = store.state.config
  const items = getAvailableItems(config)

  scene.update({
    items,
    selectedId: config.selectedItem?._id ?? null,
    categoryName: config.selectedCategory?.name ?? '',
  })
}

function render() {
  root.innerHTML = ''
  if (store.state.step === 'loading') {
    const loader = document.createElement('div')
    loader.className = 'overlay-loading'
    loader.innerHTML = '<div class="overlay-loading__dot"></div><span>Loading menu…</span>'
    root.appendChild(loader)
  } else if (store.state.step === 'builder') {
    root.appendChild(OverlayUI(store.state.config, dispatch))
  }
}

function dispatch(action: Action) {
  store = transition(store, action)
  render()
  syncScene()

  if (
    action.type === 'SELECT_CATEGORY' ||
    action.type === 'SELECT_ITEM' ||
    action.type === 'SET_MODIFIER' ||
    action.type === 'SELECT_TIER' ||
    action.type === 'TOGGLE_ALLERGEN'
  ) {
    emitSelection()
  }
}

async function boot() {
  render()

  try {
    const [menu] = await Promise.all([fetchFullMenu(), initPixi()])

    // Wire scene selection to dispatch
    const scene = getScene()
    if (scene) {
      scene.setOnSelect((item) => dispatch({ type: 'SELECT_ITEM', item }))
    }

    dispatch({ type: 'DATA_LOADED', categories: menu.categories })
  } catch (err) {
    root.innerHTML = ''
    const el = document.createElement('div')
    el.className = 'overlay-error'
    el.innerHTML = `<p>Couldn't load the menu</p><button onclick="location.reload()">↻ Try Again</button>`
    root.appendChild(el)
  }
}

boot()
