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

function oppositeZero(value: number): number {
  if (Object.is(value, -0)) {
    return 0
  }
  return -0
}
if (import.meta.vitest !== undefined) {
  const { it } = globalThis.inSourceProperty
  const { absent, finite, flag, items, keyList, zero } = globalThis.inSourceProperty.schemas

  it.prop(
    '∀keys_Copy_=keys',
    { of: [items], subject: hasArrayChanged },
    (changed, [keys]) => changed(keys, [...keys]) === false,
  )

  it.prop(
    '∀absent_Empty_=empty',
    { of: [absent], subject: hasArrayChanged },
    (changed, [missing]) => changed(missing, []) === false,
  )

  it.prop(
    '∀empty_Absent_=absent',
    { of: [absent], subject: hasArrayChanged },
    (changed, [missing]) => changed([], missing) === false,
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
    '∀z_Sign_≠zero',
    { of: [zero], subject: hasArrayChanged },
    (changed, [value]) => changed([value], [oppositeZero(value)]) === true,
  )

  it.prop(
    '∀list_Flag_=differ',
    { of: [items, flag], subject: hasArrayChanged },
    (changed, [list, changedList]) => changed(list, changedList ? [{}, ...list] : list) === changedList,
  )
}
