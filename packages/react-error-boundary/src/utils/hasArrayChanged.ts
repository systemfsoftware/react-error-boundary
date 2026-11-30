import type { Opaque } from '../opaque'

export function hasArrayChanged(prev: readonly Opaque[] | undefined, next: readonly Opaque[] | undefined): boolean
export function hasArrayChanged(next: readonly Opaque[] | undefined): (prev: readonly Opaque[] | undefined) => boolean
export function hasArrayChanged(
  ...args:
    | readonly [prev: readonly Opaque[] | undefined, next: readonly Opaque[] | undefined]
    | readonly [next: readonly Opaque[] | undefined]
): boolean | ((prev: readonly Opaque[] | undefined) => boolean) {
  if (args.length === 2) {
    const [prev, next] = args
    return !haveSameItems(itemsOrEmpty(prev), itemsOrEmpty(next))
  }
  const [next] = args
  return (prev) => !haveSameItems(itemsOrEmpty(prev), itemsOrEmpty(next))
}

function itemsOrEmpty(items: readonly Opaque[] | undefined): readonly Opaque[] {
  return items === undefined ? [] : items
}

function haveSameItems(a: readonly Opaque[], b: readonly Opaque[]): boolean {
  return a.length === b.length && a.every((item, index) => Object.is(item, b[index]))
}
if (import.meta.vitest !== undefined) {
  const { it } = globalThis.inSourceProperty
  const { blank, finite, flag, items, keyList, signed } = globalThis.inSourceProperty.schemas

  const isZero = (value: number): boolean => value === 0
  const isRightZero = (_left: number, right: number): boolean => isZero(right)
  const bothZero = (left: number, right: number): boolean => isZero(left) && isZero(right)
  const isOppositeZeros = (left: number, right: number): boolean => bothZero(left, right) && !Object.is(left, right)

  it.prop(
    '∀keys_Copy_=keys',
    { of: [items], subject: hasArrayChanged },
    (changed, [keys]) => changed(keys, [...keys]) === false,
  )

  it.prop(
    '∀blank_Pair_=empty',
    {
      of: [blank, blank],
      subject: hasArrayChanged,
      cover: {
        leftAbsent: [(left) => left === undefined, 0.05],
        leftEmpty: [(left) => left !== undefined, 0.05],
        rightAbsent: [(_, right) => right === undefined, 0.05],
        rightEmpty: [(_, right) => right !== undefined, 0.05],
      },
    },
    (changed, [left, right]) => changed(left, right) === false,
  )

  it.prop(
    '∀items_Prepend_≠items',
    { of: [items], subject: hasArrayChanged },
    (changed, [list]) => changed(list, [{}, ...list]) === true,
  )

  it.prop(
    '∀pair_Order_=swap',
    { of: [keyList, keyList], subject: hasArrayChanged },
    (changed, [left, right]) => changed(left, right) === changed(right, left),
  )

  it.prop(
    '∀n_Reflexive_=n',
    { of: [finite], subject: hasArrayChanged },
    (changed, [value]) => changed([value], [value]) === false,
  )

  it.prop(
    '∀sign_Flip_≠same',
    {
      of: [signed, signed],
      subject: hasArrayChanged,
      cover: {
        negativeLeft: [(left) => left < 0, 0.05],
        zeroLeft: [isZero, 0.05],
        zeroRight: [isRightZero, 0.05],
        oppositeZeros: [isOppositeZeros, 0.05],
        positiveLeft: [(left) => left > 0, 0.05],
      },
    },
    (changed, [left, right]) => changed([left], [right]) === !Object.is(left, right),
  )

  it.prop(
    '∀list_Flag_=differ',
    { of: [items, flag], subject: hasArrayChanged },
    (changed, [list, changedList]) => changed(list, changedList ? [{}, ...list] : list) === changedList,
  )
}
