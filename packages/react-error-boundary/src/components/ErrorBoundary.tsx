import { Component, createElement, type ErrorInfo, type ReactNode } from 'react'
import type { Opaque } from '../opaque'
import type { ErrorBoundaryProps, FallbackProps } from '../types'
import { hasArrayChanged } from '../utils/hasArrayChanged'
import { ErrorBoundaryContextProvider } from './ErrorBoundaryContextProvider'

const isDevelopment = import.meta.env.DEV

type ResetDetails = Parameters<NonNullable<ErrorBoundaryProps['onReset']>>[0]

type ErrorBoundaryState =
  | {
    didCatch: true
    error: Opaque
    resetKeys: Opaque[] | undefined
  }
  | {
    didCatch: false
    error: null
    resetKeys: Opaque[] | undefined
  }

function initialErrorBoundaryState(resetKeys: Opaque[] | undefined): ErrorBoundaryState {
  return { didCatch: false, error: null, resetKeys }
}

/**
 * A reusable React [error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) component.
 * Wrap this component around other React components to "catch" errors and render a fallback UI.
 *
 * Catches errors thrown while rendering the tree below it.
 *
 * Does not catch errors from:
 * - Server-side rendering
 * - Event handlers
 * - The error boundary itself
 * - Async code that runs after rendering, like `setTimeout` callbacks or unresolved promises
 *
 * Event handler and async errors:
 *
 * - Use `useErrorBoundary` to pass caught errors to the nearest boundary
 * - In React 19, errors thrown from a function passed to the `startTransition` function returned by `useTransition`
 *   are caught by the nearest boundary
 *
 * ℹ️ The component provides several ways to render a fallback: `fallback`, `fallbackRender`, and `FallbackComponent`.
 * Refer to the documentation to determine which is best for your application.
 *
 * ℹ️ This is a **client component**. You can only pass props to it that are serializable or use it in files that have a `"use client";` directive.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)

    this.state = initialErrorBoundaryState(props.resetKeys)
  }

  static getDerivedStateFromError(error: Error) {
    return { didCatch: true, error }
  }

  static getDerivedStateFromProps(props: ErrorBoundaryProps, state: ErrorBoundaryState): ErrorBoundaryState | null {
    return nextStateForResetKeys(state, props.resetKeys)
  }

  // An arrow property keeps `this` bound without a bind call, and gives the fallback one stable reference.
  resetErrorBoundary = (...args: Opaque[]): void => {
    if (this.state.didCatch) {
      this.notifyReset({ args, reason: 'imperative-api' })

      this.setState({ didCatch: false, error: null })
    }
  }

  componentDidCatch(error: Opaque, info: ErrorInfo) {
    this.props.onError?.(error, info)
  }

  getSnapshotBeforeUpdate(prevProps: ErrorBoundaryProps, prevState: ErrorBoundaryState): null {
    if (this.shouldReportKeysReset(prevProps, prevState)) {
      this.notifyReset({
        next: this.props.resetKeys,
        prev: prevProps.resetKeys,
        reason: 'keys',
      })
    }

    return null
  }

  componentDidUpdate(): void {}

  render() {
    const { children } = this.props
    const { didCatch, error } = this.state

    const childToRender = didCatch ? this.renderFallback(error) : children

    return createElement(
      ErrorBoundaryContextProvider,
      {
        didCatch,
        error,
        resetErrorBoundary: this.resetErrorBoundary,
      },
      childToRender,
    )
  }

  private notifyReset(details: ResetDetails) {
    this.props.onReset?.(details)
  }

  private shouldReportKeysReset(prevProps: ErrorBoundaryProps, prevState: ErrorBoundaryState): boolean {
    return prevState.didCatch && hasArrayChanged(prevProps.resetKeys, this.props.resetKeys)
  }

  private renderFallback(error: Opaque): ReactNode {
    return renderFallbackFor(this.props, {
      error,
      resetErrorBoundary: this.resetErrorBoundary,
    })
  }
}

function nextStateForResetKeys(state: ErrorBoundaryState, resetKeys: Opaque[] | undefined): ErrorBoundaryState | null {
  return hasArrayChanged(state.resetKeys, resetKeys) ? stateAfterKeysChange(state, resetKeys) : null
}

function stateAfterKeysChange(state: ErrorBoundaryState, resetKeys: Opaque[] | undefined): ErrorBoundaryState {
  return state.didCatch ? { didCatch: false, error: null, resetKeys } : { ...state, resetKeys }
}

function renderFallbackFor(props: ErrorBoundaryProps, fallbackProps: FallbackProps): ReactNode {
  if (typeof props.fallbackRender === 'function') {
    return props.fallbackRender(fallbackProps)
  }
  return renderComponentOrStatic(props, fallbackProps)
}

function renderComponentOrStatic(props: ErrorBoundaryProps, fallbackProps: FallbackProps): ReactNode {
  if (isPresent(props.FallbackComponent)) {
    return createElement(props.FallbackComponent, fallbackProps)
  }
  return renderStaticFallback(props, fallbackProps.error)
}

function renderStaticFallback(props: ErrorBoundaryProps, error: Opaque): ReactNode {
  if ('fallback' in props) {
    return renderFallbackProp(props.fallback)
  }
  reportInDevelopment('react-error-boundary requires either a fallback, fallbackRender, or FallbackComponent prop')
  throw error
}

function renderFallbackProp(fallback: ReactNode): ReactNode {
  if (fallback === undefined) {
    reportInDevelopment('react-error-boundary received an undefined fallback. Pass null to explicitly render nothing.')
  }
  return fallback
}

function reportInDevelopment(message: string) {
  if (isDevelopment) {
    console.error(message)
  }
}

function isPresent<Value>(value: Value | undefined): value is Value {
  return value !== undefined && value !== null
}
