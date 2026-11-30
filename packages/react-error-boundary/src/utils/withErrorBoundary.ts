import {
  type ComponentRef,
  type ComponentType,
  createElement,
  forwardRef,
  type ForwardRefExoticComponent,
  type JSX,
  type PropsWithoutRef,
  type RefAttributes,
} from 'react'
import { jsx } from 'react/jsx-runtime'
import { ErrorBoundary } from '../components/ErrorBoundary'
import type { ErrorBoundaryProps } from '../types'

type WrappedComponent<Props extends object, Type extends ComponentType<Props>> = ForwardRefExoticComponent<
  PropsWithoutRef<JSX.LibraryManagedAttributes<Type, Props>> & RefAttributes<ComponentRef<Type>>
>

export function withErrorBoundary<Props extends object, Type extends ComponentType<Props>>(
  Component: Type & ComponentType<Props>,
  errorBoundaryProps: ErrorBoundaryProps,
): WrappedComponent<Props, Type>
export function withErrorBoundary(
  errorBoundaryProps: ErrorBoundaryProps,
): <Props extends object, Type extends ComponentType<Props>>(
  Component: Type & ComponentType<Props>,
) => WrappedComponent<Props, Type>
export function withErrorBoundary(
  ...args:
    | readonly [Component: ComponentType<object>, errorBoundaryProps: ErrorBoundaryProps]
    | readonly [errorBoundaryProps: ErrorBoundaryProps]
) {
  if (args.length === 2) {
    const [Component, errorBoundaryProps] = args
    return wrapComponent(Component, errorBoundaryProps)
  }
  const [errorBoundaryProps] = args
  return (Component: ComponentType<object>) => wrapComponent(Component, errorBoundaryProps)
}

function wrapComponent<Props extends object, Type extends ComponentType<Props>>(
  Component: Type & ComponentType<Props>,
  errorBoundaryProps: ErrorBoundaryProps,
): WrappedComponent<Props, Type> {
  const Wrapped = forwardRef<ComponentRef<Type>, JSX.LibraryManagedAttributes<Type, Props>>((props, ref) =>
    createElement(ErrorBoundary, errorBoundaryProps, jsx(Component, { ...props, ref }))
  )

  Wrapped.displayName = `withErrorBoundary(${displayNameOf(Component)})`

  return Wrapped
}

function displayNameOf(Component: { readonly displayName?: string | undefined; readonly name: string }): string {
  return firstNonEmpty(Component.displayName, Component.name)
}

function firstNonEmpty(...names: (string | undefined)[]): string {
  return names.find(isNonEmpty) ?? 'Unknown'
}

function isNonEmpty(name: string | undefined): name is string {
  return name !== undefined && name !== ''
}
