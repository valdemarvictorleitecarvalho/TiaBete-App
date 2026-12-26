import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

// Date formatting and day grouping depend on the time zone: pin it so runs are deterministic.
process.env.TZ = 'America/Sao_Paulo'

export default mergeConfig(
  viteConfig,
  defineConfig({
    // Never load .env files: tests must not see real project credentials.
    envDir: false,
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.test.{ts,tsx}'],
      setupFiles: ['tests/support/setup.ts'],
      env: {
        VITE_API_URL: 'http://chat.test',
        VITE_SUPABASE_URL: 'http://supabase.test',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'test-key',
      },
      restoreMocks: true,
      unstubGlobals: true,
      testTimeout: 15000,
      coverage: {
        provider: 'v8',
        reporter: ['text', 'html', 'lcov'],
        include: ['src/**/*.{ts,tsx}', 'supabase/functions/**/*.ts'],
        exclude: ['**/@types/**', '**/*.d.ts'],
      },
    },
  }),
)
