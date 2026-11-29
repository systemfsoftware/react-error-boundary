import {
  ErrorBoundary,
  getErrorMessage,
  useErrorBoundary,
  type UseErrorBoundaryApi,
} from '@systemfsoftware/react-error-boundary'
import { describe, it, vi } from '@systemfsoftware/vitest'
import { step } from '@systemfsoftware/vitest/integration'
import { act, cleanup } from '@testing-library/react'
import { memo, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import type { Opaque } from './__fixtures__/opaque'

describe('useErrorBoundary', () => {
  let container: HTMLDivElement

  function arrange1() {
    // Each test gets a fresh DOM: the previous test's trees are unmounted before this one renders.
    cleanup()
    // @ts-expect-error This is a React internal
    global.IS_REACT_ACT_ENVIRONMENT = true

    vi.spyOn(console, 'error').mockImplementation(() => {
      // Don't clutter the console with expected error text
    })

    container = document.createElement('div')
  }

  function render(content: ReactNode) {
    const root = createRoot(container)
    act(() => {
      root.render(content)
    })
    return root
  }

  it(
    'Should_ActivateAndDeactivateBoundary_When_ShowAndResetBoundaryCalled',
    function*({ expect }) {
      arrange1()
      let resetBoundaryFn: UseErrorBoundaryApi['resetBoundary'] | null = null
      let showBoundaryFn: UseErrorBoundaryApi['showBoundary'] | null = null

      function Child() {
        const { resetBoundary, showBoundary } = useErrorBoundary()

        resetBoundaryFn = resetBoundary
        showBoundaryFn = showBoundary

        return <div>Child</div>
      }

      render(
        <ErrorBoundary fallbackRender={({ error }) => <div>Fallback: {getErrorMessage(error)}</div>}>
          <Child />
        </ErrorBoundary>,
      )
      yield* expect(container.textContent).toBe('Child')

      act(() => {
        showBoundaryFn?.(new Error('Example'))
      })
      yield* step(expect(container.textContent).toBe('Fallback: Example'))

      act(() => {
        resetBoundaryFn?.()
      })
      yield* step(expect(container.textContent).toBe('Child'))
    },
  )

  it('Should_ExposeCurrentError_When_FallbackComponentRenders', function*({ expect }) {
    arrange1()
    const errorToThrow = new Error('Thrown')

    // The components record what they see; the test asserts it once the render has settled.
    const childErrors: Opaque[] = []
    const fallbackErrors: Opaque[] = []

    function Child(): ReactNode {
      const { error } = useErrorBoundary()
      childErrors.push(error)

      throw errorToThrow
    }

    function Fallback() {
      const { error } = useErrorBoundary()
      fallbackErrors.push(error)

      return 'Fallback'
    }

    render(
      <ErrorBoundary FallbackComponent={Fallback}>
        <Child />
      </ErrorBoundary>,
    )

    yield* expect({
      childErrors: [...new Set(childErrors)],
      fallbackErrors: [...new Set(fallbackErrors)],
      text: container.textContent,
    }).toEqual({
      childErrors: [null],
      fallbackErrors: [errorToThrow],
      text: 'Fallback',
    })
  })

  it('Should_NotRerenderMemoizedConsumers_When_BoundaryContextUnchanged', function*({ expect }) {
    arrange1()
    const renderConsumer = vi.fn<(error: Opaque) => void>()
    const Child = memo(function Child() {
      const { error } = useErrorBoundary()
      renderConsumer(error)
      return 'Child'
    })

    const root = render(
      <ErrorBoundary fallback={null}>
        <Child />
      </ErrorBoundary>,
    )
    yield* expect(renderConsumer.mock.calls).toEqual([[null]])

    act(() =>
      root.render(
        <ErrorBoundary fallback={null}>
          <Child />
        </ErrorBoundary>,
      )
    )
    yield* step(expect(renderConsumer.mock.calls).toEqual([[null]]))
    act(() => root.unmount())
  })

  it('Should_NotRerenderMemoizedFallbackConsumers_When_ErrorUnchanged', function*({ expect }) {
    arrange1()
    const error = new Error('Thrown')
    const renderFallback = vi.fn<(error: Opaque) => void>()
    const Fallback = memo(function Fallback() {
      const { error } = useErrorBoundary()
      renderFallback(error)
      return 'Fallback'
    })
    function Throws(): never {
      throw error
    }

    const root = render(
      <ErrorBoundary FallbackComponent={Fallback}>
        <Throws />
      </ErrorBoundary>,
    )
    yield* expect(renderFallback).toHaveBeenLastCalledWith(error)
    const initialRenders = renderFallback.mock.calls.length

    act(() =>
      root.render(
        <ErrorBoundary FallbackComponent={Fallback}>
          <Throws />
        </ErrorBoundary>,
      )
    )
    yield* step(expect(renderFallback.mock.calls).toEqual(Array.from({ length: initialRenders }, () => [error])))
    act(() => root.unmount())
  })
})
