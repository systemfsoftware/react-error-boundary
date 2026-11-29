import type * as Vitest from '@systemfsoftware/vitest'
import type * as Schema from 'effect/Schema'

declare global {
  interface ImportMetaEnv {
    readonly DEV: boolean
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv
    readonly vitest?: { readonly running: true }
  }

  var inSourceProperty: {
    readonly it: typeof Vitest.it
    readonly schemas: {
      readonly absent: typeof Schema.Undefined
      readonly finite: typeof Schema.Finite
      readonly flag: typeof Schema.Boolean
      readonly items: ReturnType<typeof Schema.Array<typeof Schema.Unknown>>
      readonly keyList: ReturnType<
        typeof Schema.Union<[typeof Schema.Undefined, ReturnType<typeof Schema.Array<typeof Schema.Unknown>>]>
      >
      readonly zero: ReturnType<typeof Schema.Literals<[0, -0]>>
    }
  }
}

export {}
