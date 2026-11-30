/**
 * A value the library does not inspect: a thrown value, or a value a caller passes through unchanged. It is `unknown`
 * under a name, so the types say what the value is for.
 */
export type Opaque<Value = unknown> = Value
