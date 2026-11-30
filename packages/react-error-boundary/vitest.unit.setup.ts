import { it } from '@systemfsoftware/vitest'
import { Schema } from 'effect'

globalThis.inSourceProperty = {
  it,
  schemas: {
    blank: Schema.Union([Schema.Undefined, Schema.Tuple([])]),
    finite: Schema.Finite,
    flag: Schema.Boolean,
    items: Schema.Array(Schema.Unknown),
    keyList: Schema.Union([Schema.Undefined, Schema.Array(Schema.Unknown)]),
    signed: Schema.Union([Schema.Literals([0, -0]), Schema.Finite]),
  },
}
