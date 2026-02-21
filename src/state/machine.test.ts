import { describe, it, expect } from 'vitest'
import { createStore, transition, getAvailableItems, type Store } from './machine'
import type { Category, MenuItem } from '../client/types'

const dumplingItem: MenuItem = {
  _id: 'item-1', name: 'Har Gow', price: 189, quantity: '6ks',
  categoryId: 'cat-1', sortOrder: 1, isAvailable: true,
  priceTiers: [
    { quantity: '4ks', price: 126 },
    { quantity: '6ks', price: 189 },
    { quantity: '12ks', price: 378 },
  ],
  allergenNumbers: [1, 2, 6, 11],
}

const noodleItem: MenuItem = {
  _id: 'item-2', name: 'Beef Brisket Noodles', price: 319,
  categoryId: 'cat-2', sortOrder: 1, isAvailable: true, isFeatured: true,
  modifiers: {
    noodleType: ['thin', 'flat', 'thick', 'hand-pulled'],
    spiceLevel: ['mild', 'medium', 'hot', 'extra-hot'],
    brothType: ['clear', 'bone', 'spicy'],
    temperature: ['hot', 'cold'],
  },
  allergenNumbers: [1, 6],
}

const gfItem: MenuItem = {
  _id: 'item-3', name: 'GF Rice Noodles', price: 289,
  categoryId: 'cat-2', sortOrder: 2, isAvailable: true, isGlutenFree: true,
  allergenNumbers: [6],
}

const unavailableItem: MenuItem = {
  _id: 'item-4', name: 'Sold Out', price: 100,
  categoryId: 'cat-1', sortOrder: 3, isAvailable: false,
}

const categories: Category[] = [
  {
    _id: 'cat-1', name: 'steamed-dumplings', displayName: 'STEAMED DUMPLINGS',
    sortOrder: 1, isActive: true, items: [dumplingItem, unavailableItem],
  },
  {
    _id: 'cat-2', name: 'noodle-soups', displayName: 'NOODLE SOUPS',
    sortOrder: 2, isActive: true, items: [noodleItem, gfItem],
  },
]

describe('builder state machine', () => {
  it('initial state is loading', () => {
    expect(createStore().state.step).toBe('loading')
  })

  describe('DATA_LOADED', () => {
    it('transitions to builder with first category and item selected', () => {
      let store = createStore()
      store = transition(store, { type: 'DATA_LOADED', categories })
      expect(store.state.step).toBe('builder')
      if (store.state.step === 'builder') {
        expect(store.state.config.selectedCategory?._id).toBe('cat-1')
        expect(store.state.config.selectedItem?.name).toBe('Har Gow')
        expect(store.state.config.allergenFilter).toEqual([])
      }
    })
  })

  describe('SELECT_CATEGORY', () => {
    it('switches category and picks first available item', () => {
      let store = createStore()
      store = transition(store, { type: 'DATA_LOADED', categories })
      store = transition(store, { type: 'SELECT_CATEGORY', categoryId: 'cat-2' })
      if (store.state.step === 'builder') {
        expect(store.state.config.selectedCategory?._id).toBe('cat-2')
        expect(store.state.config.selectedItem?.name).toBe('Beef Brisket Noodles')
        expect(store.state.config.modifiers).toEqual({})
      }
    })
  })

  describe('SELECT_ITEM', () => {
    it('selects item and resets modifiers', () => {
      let store = createStore()
      store = transition(store, { type: 'DATA_LOADED', categories })
      store = transition(store, { type: 'SELECT_CATEGORY', categoryId: 'cat-2' })
      store = transition(store, { type: 'SET_MODIFIER', key: 'spiceLevel', value: 'hot' })
      store = transition(store, { type: 'SELECT_ITEM', item: gfItem })
      if (store.state.step === 'builder') {
        expect(store.state.config.selectedItem?.name).toBe('GF Rice Noodles')
        expect(store.state.config.modifiers).toEqual({})
        expect(store.state.config.tier?.price).toBe(289)
      }
    })
  })

  describe('SET_MODIFIER', () => {
    it('accumulates modifier selections', () => {
      let store = createStore()
      store = transition(store, { type: 'DATA_LOADED', categories })
      store = transition(store, { type: 'SELECT_CATEGORY', categoryId: 'cat-2' })
      store = transition(store, { type: 'SET_MODIFIER', key: 'spiceLevel', value: 'hot' })
      store = transition(store, { type: 'SET_MODIFIER', key: 'noodleType', value: 'flat' })
      if (store.state.step === 'builder') {
        expect(store.state.config.modifiers).toEqual({ spiceLevel: 'hot', noodleType: 'flat' })
      }
    })
  })

  describe('SELECT_TIER', () => {
    it('updates price tier', () => {
      let store = createStore()
      store = transition(store, { type: 'DATA_LOADED', categories })
      store = transition(store, { type: 'SELECT_TIER', tier: { quantity: '12ks', price: 378 } })
      if (store.state.step === 'builder') {
        expect(store.state.config.tier).toEqual({ quantity: '12ks', price: 378 })
      }
    })
  })

  describe('TOGGLE_ALLERGEN', () => {
    it('adds allergen to filter', () => {
      let store = createStore()
      store = transition(store, { type: 'DATA_LOADED', categories })
      store = transition(store, { type: 'TOGGLE_ALLERGEN', allergenNumber: 1 })
      if (store.state.step === 'builder') {
        expect(store.state.config.allergenFilter).toEqual([1])
      }
    })

    it('removes allergen from filter on second toggle', () => {
      let store = createStore()
      store = transition(store, { type: 'DATA_LOADED', categories })
      store = transition(store, { type: 'TOGGLE_ALLERGEN', allergenNumber: 1 })
      store = transition(store, { type: 'TOGGLE_ALLERGEN', allergenNumber: 1 })
      if (store.state.step === 'builder') {
        expect(store.state.config.allergenFilter).toEqual([])
      }
    })

    it('switches selected item if current is filtered out', () => {
      let store = createStore()
      store = transition(store, { type: 'DATA_LOADED', categories })
      // Select noodle category (items have allergens 1,6 and 6)
      store = transition(store, { type: 'SELECT_CATEGORY', categoryId: 'cat-2' })
      // Filter out allergen 1 (gluten) — Beef Brisket has it, GF Rice doesn't
      store = transition(store, { type: 'TOGGLE_ALLERGEN', allergenNumber: 1 })
      if (store.state.step === 'builder') {
        expect(store.state.config.selectedItem?.name).toBe('GF Rice Noodles')
      }
    })
  })

  describe('getAvailableItems', () => {
    it('filters by availability and allergens', () => {
      let store = createStore()
      store = transition(store, { type: 'DATA_LOADED', categories })
      store = transition(store, { type: 'SELECT_CATEGORY', categoryId: 'cat-2' })
      store = transition(store, { type: 'TOGGLE_ALLERGEN', allergenNumber: 1 })
      if (store.state.step === 'builder') {
        const items = getAvailableItems(store.state.config)
        expect(items).toHaveLength(1)
        expect(items[0].name).toBe('GF Rice Noodles')
      }
    })
  })

  describe('RESET', () => {
    it('returns to initial selection', () => {
      let store = createStore()
      store = transition(store, { type: 'DATA_LOADED', categories })
      store = transition(store, { type: 'SELECT_CATEGORY', categoryId: 'cat-2' })
      store = transition(store, { type: 'TOGGLE_ALLERGEN', allergenNumber: 6 })
      store = transition(store, { type: 'RESET' })
      if (store.state.step === 'builder') {
        expect(store.state.config.selectedCategory?._id).toBe('cat-1')
        expect(store.state.config.allergenFilter).toEqual([])
      }
    })
  })
})
