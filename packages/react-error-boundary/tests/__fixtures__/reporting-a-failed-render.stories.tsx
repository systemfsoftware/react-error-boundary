import { capture, feature, Given, Then } from '@systemfsoftware/storybook-gherkin'
import { expect } from 'storybook/test'
import { MissingFallbackPage, ReportPage, settle, type ThrownKind, UndefinedFallbackPage } from './pages.tsx'

const meta = {
  title: 'Error boundary/Reporting a failed render',
  args: { thrown: 'error' satisfies ThrownKind },
  render: ({ thrown }: { readonly thrown: ThrownKind }) => <ReportPage thrown={thrown} />,
  parameters: { test: { dangerouslyIgnoreUnhandledErrors: true } },
}
const f = feature(meta, {})

export default meta

const ReportedError = f
  .scenarioOutline(
    'the caller is told which value was thrown',
    Given`a child failed while rendering`(() => {}),
    Then`the caller is told ${capture('shown')} and where the child failed`((ctx, caps) =>
      settle(
        expect(ctx.canvas.getByRole('status', { name: 'Reported error' }).textContent).toBe(caps.shown),
        expect(ctx.canvas.getByRole('status', { name: 'Component stack' }).textContent).toBe('present'),
      )
    ),
  )
  .examples([
    { name: 'an error', thrown: 'error', shown: '💥💥💥' },
    { name: 'a string', thrown: 'string', shown: 'String error' },
    { name: 'null', thrown: 'null', shown: 'null' },
  ])

export const AnError = {
  ...ReportedError['an error'],
  args: { thrown: 'error' satisfies ThrownKind },
}
export const AString = {
  ...ReportedError['a string'],
  args: { thrown: 'string' satisfies ThrownKind },
}
export const NullThrown = {
  ...ReportedError['null'],
  args: { thrown: 'null' satisfies ThrownKind },
}

export const UndefinedFallback = {
  ...f.scenario(
    'an empty fallback is accepted and the error stays inside',
    Given`a child failed and the caller passed an empty fallback`(() => {}),
    Then`the page warns and the outer boundary stays quiet`((ctx) =>
      settle(
        expect(ctx.canvas.getByRole('status', { name: 'Development warnings' }).textContent).toContain(
          'react-error-boundary received an undefined fallback. Pass null to explicitly render nothing.',
        ),
        expect(ctx.canvas.getByRole('status', { name: 'Outer boundary' }).textContent).toBe('contained'),
        expect(ctx.canvas.queryByText('Outer fallback')).toBeNull(),
      )
    ),
  ),
  render: () => <UndefinedFallbackPage />,
}

export const MissingFallback = {
  ...f.scenario(
    'a missing fallback lets the error reach the outer boundary',
    Given`a child failed inside a boundary with no fallback`(() => {}),
    Then`the outer boundary shows its fallback and the page warns`((ctx) =>
      settle(
        expect(ctx.canvas.getByText('Outer fallback').textContent).toBe('Outer fallback'),
        expect(ctx.canvas.getByRole('status', { name: 'Outer boundary' }).textContent).toBe('💥💥💥'),
        expect(ctx.canvas.getByRole('status', { name: 'Development warnings' }).textContent).toContain(
          'react-error-boundary requires either a fallback, fallbackRender, or FallbackComponent prop',
        ),
      )
    ),
  ),
  render: () => <MissingFallbackPage />,
}
