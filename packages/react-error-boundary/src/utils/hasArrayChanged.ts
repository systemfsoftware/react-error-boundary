import fc from 'fast-check'
import type { Opaque } from '../opaque'

/**
 * Whether two optional key arrays differ. An absent array counts as empty, and items compare with `Object.is`.
 */
export function hasArrayChanged(prev: Opaque[] | undefined, next: Opaque[] | undefined): boolean {
  return !haveSameItems(itemsOrEmpty(prev), itemsOrEmpty(next))
}

function itemsOrEmpty(items: Opaque[] | undefined): Opaque[] {
  return items === undefined ? [] : items
}

function haveSameItems(a: Opaque[], b: Opaque[]): boolean {
  return a.length === b.length && a.every((item, index) => Object.is(item, b[index]))
}

if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest

  describe('hasArrayChanged', () => {
    it('Should_ReportNoChange_When_AnArrayIsComparedWithItself', () => {
      fc.assert(
        fc.property(fc.array(fc.anything()), (items) => {
          expect(hasArrayChanged(items, items)).toBe(false)
        }),
      )
    })

    it('Should_ReportNoChange_When_ItemsMatchPositionByObjectIs', () => {
      fc.assert(
        fc.property(fc.array(fc.anything()), (items) => {
          expect(hasArrayChanged(items, [...items])).toBe(false)
        }),
      )
    })

    it('Should_ReportChange_When_LengthDiffers', () => {
      fc.assert(
        fc.property(fc.array(fc.anything()), fc.anything(), (items, extra) => {
          expect(hasArrayChanged(items, [...items, extra])).toBe(true)
        }),
      )
    })

    it('Should_TreatAbsentAsEmpty_When_OneSideIsUndefined', () => {
      fc.assert(
        fc.property(fc.array(fc.anything()), (items) => {
          expect(hasArrayChanged(undefined, items)).toBe(items.length > 0)
          expect(hasArrayChanged(items, undefined)).toBe(items.length > 0)
        }),
      )
    })
  })
}
