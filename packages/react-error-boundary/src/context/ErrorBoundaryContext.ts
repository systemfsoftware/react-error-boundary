import { createContext } from 'react'
import type { Opaque } from '../opaque'

export type ErrorBoundaryContextType = {
  didCatch: boolean
  error: Opaque
  resetErrorBoundary: (...args: Opaque[]) => void
}

export const ErrorBoundaryContext = createContext<ErrorBoundaryContextType | null>(null)
