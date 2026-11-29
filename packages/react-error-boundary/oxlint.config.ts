import frontend from '@systemfsoftware/oxlint-config-frontend'
import { defineConfig } from 'oxlint'

// The frontend config extends @systemfsoftware/oxlint-config-recommended, so extending both registers that plugin
// twice and oxlint refuses to load. Each rule the library turns off carries the reason it is off here.
const libraryRulesOff: Record<string, string> = {
  '@systemfsoftware/cell-architecture/ban-unknown':
    'a thrown value is `unknown` by definition, and the public props and hooks accept any thrown value',
  'eslint/complexity': 'the boundary branches on the shape of a thrown value and on which fallback prop was passed',
  complexity: 'the boundary branches on the shape of a thrown value and on which fallback prop was passed',
  'typescript/no-redundant-type-constituents':
    'the public types keep the spelling the documented API uses; dropping a constituent changes the declared type text',
  'effecttsgo/strict-boolean-expressions':
    'falsy props and thrown values are part of the contract: null, undefined, 0 and "" are all valid',
  'typescript/strict-boolean-expressions':
    'falsy props and thrown values are part of the contract: null, undefined, 0 and "" are all valid',
  'effecttsgo/missing-pipeable-signature': 'the public API is components, hooks and a HOC, not pipeable functions',
  'typescript/unbound-method':
    'React calls the class lifecycle methods and the handlers it is given without a receiver, as the class is written',
  'typescript/consistent-type-assertions': 'the HOC cast mirrors the typing of the wrapped component',
  'typescript/no-unnecessary-type-assertion': 'the HOC cast mirrors the typing of the wrapped component',
  'react/no-did-update-set-state':
    'componentDidUpdate resets the boundary when resetKeys change; that reset is a state transition driven by props',
  'typescript/switch-exhaustiveness-check': 'the switch on typeof is open over every type a thrown value can have',
}

// The three test files and the setup keep the upstream names, the upstream vitest imports and the upstream mock typing.
// Converting them to the systemfsoftware test standard changes assertions that the standard refuses at the type level
// (for example `toHaveBeenCalled()` and `expect.anything()`), and the task forbids changing assertions.
const testRulesOff: Record<string, string> = {
  '@systemfsoftware/test-discipline/damp-test-naming': 'the tests keep their upstream names',
  '@systemfsoftware/test-discipline/no-test-file-in-src':
    'the tests stay next to the code they cover, as upstream wrote them',
  '@systemfsoftware/test-discipline/vitest-from-systemfsoftware-vitest':
    'the tests import vitest directly, as upstream wrote them',
  'vitest/require-mock-type-parameters': 'the mocks keep their upstream typing',
  'vitest/no-standalone-expect': 'the setup file keeps its upstream helper',
  'react/prefer-function-component': 'the test wrappers keep their upstream class components',
  'eslint/no-restricted-imports': 'the tests keep their upstream react-dom/test-utils import',
  'eslint/no-unreachable': 'the test component keeps its upstream throw',
}

const off = (reasons: Record<string, string>): Record<string, 'off'> =>
  Object.fromEntries(Object.keys(reasons).map((rule) => [rule, 'off']))

export default defineConfig({
  extends: [frontend],
  overrides: [
    { files: ['**/*.ts', '**/*.tsx'], rules: off(libraryRulesOff) },
    {
      files: ['src/**/*.test.tsx', 'vitest.setup.ts', 'vitest.d.ts'],
      rules: off(testRulesOff),
    },
  ],
})
