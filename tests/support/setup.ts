import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { resetFakeSupabase } from './fake-supabase'

vi.mock('@shared/services/supabase', async () => ({
  supabase: (await import('./fake-supabase')).supabase,
}))

beforeEach(() => {
  resetFakeSupabase()
  // Any request a test did not program is a failure, never a real network call.
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Unexpected network call in test')))
  if (typeof window === 'undefined') return

  localStorage.clear()
  Element.prototype.scrollIntoView = vi.fn()
  URL.createObjectURL = vi.fn(() => 'blob:preview')
  vi.stubGlobal('alert', vi.fn())
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  cleanup()
  // jsdom schedules a frame on focus changes; dropped with the fake clock, it would block later frames.
  if (vi.isFakeTimers()) vi.runOnlyPendingTimers()
  vi.useRealTimers()
})
