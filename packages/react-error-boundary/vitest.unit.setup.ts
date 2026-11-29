import { it } from '@systemfsoftware/vitest'
import { Schema } from 'effect'

globalThis.inSourceProperty = {
  it,
  schemas: {
    absent: Schema.Undefined,
    finite: Schema.Finite,
    flag: Schema.Boolean,
    items: Schema.Array(Schema.Unknown),
    keyList: Schema.Union([Schema.Undefined, Schema.Array(Schema.Unknown)]),
    zero: Schema.Literals([0, -0]),
  },
}
