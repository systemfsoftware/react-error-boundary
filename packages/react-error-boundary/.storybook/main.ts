import type { StorybookConfig } from '@storybook/react-vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const libraryEntry = path.resolve(dirname, '../src/index.ts')
const libraryName = '@systemfsoftware/react-error-boundary'

function recordAlias(existing: Record<string, string> | undefined) {
  if (existing === undefined) {
    return { [libraryName]: libraryEntry }
  }
  return { ...existing, [libraryName]: libraryEntry }
}

const config: StorybookConfig = {
  stories: ['../tests/**/*.stories.tsx'],
  addons: ['@storybook/addon-a11y'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  viteFinal: (viteConfig) => {
    const existing = viteConfig.resolve?.alias
    const alias = Array.isArray(existing)
      ? [...existing, { find: libraryName, replacement: libraryEntry }]
      : recordAlias(existing)
    return {
      ...viteConfig,
      define: {
        ...viteConfig.define,
        'import.meta.env.DEV': 'true',
      },
      resolve: {
        ...viteConfig.resolve,
        alias,
      },
    }
  },
}

export default config
