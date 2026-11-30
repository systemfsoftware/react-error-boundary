import type { Opaque } from '../opaque'

export function getErrorMessage(thrown: Opaque): string | undefined {
  if (typeof thrown === 'string') {
    return thrown
  }
  return messageOf(thrown)
}

function messageOf(thrown: Opaque): string | undefined {
  if (!isObjectValue(thrown)) {
    return undefined
  }
  return stringMessage(thrown)
}

function stringMessage(value: object): string | undefined {
  return hasStringMessage(value) ? value.message : undefined
}

function hasStringMessage(value: object): value is object & { message: string } {
  return 'message' in value && typeof value.message === 'string'
}

function isObjectValue(value: Opaque): value is object {
  return typeof value === 'object' && value !== null
}
