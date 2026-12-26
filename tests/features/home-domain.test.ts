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

  describe('with a sensor and a manual reading', () => {
    const NOW = new Date('2026-03-10T12:00:00.000Z')
    const minutesAgo = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000).toISOString()
    // LibreLinkUp sends UTC as "M/D/YYYY h:mm:ss AM".
    const sensorTime = (minutes: number) =>
      new Date(minutesAgo(minutes)).toLocaleString('en-US', { timeZone: 'UTC' }).replace(',', '')

    function readings(sensorDate: string | undefined, manualMinutesAgo: number) {
      vi.useFakeTimers({ now: NOW })
      onTable('user_sensor', { data: { email: 'a@b.c' } })
      onTable('user_glucose', { data: [{ value: 90, measured_at: minutesAgo(manualMinutesAgo) }] })
      supabase.functions.invoke.mockResolvedValue({ data: { value: 140, date: sensorDate }, error: null })
    }

    it.each([
      ['manual', 'newer', 30, 5],
      ['sensor', 'newer', 5, 30],
      ['sensor', 'from the same moment', 5, 5],
    ])('shows the %s one when it is %s', async (source, _case, sensorMinutes, manualMinutes) => {
      readings(sensorTime(sensorMinutes), manualMinutes)

      expect(await fetchCurrentGlucose()).toMatchObject({ source })
    })

    // An unknown time counts as stale on the card, so only a manual reading that is not stale beats it.
    it.each([
      ['manual', 15],
      ['sensor', 16],
    ])('shows the %s one when the sensor time is unknown and the manual is %i minutes old', async (source, minutes) => {
      readings(undefined, minutes)

      expect(await fetchCurrentGlucose()).toMatchObject({ source })
    })

    it('keeps the sensor reading when the manual one cannot be read', async () => {
      readings(sensorTime(30), 5)
      onTable('user_glucose', { data: null, error: { message: 'x' } })

      expect(await fetchCurrentGlucose()).toMatchObject({ source: 'sensor' })
    })
  })

  it('takes the sensor when there is no manual reading', async () => {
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
