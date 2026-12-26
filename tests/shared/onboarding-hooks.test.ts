import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useGlucose } from '@shared/hooks/onboarding/use-glucose'
import { useGoals } from '@shared/hooks/onboarding/use-goals'
import { useInsulinRatio } from '@shared/hooks/onboarding/use-insuline-ratio'
import { usePantry } from '@shared/hooks/onboarding/use-pantry'
import { useSensor } from '@shared/hooks/onboarding/use-sensor'
import { fakeUser, onTable, setSession, supabase } from '../support/fake-supabase'

type Hook = () => {
  save: (data: never) => Promise<void>
  load: () => Promise<unknown>
  loading: boolean
  error: Error | null
}

describe.each<[string, Hook, unknown, string]>([
  ['useGlucose', useGlucose, { value: 100 }, 'user_glucose'],
  ['useGoals', useGoals, { min: 70, max: 180 }, 'user_goals'],
  ['useInsulinRatio', useInsulinRatio, { customByTime: false, ratios: { value: '1' } }, 'user_insulin_ratio'],
  ['usePantry', usePantry, { items: ['arroz'] }, 'user_pantry'],
  ['useSensor', useSensor, { email: 'a@b.c', password: 'pw' }, 'user_sensor'],
])('%s', (_name, useHook, payload, table) => {
  it('saves and loads without error', async () => {
    setSession(fakeUser())
    const { result } = renderHook(useHook)

    await act(() => result.current.save(payload as never))
    await act(async () => void (await result.current.load()))

    expect(result.current).toMatchObject({ loading: false, error: null })
  })

  it('exposes and rethrows failures', async () => {
    setSession(fakeUser())
    const failure = new Error('db down')
    onTable(table, { data: null, error: failure })
    // The sensor is saved through the function, not through the table.
    supabase.functions.invoke.mockResolvedValue({ data: null, error: failure })
    const { result } = renderHook(useHook)

    await act(async () => await expect(result.current.save(payload as never)).rejects.toBe(failure))
    expect(result.current).toMatchObject({ loading: false, error: failure })

    await act(async () => await expect(result.current.load()).rejects.toBe(failure))
    expect(result.current).toMatchObject({ loading: false, error: failure })
  })
})
