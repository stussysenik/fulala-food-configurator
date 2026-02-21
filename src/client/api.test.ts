import { describe, it, expect } from 'vitest'
import type { Category, MenuItem, FullMenu } from './types'
import fixture from './__fixtures__/full-menu.json'

function parseFullMenu(raw: typeof fixture): FullMenu {
  return { categories: raw.value as unknown as Category[] }
}

describe('menu-data-client contract', () => {
  const menu = parseFullMenu(fixture)

  it('parses fixture into FullMenu with categories', () => {
    expect(menu.categories).toBeInstanceOf(Array)
    expect(menu.categories.length).toBeGreaterThanOrEqual(2)
  })

  describe('Category shape', () => {
    const cat = menu.categories[0]

    it('has required fields', () => {
      expect(cat._id).toBeTypeOf('string')
      expect(cat.name).toBeTypeOf('string')
      expect(cat.displayName).toBeTypeOf('string')
      expect(cat.sortOrder).toBeTypeOf('number')
    })

    it('has optional displayNameLocal', () => {
      expect(cat.displayNameLocal).toBeTypeOf('string')
    })

    it('has nested items array', () => {
      expect(cat.items).toBeInstanceOf(Array)
      expect(cat.items.length).toBeGreaterThan(0)
    })
  })

  describe('MenuItem with priceTiers', () => {
    const item = menu.categories[0].items[0] // Har Gow

    it('has required fields', () => {
      expect(item._id).toBeTypeOf('string')
      expect(item.name).toBeTypeOf('string')
      expect(item.price).toBeTypeOf('number')
      expect(item.categoryId).toBeTypeOf('string')
      expect(item.isAvailable).toBe(true)
    })

    it('has priceTiers with quantity and price', () => {
      expect(item.priceTiers).toBeInstanceOf(Array)
      expect(item.priceTiers!.length).toBe(3)
      expect(item.priceTiers![0]).toEqual(
        expect.objectContaining({ quantity: '4ks', price: 126 }),
      )
    })

    it('has allergenNumbers and allergenCodes', () => {
      expect(item.allergenNumbers).toEqual([1, 2, 6, 11])
      expect(item.allergenCodes).toEqual(['1a', '2', '6', '11'])
    })

    it('has nameChinese', () => {
      expect(item.nameChinese).toBeTypeOf('string')
      expect(item.nameChinese!.length).toBeGreaterThan(0)
    })
  })

  describe('MenuItem with modifiers', () => {
    const noodleCat = menu.categories.find((c) => c.name === 'noodle-soups')!
    const noodleItem = noodleCat.items.find(
      (i) => i.name === 'Fresh Noodles with Braised Beef Brisket',
    )!

    it('has modifiers object with typed arrays', () => {
      expect(noodleItem.modifiers).toBeDefined()
      expect(noodleItem.modifiers!.noodleType).toBeInstanceOf(Array)
      expect(noodleItem.modifiers!.spiceLevel).toBeInstanceOf(Array)
      expect(noodleItem.modifiers!.brothType).toBeInstanceOf(Array)
      expect(noodleItem.modifiers!.temperature).toBeInstanceOf(Array)
    })

    it('has noodleType options', () => {
      expect(noodleItem.modifiers!.noodleType).toContain('hand-pulled')
      expect(noodleItem.modifiers!.noodleType).toContain('thick')
    })

    it('is featured', () => {
      expect(noodleItem.isFeatured).toBe(true)
    })
  })

  describe('Sweet item', () => {
    const sweetItem = menu.categories[0].items.find((i) => i.isSweet)

    it('exists and has isSweet flag', () => {
      expect(sweetItem).toBeDefined()
      expect(sweetItem!.isSweet).toBe(true)
      expect(sweetItem!.name).toBe('Steamed Custard Bun')
    })
  })

  describe('Gluten-free item', () => {
    const noodleCat = menu.categories.find((c) => c.name === 'noodle-soups')!
    const gfItem = noodleCat.items.find((i) => i.isGlutenFree)

    it('exists and has isGlutenFree flag', () => {
      expect(gfItem).toBeDefined()
      expect(gfItem!.isGlutenFree).toBe(true)
    })
  })
})
