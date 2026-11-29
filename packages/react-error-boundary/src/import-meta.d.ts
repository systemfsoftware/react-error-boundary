// The library reads `import.meta.env.DEV` to decide whether to log development warnings. tsdown defines it as `false`
// in the published build, which is what the upstream 6.1.6 build shipped; tests run with it `true`.
declare global {
  interface ImportMetaEnv {
    readonly DEV: boolean
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv
  }
}

export {}
