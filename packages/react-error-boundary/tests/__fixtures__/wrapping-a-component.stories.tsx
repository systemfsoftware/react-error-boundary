import { feature, Given, Then, When } from '@systemfsoftware/storybook-gherkin'
import { expect } from 'storybook/test'
import { ClassRefPage, DefaultPropsPage, ForwardRefPage, FunctionRefPage, settle, WrappedChildPage } from './pages.tsx'

const meta = {
  title: 'Error boundary/Wrapping a component',
  args: { failing: false },
  render: ({ failing }: { readonly failing: boolean }) => <WrappedChildPage failing={failing} />,
  parameters: { test: { dangerouslyIgnoreUnhandledErrors: true } },
}
const f = feature(meta, {})

export default meta

export const WrappedChildIsShown = {
  ...f.scenario(
    'a wrapped component that renders is shown',
    Given`the wrapped component rendered`(() => {}),
    Then`the page shows its content`((ctx) =>
      settle(expect(ctx.canvas.getByText('Content').textContent).toBe('Content'))
    ),
  ),
}

export const WrappedChildFails = {
  ...f.scenario(
    'a wrapped component that fails is replaced by the fallback',
    Given`the wrapped component failed while rendering`(() => {}),
    Then`the page shows the fallback instead of the component`((ctx) =>
      settle(
        expect(ctx.canvas.getByRole('alert').textContent).toContain('Something went wrong'),
        expect(ctx.canvas.queryByText('Content')).toBeNull(),
      )
    ),
  ),
  args: { failing: true },
}

const RefIsKept = f
  .scenarioOutline(
    'a wrapped component keeps the ref the caller passed',
    Given`the caller passed a ref`(() => {}),
    When`the caller reads the ref`((ctx) => {
      ctx.canvas.getByRole('button', { name: 'Read the ref' }).click()
    }),
    Then`the ref reads the value the caller passed`((ctx) =>
      settle(expect(ctx.canvas.getByRole('status', { name: 'Ref value' }).textContent).toBe('abc'))
    ),
  )
  .examples([
    { name: 'a class component', kind: 'class' },
    { name: 'a function that takes a ref', kind: 'function' },
    { name: 'a forwarded ref', kind: 'forward' },
  ])

export const AClassComponent = { ...RefIsKept['a class component'], render: () => <ClassRefPage /> }
export const AFunctionThatTakesARef = {
  ...RefIsKept['a function that takes a ref'],
  render: () => <FunctionRefPage />,
}
export const AForwardedRef = { ...RefIsKept['a forwarded ref'], render: () => <ForwardRefPage /> }

export const ClassDefaultProps = {
  ...f.scenario(
    'a class component keeps its default prop',
    Given`the caller omitted the defaulted prop`(() => {}),
    Then`the page shows the default`((ctx) =>
      settle(expect(ctx.canvas.getByRole('status', { name: 'Label' }).textContent).toBe('Label: default'))
    ),
  ),
  render: () => <DefaultPropsPage />,
}

export const ClassPropOverridesTheDefault = {
  ...f.scenario(
    'a class component shows the prop the caller passed',
    Given`the caller passed a label`(() => {}),
    Then`the page shows that label`((ctx) =>
      settle(expect(ctx.canvas.getByRole('status', { name: 'Label' }).textContent).toBe('Label: custom'))
    ),
  ),
  render: () => <DefaultPropsPage label='custom' />,
}
