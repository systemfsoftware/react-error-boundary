import { type ComponentProps, type ComponentRef, type ComponentType, createElement, forwardRef, type JSX } from 'react'
import { ErrorBoundary } from '../components/ErrorBoundary'
import type { ErrorBoundaryProps } from '../types'

export function withErrorBoundary<
  // ComponentProps and ComponentRef are themselves constrained by
  // JSXElementConstructor<any>, so the parameter they read has to be too.
  Type extends ComponentType<any>,
>(Component: Type, errorBoundaryProps: ErrorBoundaryProps) {
  type Props = JSX.LibraryManagedAttributes<Type, ComponentProps<Type>>

  const Wrapped = forwardRef<ComponentRef<Type>, Props>((props, ref) =>
    createElement(
      ErrorBoundary,
      errorBoundaryProps,
      createElement(Component, { ...props, ref }),
    )
  )

  // Format for display in DevTools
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
