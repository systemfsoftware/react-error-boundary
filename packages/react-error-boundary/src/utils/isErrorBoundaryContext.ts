import type { ErrorBoundaryContextType } from '../context/ErrorBoundaryContext'

export function isErrorBoundaryContext(value: unknown): value is ErrorBoundaryContextType {
  return isObjectValue(value) && hasContextShape(value)
}

function isObjectValue(value: unknown): value is object {
  return typeof value === 'object' && value !== null
}

function hasContextShape(value: object): boolean {
  return hasStateFlags(value) && hasResetFunction(value)
}

function hasStateFlags(value: object): boolean {
  return hasDidCatch(value) && 'error' in value
}

function hasDidCatch(value: object): boolean {
  return typeof Reflect.get(value, 'didCatch') === 'boolean'
}

function hasResetFunction(value: object): boolean {
  return typeof Reflect.get(value, 'resetErrorBoundary') === 'function'
}
