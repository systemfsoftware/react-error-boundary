import { feature, Given, Then, When } from '@systemfsoftware/storybook-gherkin'
import { expect } from 'storybook/test'
import { SeenErrorPage, settle, ShowBoundaryPage } from './pages.tsx'

const meta = {
  title: 'Error boundary/Showing an error from an event',
  render: () => <ShowBoundaryPage />,
  parameters: { test: { dangerouslyIgnoreUnhandledErrors: true } },
}
const f = feature(meta, {})

export default meta

export const ShowThenClear = {
  ...f.scenario(
    'the caller shows an error and then clears it',
    Given`the child is showing`((ctx) => settle(expect(ctx.canvas.getByText('Child').textContent).toBe('Child'))),
    When`the caller shows an error`((ctx) => {
      ctx.canvas.getByRole('button', { name: 'Show the error' }).click()
    }),
    Then`the fallback names that error`((ctx) =>
      settle(expect(ctx.canvas.getByRole('alert').textContent).toContain('Fallback: Example'))
    ),
    When`the caller clears the error`((ctx) => {
      ctx.canvas.getByRole('button', { name: 'Clear the error' }).click()
    }),
    Then`the child is showing again`((ctx) => settle(expect(ctx.canvas.getByText('Child').textContent).toBe('Child'))),
  ),
}

export const FallbackSeesTheThrownError = {
  ...f.scenario(
    'the fallback sees the error the child threw',
    Given`a child failed while rendering`(() => {}),
    Then`the child had seen no error and the fallback sees the thrown one`((ctx) =>
      settle(
        expect(ctx.canvas.getByRole('status', { name: 'Child saw' }).textContent).toBe('none'),
        expect(ctx.canvas.getByRole('status', { name: 'Fallback saw' }).textContent).toBe('Thrown'),
      )
    ),
  ),
  render: () => <SeenErrorPage />,
}
