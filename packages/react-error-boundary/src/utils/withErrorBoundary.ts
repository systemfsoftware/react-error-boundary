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

export function withErrorBoundary<Props extends object, Type extends ComponentType<Props>>(
  Component: Type & ComponentType<Props>,
  errorBoundaryProps: ErrorBoundaryProps,
): ForwardRefExoticComponent<
  PropsWithoutRef<JSX.LibraryManagedAttributes<Type, Props>> & RefAttributes<ComponentRef<Type>>
> {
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
