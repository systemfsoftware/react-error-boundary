import { capture, feature, Given, Then, When } from '@systemfsoftware/storybook-gherkin'
import { expect } from 'storybook/test'
import { OrderedResetPage, ResetPage, settle } from './pages.tsx'

const meta = {
  title: 'Error boundary/Retrying a failed render',
  args: { initiallyFailing: true },
  render: ({ initiallyFailing }: { readonly initiallyFailing: boolean }) => (
    <ResetPage initiallyFailing={initiallyFailing} />
  ),
  parameters: { test: { dangerouslyIgnoreUnhandledErrors: true } },
}
const f = feature(meta, {})

export default meta

function click(
  ctx: { readonly canvas: { getByRole: (role: string, options: { readonly name: string }) => HTMLElement } },
  name: string,
) {
  ctx.canvas.getByRole('button', { name }).click()
}

const CallerResets = f
  .scenarioOutline(
    'the caller is told before the child is shown again',
    Given`a child failed and the caller has allowed it to render again`((ctx) => {
      click(ctx, 'Let the child render')
      return settle(expect(ctx.canvas.getByRole('alert').textContent).toContain('Something went wrong'))
    }),
    When`the caller ${capture('action')}`((ctx, caps) => {
      click(ctx, caps.action)
    }),
    Then`the child is showing and the reset was reported while the fallback was still up`((ctx) =>
      settle(
        expect(ctx.canvas.getByText('Content').textContent).toBe('Content'),
        expect(ctx.canvas.getByRole('status', { name: 'Reset notice' }).textContent).toBe(
          'imperative-api; fallback showing; note',
        ),
      )
    ),
  )
  .examples([
    { name: 'presses try again', action: 'Try again' },
    { name: 'resets from the ref', action: 'Reset from the caller' },
  ])

export const PressesTryAgain = CallerResets['presses try again']
export const ResetsFromTheRef = CallerResets['resets from the ref']

export const ResetKeyShowsTheChild = {
  ...f.scenario(
    'a new reset key shows the child once it can render',
    Given`a child failed and the caller has allowed it to render again`((ctx) => {
      click(ctx, 'Let the child render')
    }),
    When`the caller changes the reset key`((ctx) => {
      click(ctx, 'Change the reset key')
    }),
    Then`the child is showing and the caller was told while the fallback was still up`((ctx) =>
      settle(
        expect(ctx.canvas.getByText('Content').textContent).toBe('Content'),
        expect(ctx.canvas.getByRole('status', { name: 'Reset notice' }).textContent).toBe('keys; fallback showing; '),
      )
    ),
  ),
}

export const ResetKeyWhileStillFailing = {
  ...f.scenario(
    'a new reset key keeps the fallback while the child still fails',
    Given`a child failed while rendering`((ctx) =>
      settle(expect(ctx.canvas.getByRole('alert').textContent).toContain('Something went wrong'))
    ),
    When`the caller changes the reset key`((ctx) => {
      click(ctx, 'Change the reset key')
    }),
    Then`the fallback is still showing`((ctx) =>
      settle(
        expect(ctx.canvas.getByRole('alert').textContent).toContain('Something went wrong'),
        expect(ctx.canvas.queryByText('Content')).toBeNull(),
      )
    ),
  ),
}

export const ResetKeyWithoutAnError = {
  ...f.scenario(
    'a new reset key does nothing while the child is showing',
    Given`the child is showing`(() => {}),
    When`the caller changes the reset key`((ctx) => {
      click(ctx, 'Change the reset key')
    }),
    Then`the child is still showing and no reset was reported`((ctx) =>
      settle(
        expect(ctx.canvas.getByText('Content').textContent).toBe('Content'),
        expect(ctx.canvas.getByRole('status', { name: 'Reset notice' }).textContent).toBe('not reset'),
      )
    ),
  ),
  args: { initiallyFailing: false },
}

export const ResetKeyClearsBeforeTheChildRetries = {
  ...f.scenario(
    'a new reset key clears the failure before the child retries',
    Given`a child failed and the caller clears it in onReset`((ctx) =>
      settle(expect(ctx.canvas.getByRole('alert').textContent).toContain('Something went wrong'))
    ),
    When`the caller changes the reset key`((ctx) => {
      click(ctx, 'Change the reset key')
    }),
    Then`the child is showing and the failure was not caught again`((ctx) =>
      settle(
        expect(ctx.canvas.getByText('Content').textContent).toBe('Content'),
        expect(ctx.canvas.queryByRole('alert')).toBeNull(),
        expect(ctx.canvas.getByRole('status', { name: 'Reset count' }).textContent).toBe('1'),
        expect(ctx.canvas.getByRole('status', { name: 'Caught count' }).textContent).toBe('1'),
      )
    ),
  ),
  render: () => <OrderedResetPage />,
}
