import antfu from '@antfu/eslint-config'

const baseConfig = antfu(
  {
    vue: true,
    typescript: false,
    imports: false,
    jsonc: false,
    lessOpinionated: true,
    stylistic: false,
    ignores: [
      'node_modules',
      '.nuxt',
      '.output',
      'dist',
      'playwright-report',
      'test-results',
      '.playwright-cli',
    ],
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: {
        parser: false,
      },
    },
    rules: {
      curly: ['error', 'all'],
      'perfectionist/sort-imports': 'off',
      'vue/first-attribute-linebreak': 'off',
      'vue/html-self-closing': 'off',
      'vue/html-closing-bracket-newline': 'off',
      'vue/html-indent': 'off',
      'vue/singleline-html-element-content-newline': 'off',
    },
  },
)

export default baseConfig
