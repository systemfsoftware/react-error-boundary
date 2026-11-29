import {
  ErrorBoundary,
  type ErrorBoundaryPropsWithComponent,
  type ErrorBoundaryPropsWithFallback,
  type ErrorBoundaryPropsWithRender,
  type FallbackProps,
  getErrorMessage,
  type OnErrorCallback,
} from '@systemfsoftware/react-error-boundary'
import { describe, it, vi } from '@systemfsoftware/vitest'
import { step } from '@systemfsoftware/vitest/integration'
import { act, cleanup } from '@testing-library/react'
import { createRef, type PropsWithChildren, type ReactElement, type RefObject } from 'react'
import { createRoot } from 'react-dom/client'
import type { Mock } from 'vitest'
import type { Opaque } from './__fixtures__/opaque'

describe('ErrorBoundary', () => {
  let container: HTMLDivElement
  let root: ReturnType<typeof createRoot>
  let shouldThrow = true
  let valueToThrow: Opaque

  function arrange1() {
    // Each test gets a fresh DOM: the previous test's trees are unmounted before this one renders.
    cleanup()
    // @ts-expect-error This is a React internal
    global.IS_REACT_ACT_ENVIRONMENT = true

    // Don't clutter the console with expected error text
    vi.spyOn(console, 'error').mockImplementation(() => {
      // No-op
    })

    container = document.createElement('div')
    root = createRoot(container)
    shouldThrow = false
    valueToThrow = new Error('💥💥💥')
  }

  function MaybeThrows({ children }: PropsWithChildren) {
    if (shouldThrow) {
      throw valueToThrow
    }
    return children
  }

  it('Should_RenderChildren_When_ChildDoesNotThrow', function*({ expect }) {
    arrange1()
    const container = document.createElement('div')
    const root = createRoot(container)
    act(() => {
      root.render(
        <ErrorBoundary fallback={<div>Error</div>}>
          <MaybeThrows>Content</MaybeThrows>
        </ErrorBoundary>,
      )
    })

    yield* expect(container.textContent).toBe('Content')
  })

  describe('fallback props', () => {
    let errorBoundaryRef: RefObject<ErrorBoundary | null>

    function arrange2() {
      errorBoundaryRef = createRef<ErrorBoundary | null>()
    }

    function render(props: Omit<ErrorBoundaryPropsWithFallback, 'fallback'>) {
      act(() => {
        root.render(
          <ErrorBoundary {...props} fallback='Error' ref={errorBoundaryRef}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        )
      })
    }

    it('Should_CallOnErrorProp_When_OnErrorIsProvided', function*({ expect }) {
      arrange1()
      arrange2()
      shouldThrow = true

      const onError: Mock<OnErrorCallback> = vi.fn()

      render({ onError })

      yield* expect({
        calls: onError.mock.calls,
        message: getErrorMessage(onError.mock.calls[0]?.[0]),
      }).toEqual({
        calls: [[valueToThrow, expect.objectContaining({ componentStack: expect.any(String) })]],
        message: '💥💥💥',
      })
    })

    it('Should_CallOnReset_When_ResetViaImperativeApi', function*({ expect }) {
      arrange1()
      arrange2()
      shouldThrow = true

      const onReset: Mock<(...args: Opaque[]) => void> = vi.fn()

      render({ onReset })
      yield* expect(onReset.mock.calls).toEqual([])

      act(() => errorBoundaryRef.current?.resetErrorBoundary('abc', 123))

      yield* step(expect(onReset.mock.calls).toEqual([[{ args: ['abc', 123], reason: 'imperative-api' }]]))
    })

    it('Should_CallOnReset_When_ResetViaResetKeys', function*({ expect }) {
      arrange1()
      arrange2()
      shouldThrow = false

      const onReset: Mock<(...args: Opaque[]) => void> = vi.fn()

      render({ onReset, resetKeys: [1] })
      yield* expect(onReset.mock.calls).toEqual([])

      // It should not be called if the keys change without an error
      render({ onReset, resetKeys: [2] })
      yield* step(expect(onReset.mock.calls).toEqual([]))

      shouldThrow = true

      render({ onReset, resetKeys: [2] })
      yield* step(expect(onReset.mock.calls).toEqual([]))

      shouldThrow = false

      render({ onReset, resetKeys: [3] })
      yield* step(expect(onReset.mock.calls).toEqual([[{ next: [3], prev: [2], reason: 'keys' }]]))
    })
  })

  describe('"fallback" element', () => {
    function render(props: Omit<ErrorBoundaryPropsWithFallback, 'fallback'> = {}) {
      act(() => {
        root.render(
          <ErrorBoundary {...props} fallback={<div>Error</div>}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        )
      })
    }

    it('Should_RenderFallback_When_ErrorIsThrown', function*({ expect }) {
      arrange1()
      shouldThrow = true
      render()
      yield* expect(container.textContent).toBe('Error')
    })

    it('Should_ReRenderChildren_When_ResetViaResetKeys', function*({ expect }) {
      arrange1()
      shouldThrow = true
      render({ resetKeys: [1] })

      shouldThrow = false
      yield* expect(container.textContent).toBe('Error')

      render({ resetKeys: [2] })
      yield* step(expect(container.textContent).toBe('Content'))
    })

    it('Should_CatchErrors_When_ThrownAgainAfterReset', function*({ expect }) {
      arrange1()
      shouldThrow = true
      render({ resetKeys: [1] })
      yield* expect(container.textContent).toBe('Error')

      render({ resetKeys: [2] })
      yield* step(expect(container.textContent).toBe('Error'))
    })

    it('Should_RenderNothing_When_FallbackIsNull', function*({ expect }) {
      arrange1()
      shouldThrow = true
      act(() => {
        root.render(
          <ErrorBoundary fallback={null}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        )
      })
      yield* expect(container.textContent).toBe('')
    })

    it(
      'Should_LogErrorAndAcceptUndefinedFallback_When_FallbackPropIsExplicitlyUndefined',
      function*({ expect }) {
        arrange1()
        shouldThrow = true
        const onError: Mock<OnErrorCallback> = vi.fn()
        const onOuterError: Mock<OnErrorCallback> = vi.fn()

        act(() => {
          root.render(
            <ErrorBoundary fallback='Outer fallback' onError={onOuterError}>
              <ErrorBoundary fallback={undefined} onError={onError}>
                <MaybeThrows>Content</MaybeThrows>
              </ErrorBoundary>
            </ErrorBoundary>,
          )
        })

        yield* expect({
          text: container.textContent,
          innerErrors: onError.mock.calls,
          outerErrors: onOuterError.mock.calls,
          logged: vi.mocked(console.error).mock.calls,
        }).toEqual({
          text: '',
          innerErrors: [[valueToThrow, expect.objectContaining({ componentStack: expect.any(String) })]],
          outerErrors: [],
          logged: expect.arrayContaining([
            ['react-error-boundary received an undefined fallback. Pass null to explicitly render nothing.'],
          ]),
        })
      },
    )

    it('Should_StillPropagateErrors_When_NoFallbackPropIsProvided', function*({ expect }) {
      arrange1()
      shouldThrow = true
      const onOuterError: Mock<OnErrorCallback> = vi.fn()

      act(() => {
        root.render(
          <ErrorBoundary fallback='Outer fallback' onError={onOuterError}>
            {/* @ts-expect-error Test missing fallback props from JavaScript callers. */}
            <ErrorBoundary>
              <MaybeThrows>Content</MaybeThrows>
            </ErrorBoundary>
          </ErrorBoundary>,
        )
      })

      yield* expect({
        text: container.textContent,
        outerErrors: onOuterError.mock.calls,
        logged: vi.mocked(console.error).mock.calls,
      }).toEqual({
        text: 'Outer fallback',
        outerErrors: [[valueToThrow, expect.objectContaining({ componentStack: expect.any(String) })]],
        logged: expect.arrayContaining([
          ['react-error-boundary requires either a fallback, fallbackRender, or FallbackComponent prop'],
        ]),
      })
    })
  })

  describe('"FallbackComponent"', () => {
    let fallbackComponent: Mock<(props: FallbackProps) => ReactElement>
    let lastRenderedError: Opaque = null
    let lastRenderedResetErrorBoundary: FallbackProps['resetErrorBoundary'] | null = null

    function render(props: Omit<ErrorBoundaryPropsWithComponent, 'FallbackComponent'> = {}) {
      act(() => {
        root.render(
          <ErrorBoundary {...props} FallbackComponent={fallbackComponent}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        )
      })
    }

    function arrange3() {
      lastRenderedError = null
      lastRenderedResetErrorBoundary = null

      fallbackComponent = vi.fn()
      fallbackComponent.mockImplementation(({ error, resetErrorBoundary }: FallbackProps) => {
        lastRenderedError = error
        lastRenderedResetErrorBoundary = resetErrorBoundary

        return <div>FallbackComponent</div>
      })
    }

    it('Should_RenderFallback_When_ErrorIsThrown', function*({ expect }) {
      arrange1()
      arrange3()
      shouldThrow = true
      render()
      yield* expect({ message: getErrorMessage(lastRenderedError), text: container.textContent }).toEqual({
        message: '💥💥💥',
        text: 'FallbackComponent',
      })
    })

    it('Should_ReRenderChildren_When_ResetViaProp', function*({ expect }) {
      arrange1()
      arrange3()
      shouldThrow = true
      render()
      yield* expect({
        message: getErrorMessage(lastRenderedError),
        text: container.textContent,
        reset: lastRenderedResetErrorBoundary,
      }).toEqual({ message: '💥💥💥', text: 'FallbackComponent', reset: expect.any(Function) })

      act(() => {
        shouldThrow = false
        lastRenderedResetErrorBoundary?.()
      })

      yield* step(expect(container.textContent).toBe('Content'))
    })

    it('Should_ReRenderChildren_When_ResetViaResetKeys', function*({ expect }) {
      arrange1()
      arrange3()
      shouldThrow = true
      render({ resetKeys: [1] })
      yield* expect({ message: getErrorMessage(lastRenderedError), text: container.textContent }).toEqual({
        message: '💥💥💥',
        text: 'FallbackComponent',
      })

      shouldThrow = false
      render({ resetKeys: [2] })
      yield* step(expect(container.textContent).toBe('Content'))
    })
  })

  describe('"fallbackRender" render prop', () => {
    let lastRenderedError: Opaque = null
    let lastRenderedResetErrorBoundary: FallbackProps['resetErrorBoundary'] | null = null
    let fallbackRender: Mock<(props: FallbackProps) => ReactElement>

    function render(props: Omit<ErrorBoundaryPropsWithRender, 'fallbackRender'> = {}) {
      act(() => {
        root.render(
          <ErrorBoundary {...props} fallbackRender={fallbackRender}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        )
      })
    }

    function arrange4() {
      lastRenderedError = null
      lastRenderedResetErrorBoundary = null

      fallbackRender = vi.fn()
      fallbackRender.mockImplementation(({ error, resetErrorBoundary }: FallbackProps) => {
        lastRenderedError = error
        lastRenderedResetErrorBoundary = resetErrorBoundary

        return <div>fallbackRender</div>
      })
    }

    it('Should_RenderFallback_When_ErrorIsThrown', function*({ expect }) {
      arrange1()
      arrange4()
      shouldThrow = true
      render()
      yield* expect({
        message: getErrorMessage(lastRenderedError),
        rendered: fallbackRender.mock.calls,
        text: container.textContent,
      }).toEqual({
        message: '💥💥💥',
        rendered: expect.arrayContaining([[{ error: valueToThrow, resetErrorBoundary: expect.any(Function) }]]),
        text: 'fallbackRender',
      })
    })

    it('Should_ReRenderChildren_When_ResetViaProp', function*({ expect }) {
      arrange1()
      arrange4()
      shouldThrow = true
      render()
      yield* expect({
        message: getErrorMessage(lastRenderedError),
        rendered: fallbackRender.mock.calls,
        text: container.textContent,
        reset: lastRenderedResetErrorBoundary,
      }).toEqual({
        message: '💥💥💥',
        rendered: expect.arrayContaining([[{ error: valueToThrow, resetErrorBoundary: expect.any(Function) }]]),
        text: 'fallbackRender',
        reset: expect.any(Function),
      })

      act(() => {
        shouldThrow = false
        lastRenderedResetErrorBoundary?.()
      })

      yield* step(expect(container.textContent).toBe('Content'))
    })

    it('Should_ReRenderChildren_When_ResetViaResetKeys', function*({ expect }) {
      arrange1()
      arrange4()
      shouldThrow = true
      render({ resetKeys: [1] })
      yield* expect({
        message: getErrorMessage(lastRenderedError),
        rendered: fallbackRender.mock.calls,
        text: container.textContent,
      }).toEqual({
        message: '💥💥💥',
        rendered: expect.arrayContaining([[{ error: valueToThrow, resetErrorBoundary: expect.any(Function) }]]),
        text: 'fallbackRender',
      })

      shouldThrow = false
      render({ resetKeys: [2] })
      yield* step(expect(container.textContent).toBe('Content'))
    })
  })

  describe('thrown values', () => {
    let lastRenderedError: Opaque = null
    let lastRenderedResetErrorBoundary: FallbackProps['resetErrorBoundary'] | null = null
    let fallbackRender: (props: FallbackProps) => ReactElement
    let onError: Mock<OnErrorCallback>

    function arrange5() {
      lastRenderedError = null
      lastRenderedResetErrorBoundary = null

      onError = vi.fn()

      fallbackRender = ({ error, resetErrorBoundary }: FallbackProps) => {
        lastRenderedError = error
        lastRenderedResetErrorBoundary = resetErrorBoundary

        return <div>Error</div>
      }
    }

    function render(props: Omit<ErrorBoundaryPropsWithRender, 'fallbackRender' | 'onError'> = {}) {
      act(() => {
        root.render(
          <ErrorBoundary {...props} fallbackRender={fallbackRender} onError={onError}>
            <MaybeThrows>Content</MaybeThrows>
          </ErrorBoundary>,
        )
      })
    }

    it('Should_SupportThrownStrings_When_StringIsThrown', function*({ expect }) {
      arrange1()
      arrange5()
      shouldThrow = true
      valueToThrow = 'String error'

      render()

      yield* expect({
        lastRenderedError,
        errors: onError.mock.calls,
        text: container.textContent,
      }).toEqual({
        lastRenderedError: 'String error',
        errors: [['String error', expect.objectContaining({ componentStack: expect.any(String) })]],
        text: 'Error',
      })
    })

    it('Should_SupportThrownNullOrUndefinedValues_When_NullIsThrown', function*({ expect }) {
      arrange1()
      arrange5()
      shouldThrow = true
      valueToThrow = null

      render()

      yield* expect({
        lastRenderedError,
        errors: onError.mock.calls,
        text: container.textContent,
      }).toEqual({
        lastRenderedError: null,
        errors: [[null, expect.objectContaining({ componentStack: expect.any(String) })]],
        text: 'Error',
      })
    })

    it('Should_ReRenderChildren_When_NullCaughtBoundaryResetViaProp', function*({ expect }) {
      arrange1()
      arrange5()
      shouldThrow = true
      valueToThrow = null

      render()
      yield* expect(container.textContent).toBe('Error')

      act(() => {
        shouldThrow = false
        lastRenderedResetErrorBoundary?.()
      })

      yield* step(expect(container.textContent).toBe('Content'))
    })

    it(
      'Should_ReRenderChildren_When_NullCaughtBoundaryResetViaResetKeys',
      function*({ expect }) {
        arrange1()
        arrange5()
        shouldThrow = true
        valueToThrow = null

        render({ resetKeys: [1] })
        yield* expect(container.textContent).toBe('Error')

        shouldThrow = false
        render({ resetKeys: [2] })
        yield* step(expect(container.textContent).toBe('Content'))
      },
    )
  })

  // TODO Various cases with resetKeys changing (length, order, etc)
  // TODO Nested error boundaries if a fallback throws
})
