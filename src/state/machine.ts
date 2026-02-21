import type { Category, MenuItem, PriceTier } from '../client/types'
import type { Action } from './actions'

export type State =
  | { step: 'loading' }
  | { step: 'builder'; config: BuilderConfig }

export interface BuilderConfig {
  categories: Category[]
  selectedCategory: Category | null
  selectedItem: MenuItem | null
  modifiers: Record<string, string>
  tier: PriceTier | null
  allergenFilter: number[]  // allergen numbers to EXCLUDE
  hoveredPart: string | null // which part is being hovered for visual feedback
}

export interface Store {
  state: State
  allCategories: Category[]
}

export function createStore(): Store {
  return { state: { step: 'loading' }, allCategories: [] }
}

function defaultTier(item: MenuItem): PriceTier {
  return { quantity: item.quantity ?? '1', price: item.price }
}

function filterByAllergens(items: MenuItem[], exclude: number[]): MenuItem[] {
  if (exclude.length === 0) return items
  return items.filter((item) => {
    if (!item.allergenNumbers) return true
    return !item.allergenNumbers.some((a) => exclude.includes(a))
  })
}

export function getAvailableItems(config: BuilderConfig): MenuItem[] {
  if (!config.selectedCategory) return []
  const items = config.selectedCategory.items.filter((i) => i.isAvailable)
  return filterByAllergens(items, config.allergenFilter)
}

export function transition(store: Store, action: Action): Store {
  const { state, allCategories } = store

  switch (action.type) {
    case 'DATA_LOADED': {
      const categories = action.categories
      const firstCat = categories[0] ?? null
      const firstItem = firstCat?.items.find((i) => i.isAvailable) ?? null
      return {
        allCategories: categories,
        state: {
          step: 'builder',
          config: {
            categories,
            selectedCategory: firstCat,
            selectedItem: firstItem,
            modifiers: {},
            tier: firstItem ? defaultTier(firstItem) : null,
            allergenFilter: [],
            hoveredPart: null,
          },
        },
      }
    }

    case 'SELECT_CATEGORY': {
      if (state.step !== 'builder') return store
      const cat = state.config.categories.find((c) => c._id === action.categoryId)
      if (!cat) return store
      const available = filterByAllergens(
        cat.items.filter((i) => i.isAvailable),
        state.config.allergenFilter,
      )
      const firstItem = available[0] ?? null
      return {
        ...store,
        state: {
          step: 'builder',
          config: {
            ...state.config,
            selectedCategory: cat,
            selectedItem: firstItem,
            modifiers: {},
            tier: firstItem ? defaultTier(firstItem) : null,
          },
        },
      }
    }

    case 'SELECT_ITEM': {
      if (state.step !== 'builder') return store
      return {
        ...store,
        state: {
          step: 'builder',
          config: {
            ...state.config,
            selectedItem: action.item,
            modifiers: {},
            tier: defaultTier(action.item),
          },
        },
      }
    }

    case 'SET_MODIFIER': {
      if (state.step !== 'builder') return store
      return {
        ...store,
        state: {
          step: 'builder',
          config: {
            ...state.config,
            modifiers: { ...state.config.modifiers, [action.key]: action.value },
          },
        },
      }
    }

    case 'SELECT_TIER': {
      if (state.step !== 'builder') return store
      return {
        ...store,
        state: {
          step: 'builder',
          config: { ...state.config, tier: action.tier },
        },
      }
    }

    case 'TOGGLE_ALLERGEN': {
      if (state.step !== 'builder') return store
      const current = state.config.allergenFilter
      const num = action.allergenNumber
      const next = current.includes(num)
        ? current.filter((a) => a !== num)
        : [...current, num]
      // Re-filter current selection
      const cat = state.config.selectedCategory
      let item = state.config.selectedItem
      if (item && item.allergenNumbers?.some((a) => next.includes(a))) {
        // Current item is now filtered out — pick next available
        const available = cat
          ? filterByAllergens(cat.items.filter((i) => i.isAvailable), next)
          : []
        item = available[0] ?? null
      }
      return {
        ...store,
        state: {
          step: 'builder',
          config: {
            ...state.config,
            allergenFilter: next,
            selectedItem: item,
            modifiers: item === state.config.selectedItem ? state.config.modifiers : {},
            tier: item ? defaultTier(item) : null,
          },
        },
      }
    }

    case 'HOVER_PART': {
      if (state.step !== 'builder') return store
      return {
        ...store,
        state: {
          step: 'builder',
          config: { ...state.config, hoveredPart: action.part },
        },
      }
    }

    case 'RESET': {
      if (state.step !== 'builder') return store
      const firstCat = allCategories[0] ?? null
      const firstItem = firstCat?.items.find((i) => i.isAvailable) ?? null
      return {
        ...store,
        state: {
          step: 'builder',
          config: {
            categories: allCategories,
            selectedCategory: firstCat,
            selectedItem: firstItem,
            modifiers: {},
            tier: firstItem ? defaultTier(firstItem) : null,
            allergenFilter: [],
            hoveredPart: null,
          },
        },
      }
    }

    // Legacy actions — no-op in builder mode
    case 'CONFIRM_MODIFIERS':
    case 'BACK':
      return store
  }
}
