import { withErrorBoundary } from '@systemfsoftware/react-error-boundary'
import { describe, it, vi } from '@systemfsoftware/vitest'
import { step } from '@systemfsoftware/vitest/integration'
import { act, cleanup } from '@testing-library/react'
import { createRef, forwardRef, type PropsWithChildren, type Ref, useImperativeHandle } from 'react'
import { createRoot } from 'react-dom/client'
import type { Opaque } from './__fixtures__/opaque'

describe('withErrorBoundary', () => {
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

  function MaybeThrows({ children = 'Children' }: PropsWithChildren) {
    if (shouldThrow) {
      throw valueToThrow
    }
    return children
  }

  function render() {
    const ErrorBoundary = withErrorBoundary(MaybeThrows, {
      fallback: <div>Error</div>,
    })

    act(() => {
      root.render(<ErrorBoundary />)
    })
  }

  it('Should_RenderChildren_When_CreatedHocRendersWithoutError', function*({ expect }) {
    arrange1()
    render()
    yield* expect(container.textContent).toBe('Children')
  })

  it('Should_CatchErrors_When_CreatedHocChildThrows', function*({ expect }) {
    arrange1()
    shouldThrow = true
    render()
    yield* expect(container.textContent).toBe('Error')
  })

  it('Should_ForwardRefs_When_WrappedComponentTakesHandle', function*({ expect }) {
    arrange1()
    type Handle = { getFoo: () => string }
    type Props = { foo: string }

    const TestHandleComponent = forwardRef<Handle, Props>(({ foo }, ref) => {
      useImperativeHandle(ref, () => ({
        getFoo: () => foo,
      }))
      return null
    })

    const Wrapped = withErrorBoundary(TestHandleComponent, {
      fallback: <div>Error</div>,
    })

    const ref = createRef<Handle>()

    act(() => {
      root.render(<Wrapped foo='abc' ref={ref} />)
    })

    yield* expect(ref.current?.getFoo()).toBe('abc')
  })

  it('Should_PreserveDefaultedAndRequiredProps_When_ComponentDeclaresDefaultProps', function*({ expect }) {
    arrange1()
    type Handle = { props: { label: string; prefix: string } }

    const Defaulted = forwardRef<Handle, { label?: string; prefix: string }>(
      ({ label = 'default', prefix }, ref) => {
        useImperativeHandle(ref, () => ({ props: { label, prefix } }))
        return prefix + label
      },
    )

    const Wrapped = withErrorBoundary(Defaulted, { fallback: null })
    const ref = createRef<Handle>()

    const invalidElements = [
      // @ts-expect-error Props without defaults must still be required.
      <Wrapped key='missing-required-prop' />,
      // @ts-expect-error Defaulted props must retain their declared type.
      <Wrapped key='wrong-type' prefix='' label={123} />,
    ]

    yield* expect(invalidElements.length).toBe(2)

    act(() => root.render(<Wrapped prefix='Label: ' ref={ref} />))
    yield* step(
      expect({ text: container.textContent, props: ref.current?.props }).toEqual({
        text: 'Label: default',
        props: { prefix: 'Label: ', label: 'default' },
      }),
    )

    act(() => root.render(<Wrapped prefix='Label: ' label='custom' />))
    yield* step(expect(container.textContent).toBe('Label: custom'))
  })

  it('Should_ForwardRefs_When_ComponentTakesRefProp', function*({ expect }) {
    arrange1()
    type Handle = { getFoo: () => string }

    function TestFunctionComponent({ foo, ref }: { foo: string; ref?: Ref<Handle> }) {
      useImperativeHandle(ref, () => ({
        getFoo: () => foo,
      }))
      return foo
    }

    const Wrapped = withErrorBoundary(TestFunctionComponent, {
      fallback: <div>Error</div>,
    })

    const ref = createRef<Handle>()

    act(() => {
      root.render(<Wrapped foo='abc' ref={ref} />)
    })

    yield* expect(ref.current?.getFoo()).toBe('abc')
  })

  it('Should_ForwardRefs_When_ComponentIsForwardRef', function*({ expect }) {
    arrange1()
    type Handle = { getFoo: () => string }

    const TestForwardRefComponent = forwardRef(({ foo }: { foo: string }, ref: Ref<Handle>) => {
      useImperativeHandle(ref, () => ({
        getFoo: () => foo,
      }))
      return null
    })

    const Wrapped = withErrorBoundary(TestForwardRefComponent, {
      fallback: <div>Error</div>,
    })

    const ref = createRef<Handle>()

    act(() => {
      root.render(<Wrapped foo='abc' ref={ref} />)
    })

    yield* expect(ref.current?.getFoo()).toBe('abc')
  })
})
