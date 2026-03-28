import { defineConfig } from 'vitest/config'
import swc from 'unplugin-swc'
import path from 'path'

const DB_PATH = path.resolve(import.meta.dirname, 'prisma/test.db')

export default defineConfig({
  plugins: [
    swc.vite({
      module: { type: 'es6' },
      jsc: {
        parser: {
          syntax: 'typescript',
          decorators: true,
        },
        transform: {
          decoratorMetadata: true,
          legacyDecorator: true,
        },
        target: 'es2022',
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'node',
    include: ['**/*.{test,spec}.?(c|m)[jt]s?(x)', '**/*.e2e-spec.[jt]s?(x)'],
    globalSetup: './test/setup/global-setup.ts',
    env: {
      DATABASE_URL: `file:${DB_PATH}`,
    },
  },
})
