module.exports = {
  root: true,
  env: { browser: true, es2022: true, node: true },
  extends: ['standard', 'plugin:react/recommended'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
  settings: { react: { version: 'detect' } },
  rules: { 'react/prop-types': 'off', 'react/no-unescaped-entities': 'off' },
  ignorePatterns: ['dist/', 'node_modules/']
}
