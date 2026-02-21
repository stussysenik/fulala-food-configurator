import type { Category, MenuItem, PriceTier } from '../client/types'

export type Action =
  | { type: 'DATA_LOADED'; categories: Category[] }
  | { type: 'SELECT_CATEGORY'; categoryId: string }
  | { type: 'SELECT_ITEM'; item: MenuItem }
  | { type: 'SET_MODIFIER'; key: string; value: string }
  | { type: 'CONFIRM_MODIFIERS' }
  | { type: 'SELECT_TIER'; tier: PriceTier }
  | { type: 'TOGGLE_ALLERGEN'; allergenNumber: number }
  | { type: 'HOVER_PART'; part: string | null }
  | { type: 'BACK' }
  | { type: 'RESET' }
