import { describe, expect, it } from 'vitest'
import type { InsulinEntry, MealEntry } from '@features/records/@types'
import { useMealImpactData } from '@features/records/components/meal-impact-chart/hooks/use-meal-impact-data'
import { renderAppHook } from '../support/render'

const at = (hour: number, minute = 0) => new Date(2026, 2, 10, hour, minute).toISOString()
const meal = (timestamp: string, carbs = 40) =>
  ({ timestamp, carbs, protein: 0, fat: 0, fiber: 0, calories: 0 }) as MealEntry
const dose = (timestamp: string, units = 4, reason: InsulinEntry['reason'] = 'meal') =>
  ({ timestamp, units, reason, type: 'rapid' }) as InsulinEntry

const points = (mealData: MealEntry[], insulinData: InsulinEntry[]) =>
  renderAppHook(() => useMealImpactData({ glucoseData: [], mealData, insulinData })).result.current

describe('matching meal doses to meals', () => {
  it.each([[at(11)], [at(11, 45)], [at(12, 20)], [at(13)]])('joins a meal dose given at %s to the meal at noon', (time) => {
    expect(points([meal(at(12))], [dose(time)])).toEqual([
      expect.objectContaining({ timestamp: Date.parse(at(12)), carbs: 40, mealInsulin: 4 }),
    ])
  })

  it.each([[at(10, 59)], [at(13, 1)]])('keeps a dose given at %s apart, more than an hour from the meal', (time) => {
    expect(points([meal(at(12))], [dose(time)])).toHaveLength(2)
  })

  it('picks the nearest of two meals', () => {
    const [first, second] = points([meal(at(12)), meal(at(13, 30))], [dose(at(12, 55))])

    expect(first.mealInsulin).toBeUndefined()
    expect(second).toMatchObject({ timestamp: Date.parse(at(13, 30)), mealInsulin: 4 })
  })

  it('leaves a correction dose at its own time', () => {
    expect(points([meal(at(12))], [dose(at(12, 30), 2, 'correction')])).toHaveLength(2)
  })
})
