import { withErrorBoundary } from '@systemfsoftware/react-error-boundary'
import { type ComponentType, forwardRef, memo, type ReactNode } from 'react'
import { describe, expect, it } from 'tstyche'

type Props = { readonly label: string; readonly count?: number }
type Handle = { readonly focus: () => void }

declare const ComponentTypeProps: ComponentType<Props>
declare function FunctionComponent(props: Props): ReactNode

const Forwarded = forwardRef<Handle, Props>(function Forwarded(_props, _ref) {
  return null
})
const Memoized = memo(FunctionComponent)

describe('withErrorBoundary', () => {
  it('Should_RefuseAMissingRequiredProp_When_TheComponentComesFirst', () => {
    const Wrapped = withErrorBoundary(ComponentTypeProps, { fallback: null })

    expect(Wrapped).type.toAcceptProps({ label: 'label' })
    expect(Wrapped).type.not.toAcceptProps({})
  })

  it('Should_RefuseAMissingRequiredProp_When_TheBoundaryPropsComeFirst', () => {
    const Wrapped = withErrorBoundary({ fallback: null })(ComponentTypeProps)

    expect(Wrapped).type.toAcceptProps({ label: 'label' })
    expect(Wrapped).type.not.toAcceptProps({})
  })

  it('Should_RefuseAMissingRequiredProp_When_TheComponentIsAFunction', () => {
    const Wrapped = withErrorBoundary({ fallback: null })(FunctionComponent)

    expect(Wrapped).type.toAcceptProps({ label: 'label' })
    expect(Wrapped).type.not.toAcceptProps({})
  })

  it('Should_RefuseAMissingRequiredProp_When_TheComponentIsForwarded', () => {
    const Wrapped = withErrorBoundary({ fallback: null })(Forwarded)

    expect(Wrapped).type.toAcceptProps({ label: 'label' })
    expect(Wrapped).type.not.toAcceptProps({})
  })

  it('Should_RefuseAMissingRequiredProp_When_TheComponentIsMemoized', () => {
    const Wrapped = withErrorBoundary({ fallback: null })(Memoized)

    expect(Wrapped).type.toAcceptProps({ label: 'label' })
    expect(Wrapped).type.not.toAcceptProps({})
  })
})
