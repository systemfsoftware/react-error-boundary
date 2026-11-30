import { capture, feature, Given, Then } from '@systemfsoftware/storybook-gherkin'
import { expect } from 'storybook/test'
import { CatchPage, type FallbackKind, NullFallbackPage, settle, type ThrownKind } from './pages.tsx'

type CatchArgs = {
  readonly failing: boolean
  readonly kind: FallbackKind
  readonly thrown: ThrownKind
}

const meta = {
  title: 'Error boundary/Catching a render error',
  args: { failing: true, kind: 'static', thrown: 'error' } satisfies CatchArgs,
  render: (args: CatchArgs) => <CatchPage {...args} />,
  parameters: { test: { dangerouslyIgnoreUnhandledErrors: true } },
}
const f = feature(meta, {})

export default meta

export const ChildIsShown = {
  ...f.scenario(
    'a child that renders is shown',
    Given`the child rendered`(() => {}),
    Then`the page shows the child's content`((ctx) =>
      settle(expect(ctx.canvas.getByText('Content').textContent).toBe('Content'))
    ),
  ),
  args: { failing: false, kind: 'static', thrown: 'error' } satisfies CatchArgs,
}

const ReplacedByFallback = f
  .scenarioOutline(
    'a failed child is replaced by the fallback the caller supplied',
    Given`a child failed while rendering`(() => {}),
    Then`the page shows the fallback instead of the child`((ctx) =>
      settle(
        expect(ctx.canvas.getByRole('alert').textContent).toContain('Something went wrong'),
        expect(ctx.canvas.queryByText('Content')).toBeNull(),
      )
    ),
  )
  .examples([
    { name: 'static text', kind: 'static' },
    { name: 'a component', kind: 'component' },
    { name: 'a render function', kind: 'render' },
  ])

export const StaticText = {
  ...ReplacedByFallback['static text'],
  args: { failing: true, kind: 'static', thrown: 'error' } satisfies CatchArgs,
}
export const AComponent = {
  ...ReplacedByFallback['a component'],
  args: { failing: true, kind: 'component', thrown: 'error' } satisfies CatchArgs,
}
export const ARenderFunction = {
  ...ReplacedByFallback['a render function'],
  args: { failing: true, kind: 'render', thrown: 'error' } satisfies CatchArgs,
}

export const NullFallback = {
  ...f.scenario(
    'a failed child with an empty fallback shows nothing',
    Given`a child failed while rendering`(() => {}),
    Then`the page shows neither the child nor a fallback`((ctx) =>
      settle(expect(ctx.canvas.queryByText('Content')).toBeNull(), expect(ctx.canvas.queryByRole('alert')).toBeNull())
    ),
  ),
  render: () => <NullFallbackPage />,
}

const ThrownValue = f
  .scenarioOutline(
    'the fallback names the value the child threw',
    Given`a child failed while rendering`(() => {}),
    Then`the fallback names ${capture('shown')}`((ctx, caps) =>
      settle(expect(ctx.canvas.getByRole('alert').textContent).toContain(caps.shown))
    ),
  )
  .examples([
    { name: 'an error', thrown: 'error', shown: '💥💥💥' },
    { name: 'a string', thrown: 'string', shown: 'String error' },
    { name: 'null', thrown: 'null', shown: 'null' },
  ])

export const AnError = {
  ...ThrownValue['an error'],
  args: { failing: true, kind: 'render', thrown: 'error' } satisfies CatchArgs,
}
export const AString = {
  ...ThrownValue['a string'],
  args: { failing: true, kind: 'render', thrown: 'string' } satisfies CatchArgs,
}
export const NullThrown = {
  ...ThrownValue['null'],
  args: { failing: true, kind: 'render', thrown: 'null' } satisfies CatchArgs,
}
