import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resolveGlucoseStatus } from '../../src/features/home/domain/resolve-glucose-status'
import { fetchCurrentGlucose } from '../../src/features/home/services/fetch-current-glucose'
import { homeCache } from '../../src/features/home/services/home-cache'
import { onTable, supabase } from '../support/fake-supabase'

describe('resolveGlucoseStatus', () => {
  it.each([[69, 'low'], [70, 'normal'], [180, 'normal'], [181, 'high']])('reads %i mg/dL as %s by default', (value, status) => {
    expect(resolveGlucoseStatus(value, null)).toBe(status)
  })

  it('uses the goals of the user, defaulting each missing limit', () => {
    expect(resolveGlucoseStatus(90, { min_glucose: 100, max_glucose: null })).toBe('low')
    expect(resolveGlucoseStatus(150, { min_glucose: null, max_glucose: 120 })).toBe('high')
  })
})

describe('fetchCurrentGlucose', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('has nothing to show without readings', async () => {
    expect(await fetchCurrentGlucose()).toBeNull()
  })

  it('keeps the moment of a manual reading', async () => {
    onTable('user_glucose', { data: [{ value: 90, measured_at: '2026-03-10T10:00:00.000Z' }] })

    expect(await fetchCurrentGlucose()).toEqual({ value: 90, source: 'manual', measuredAt: '2026-03-10T10:00:00.000Z' })
  })

  it('takes the sensor first', async () => {
    onTable('user_sensor', { data: { email: 'a@b.c' } })
    supabase.functions.invoke.mockResolvedValue({ data: { value: 140 }, error: null })

    expect(await fetchCurrentGlucose()).toEqual({ value: 140, source: 'sensor' })
  })
})

describe('homeCache', () => {
  const glucose = { value: 100, source: 'manual' as const }

  it('starts empty', () => {
    expect([homeCache.readGlucose(), homeCache.readStatus(), homeCache.readRecipes()]).toEqual([null, 'normal', []])
    expect(homeCache.hasFreshGlucose(0)).toBe(false)
  })

  it('keeps a reading fresh for less than five minutes', () => {
    homeCache.saveGlucose(glucose, 'low', 1_000_000)

    expect([homeCache.readGlucose(), homeCache.readStatus()]).toEqual([glucose, 'low'])
    expect(homeCache.hasFreshGlucose(1_000_000 + 5 * 60_000 - 1)).toBe(true)
    expect(homeCache.hasFreshGlucose(1_000_000 + 5 * 60_000)).toBe(false)
  })

  it('drops the entries only when another account claims them', () => {
    expect(homeCache.claim('a')).toBe(true)
    homeCache.saveGlucose(glucose, 'normal', 1)

    expect(homeCache.claim('a')).toBe(false)
    expect(homeCache.readGlucose()).toEqual(glucose)
    expect(homeCache.claim('b')).toBe(true)
    expect(homeCache.readGlucose()).toBeNull()
  })
})
