import { useContext, useMemo, useState } from 'react'
import { ErrorBoundaryContext } from '../context/ErrorBoundaryContext'
import type { Opaque } from '../opaque'
import { assertErrorBoundaryContext } from '../utils/assertErrorBoundaryContext'

type UseErrorBoundaryState =
  | { error: Opaque; hasError: true }
  | { error: null; hasError: false }

export type UseErrorBoundaryApi = {
  error: Opaque
  resetBoundary: (...args: Opaque[]) => void
  showBoundary: (error: Opaque) => void
}

/**
 * Convenience hook for imperatively showing or dismissing error boundaries.
 *
 * ⚠️ This hook must only be used within an `ErrorBoundary` subtree.
 *
 * @returns The currently visible `error` (if one has been thrown), a `resetBoundary` method to reset and retry the nearest active error boundary, and a `showBoundary` method to display an error in the nearest error boundary
 */
export function useErrorBoundary(): UseErrorBoundaryApi {
  const context = useContext(ErrorBoundaryContext)

  assertErrorBoundaryContext(context)

  const { error, resetErrorBoundary } = context

  const [state, setState] = useState<UseErrorBoundaryState>({
    error: null,
    hasError: false,
  })

  const memoized = useMemo(
    () => ({
      error,
      resetBoundary: (...args: Opaque[]) => {
        resetErrorBoundary(...args)
        setState({ error: null, hasError: false })
      },
      showBoundary: (error: Opaque) =>
        setState({
          error,
          hasError: true,
        }),
    }),
    [error, resetErrorBoundary],
  )

  if (state.hasError) {
    throw state.error
  }

  return memoized
}
