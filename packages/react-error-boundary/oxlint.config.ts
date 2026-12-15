import frontend from '@systemfsoftware/oxlint-config-frontend'
import { defineConfig } from 'oxlint'

export default defineConfig({
  extends: [frontend],
  overrides: [
    {
      files: ['tests/__fixtures__/pages.tsx'],
      rules: {
        'react/prefer-function-component': 'off',
      },
    },
  ],
})
