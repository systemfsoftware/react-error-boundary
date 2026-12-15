import {
  ErrorBoundary,
  type FallbackProps,
  getErrorMessage,
  useErrorBoundary,
  withErrorBoundary,
} from '@systemfsoftware/react-error-boundary'
import {
  Component,
  forwardRef,
  type ReactNode,
  type Ref,
  StrictMode,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'

export type FallbackKind = 'static' | 'component' | 'render'
export type ThrownKind = 'error' | 'string' | 'null'

type Thrown = Error | string | null

export function settle(...checks: readonly Promise<void>[]): Promise<void> {
  return Promise.all(checks).then(() => undefined)
}

function thrownValue(kind: ThrownKind): Thrown {
  if (kind === 'string') {
    return 'String error'
  }
  if (kind === 'null') {
    return null
  }
  return new Error('💥💥💥')
}

function shownOf(error: Parameters<typeof getErrorMessage>[0]): string {
  if (error === null) {
    return 'null'
  }
  return getErrorMessage(error) ?? 'no message'
}

function Child({ failing, thrown }: { readonly failing: boolean; readonly thrown: ThrownKind }) {
  if (failing) {
    throw thrownValue(thrown)
  }
  return <p>Content</p>
}

function FallbackView({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role='alert'>
      <p>Something went wrong</p>
      <p>Thrown: {shownOf(error)}</p>
      <button type='button' onClick={() => resetErrorBoundary('note')}>
        Try again
      </button>
    </div>
  )
}

function fallbackProps(kind: FallbackKind) {
  if (kind === 'component') {
    return { FallbackComponent: FallbackView }
  }
  if (kind === 'render') {
    return { fallbackRender: FallbackView }
  }
  return { fallback: <div role='alert'>Something went wrong</div> }
}

export function CatchPage({
  failing,
  kind,
  thrown,
}: {
  readonly failing: boolean
  readonly kind: FallbackKind
  readonly thrown: ThrownKind
}) {
  return (
    <main>
      <ErrorBoundary {...fallbackProps(kind)}>
        <Child failing={failing} thrown={thrown} />
      </ErrorBoundary>
    </main>
  )
}

export function NullFallbackPage() {
  return (
    <main>
      <ErrorBoundary fallback={null}>
        <Child failing thrown='error' />
      </ErrorBoundary>
    </main>
  )
}

export function ResetPage({ initiallyFailing }: { readonly initiallyFailing: boolean }) {
  const [failing, setFailing] = useState(initiallyFailing)
  const [key, setKey] = useState(1)
  const [notice, setNotice] = useState('not reset')
  const boundary = useRef<ErrorBoundary | null>(null)

  return (
    <main>
      <button type='button' onClick={() => setFailing(false)}>
        Let the child render
      </button>
      <button type='button' onClick={() => setFailing(true)}>
        Make the child fail
      </button>
      <button type='button' onClick={() => setKey((current) => current + 1)}>
        Change the reset key
      </button>
      <button type='button' onClick={() => boundary.current?.resetErrorBoundary('note')}>
        Reset from the caller
      </button>
      <output aria-label='Reset notice'>{notice}</output>
      <ErrorBoundary
        fallbackRender={FallbackView}
        onReset={(details) => {
          const fallbackShowing = document.querySelector('[role="alert"]') !== null
          const note = details.reason === 'imperative-api' ? details.args.join(',') : ''
          setNotice(`${details.reason}; fallback ${fallbackShowing ? 'showing' : 'gone'}; ${note}`)
        }}
        ref={boundary}
        resetKeys={[key]}
      >
        <Child failing={failing} thrown='error' />
      </ErrorBoundary>
    </main>
  )
}

export function OrderedResetPage() {
  const [failing, setFailing] = useState(true)
  const [key, setKey] = useState(1)
  const [resets, setResets] = useState(0)
  const [caught, setCaught] = useState(0)

  return (
    <main>
      <button type='button' onClick={() => setKey((current) => current + 1)}>
        Change the reset key
      </button>
      <output aria-label='Reset count'>{resets}</output>
      <output aria-label='Caught count'>{caught}</output>
      <StrictMode>
        <ErrorBoundary
          fallback={<div role='alert'>Something went wrong</div>}
          onError={() => {
            setCaught((current) => current + 1)
          }}
          onReset={() => {
            setResets((current) => current + 1)
            setFailing(false)
          }}
          resetKeys={[key]}
        >
          <Child failing={failing} thrown='error' />
        </ErrorBoundary>
      </StrictMode>
    </main>
  )
}

export function ReportPage({ thrown }: { readonly thrown: ThrownKind }) {
  const [reported, setReported] = useState('unreported')
  const [stack, setStack] = useState('missing')

  return (
    <main>
      <output aria-label='Reported error'>{reported}</output>
      <output aria-label='Component stack'>{stack}</output>
      <ErrorBoundary
        fallback={<div role='alert'>Something went wrong</div>}
        onError={(error, info) => {
          setReported(shownOf(error))
          setStack(componentStackOf(info.componentStack))
        }}
      >
        <Child failing thrown={thrown} />
      </ErrorBoundary>
    </main>
  )
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function rememberLibraryWarning(onMessage: (message: string) => void) {
  const original = console.error
  let recorded = false
  console.error = (...args) => {
    const first = args[0]
    if (!recorded && isString(first) && first.includes('react-error-boundary')) {
      recorded = true
      onMessage(first)
    }
    Reflect.apply(original, console, args)
  }
  return () => {
    console.error = original
  }
}

export function UndefinedFallbackPage() {
  const [warnings, setWarnings] = useState('')
  const [escaped, setEscaped] = useState('contained')
  const restore = useRef<(() => void) | null>(null)
  if (restore.current === null) {
    restore.current = rememberLibraryWarning(setWarnings)
  }

  return (
    <main>
      <output aria-label='Development warnings'>{warnings}</output>
      <output aria-label='Outer boundary'>{escaped}</output>
      <ErrorBoundary
        fallback={<div role='alert'>Outer fallback</div>}
        onError={() => {
          setEscaped('escaped')
        }}
      >
        <ErrorBoundary
          fallback={undefined}
          onError={() => {
            setEscaped('contained')
          }}
        >
          <Child failing thrown='error' />
        </ErrorBoundary>
      </ErrorBoundary>
    </main>
  )
}

export function MissingFallbackPage() {
  const [warnings, setWarnings] = useState('')
  const [outer, setOuter] = useState('quiet')
  const restore = useRef<(() => void) | null>(null)
  if (restore.current === null) {
    restore.current = rememberLibraryWarning(setWarnings)
  }

  return (
    <main>
      <output aria-label='Development warnings'>{warnings}</output>
      <output aria-label='Outer boundary'>{outer}</output>
      <ErrorBoundary
        fallback={<p>Outer fallback</p>}
        onError={(error) => {
          setOuter(shownOf(error))
        }}
      >
        <MissingFallback />
      </ErrorBoundary>
    </main>
  )
}

function MissingFallback() {
  return (
    // @ts-expect-error JavaScript callers can omit every fallback prop.
    <ErrorBoundary>
      <Child failing thrown='error' />
    </ErrorBoundary>
  )
}

function componentStackOf(stack: string | null | undefined): string {
  if (stack === null || stack === undefined || stack.length === 0) {
    return 'missing'
  }
  return 'present'
}

type Handle = { readonly getFoo: () => string }

class ClassHandle extends Component<{ readonly foo: string }> {
  getFoo() {
    return this.props.foo
  }

  render() {
    return null
  }
}

class Defaulted extends Component<{ readonly label: string; readonly prefix: string }> {
  static defaultProps = { label: 'default' }

  render() {
    return <output aria-label='Label'>{this.props.prefix + this.props.label}</output>
  }
}

function FunctionHandle({ foo, ref }: { readonly foo: string; readonly ref?: Ref<Handle> }) {
  useImperativeHandle(ref, () => ({
    getFoo: () => foo,
  }))
  return null
}

const ForwardHandle = forwardRef<Handle, { readonly foo: string }>(({ foo }, ref) => {
  useImperativeHandle(ref, () => ({
    getFoo: () => foo,
  }))
  return null
})

const errorFallback = <div role='alert'>Error</div>
const WrappedClass = withErrorBoundary(ClassHandle, { fallback: errorFallback })
const WrappedFunction = withErrorBoundary(FunctionHandle, { fallback: errorFallback })
const WrappedForward = withErrorBoundary(ForwardHandle, { fallback: errorFallback })
const WrappedDefaulted = withErrorBoundary(Defaulted, { fallback: null })
const WrappedChild = withErrorBoundary(Child, {
  fallback: <div role='alert'>Something went wrong</div>,
})

export function ClassRefPage() {
  const ref = useRef<ClassHandle | null>(null)
  const [read, setRead] = useState('unread')
  return (
    <main>
      <button type='button' onClick={() => setRead(ref.current === null ? 'missing' : ref.current.getFoo())}>
        Read the ref
      </button>
      <output aria-label='Ref value'>{read}</output>
      <WrappedClass foo='abc' ref={ref} />
    </main>
  )
}

export function FunctionRefPage() {
  const ref = useRef<Handle | null>(null)
  const [read, setRead] = useState('unread')
  return (
    <main>
      <button type='button' onClick={() => setRead(ref.current === null ? 'missing' : ref.current.getFoo())}>
        Read the ref
      </button>
      <output aria-label='Ref value'>{read}</output>
      <WrappedFunction foo='abc' ref={ref} />
    </main>
  )
}

export function ForwardRefPage() {
  const ref = useRef<Handle | null>(null)
  const [read, setRead] = useState('unread')
  return (
    <main>
      <button type='button' onClick={() => setRead(ref.current === null ? 'missing' : ref.current.getFoo())}>
        Read the ref
      </button>
      <output aria-label='Ref value'>{read}</output>
      <WrappedForward foo='abc' ref={ref} />
    </main>
  )
}

export function DefaultPropsPage({ label }: { readonly label?: string }) {
  if (label === undefined) {
    return (
      <main>
        <WrappedDefaulted prefix='Label: ' />
      </main>
    )
  }
  return (
    <main>
      <WrappedDefaulted prefix='Label: ' label={label} />
    </main>
  )
}

void function defaultPropsStayRequired() {
  // @ts-expect-error Props without defaults must still be required.
  const missing = <WrappedDefaulted />
  // @ts-expect-error Defaulted props must retain their declared type.
  const wrong = <WrappedDefaulted prefix='' label={123} />
  return [missing, wrong]
}

function EventFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role='alert'>
      <p>Fallback: {getErrorMessage(error)}</p>
      <button type='button' onClick={() => resetErrorBoundary()}>
        Clear the error
      </button>
    </div>
  )
}

export function ShowBoundaryPage() {
  return (
    <main>
      <ErrorBoundary fallbackRender={EventFallback}>
        <ShowBoundaryChild />
      </ErrorBoundary>
    </main>
  )
}

function HookResetFallback() {
  const { resetBoundary } = useErrorBoundary()
  return (
    <div role='alert'>
      <button type='button' onClick={() => resetBoundary('hook-note')}>Reset from the hook</button>
    </div>
  )
}

export function HookResetPage() {
  const [failing, setFailing] = useState(true)
  const [notice, setNotice] = useState('not reset')
  return (
    <main>
      <output aria-label='Hook notice'>{notice}</output>
      <ErrorBoundary
        FallbackComponent={HookResetFallback}
        onReset={(details) => {
          const note = details.reason === 'imperative-api' ? details.args.join(' ') : ''
          setNotice(`${details.reason} ${note}`.trimEnd())
          setFailing(false)
        }}
      >
        <Child failing={failing} thrown='error' />
      </ErrorBoundary>
    </main>
  )
}

function ShowBoundaryChild() {
  const { resetBoundary, showBoundary } = useErrorBoundary()
  return (
    <div>
      <p>Child</p>
      <button type='button' onClick={() => showBoundary(new Error('Example'))}>
        Show the error
      </button>
      <button type='button' onClick={() => resetBoundary()}>
        Clear the error
      </button>
    </div>
  )
}

export function SeenErrorPage() {
  return (
    <main>
      <ErrorBoundary fallbackRender={SeenFallbackView}>
        <SeenChild />
      </ErrorBoundary>
    </main>
  )
}

function SeenChild(): ReactNode {
  const { error } = useErrorBoundary()
  const seen = error === null ? 'none' : shownOf(error)
  return fail(new Error(`Thrown|${seen}`))
}

function fail(error: Error): never {
  throw error
}

function SeenFallbackView() {
  return <HookFallback />
}

function HookFallback() {
  const { error } = useErrorBoundary()
  const message = getErrorMessage(error) ?? ''
  const splitAt = message.indexOf('|')
  const thrown = splitAt === -1 ? message : message.slice(0, splitAt)
  const seen = splitAt === -1 ? '' : message.slice(splitAt + 1)
  return (
    <>
      <output aria-label='Child saw'>{seen}</output>
      <output aria-label='Fallback saw'>{thrown}</output>
    </>
  )
}

export function WrappedChildPage({ failing }: { readonly failing: boolean }) {
  return (
    <main>
      <WrappedChild failing={failing} thrown='error' />
    </main>
  )
}
