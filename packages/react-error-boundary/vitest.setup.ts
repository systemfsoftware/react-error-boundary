import '@testing-library/jest-dom/vitest'
import { afterAll, beforeAll, vi } from '@systemfsoftware/vitest'
import failOnConsole from 'vitest-fail-on-console'

const PROTOTYPE_PROPS = [
  'clientHeight',
  'clientWidth',
  'offsetHeight',
  'offsetWidth',
]

failOnConsole({
  shouldFailOnError: true,
})

beforeAll(() => {
  PROTOTYPE_PROPS.forEach((propertyKey) => {
    Object.defineProperty(HTMLElement.prototype, propertyKey, {
      configurable: true,
      value: 0,
    })
  })

  vi.spyOn(console, 'warn').mockImplementation(() => {
    throw Error('Unexpectec console warning')
  })
})

afterAll(() => {
  PROTOTYPE_PROPS.forEach((propertyKey) => {
    delete HTMLElement.prototype[
      propertyKey as keyof typeof HTMLElement.prototype
    ]
  })
})
