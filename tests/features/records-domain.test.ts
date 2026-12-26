import { describe, expect, it } from 'vitest'
import type { GlucoseEntry, InsulinEntry, MealEntry } from '../../src/features/records/@types'
import { buildChartData } from '../../src/features/records/domain/build-chart-data'
import { calculateClinicalStats } from '../../src/features/records/domain/calculate-clinical-stats'
import { getPeriodRange } from '../../src/features/records/domain/get-period-range'
import { getRecords } from '../../src/features/records/services/get-records'

const at = (hour: number, minute = 0, day = 10) => new Date(2026, 2, day, hour, minute)
const reading = (value: number, date = at(8)): GlucoseEntry => ({
  id: `${value}-${date.getTime()}`, value, timestamp: date.toISOString(), source: 'manual',
})
const dose: InsulinEntry = { id: 'i1', timestamp: at(8).toISOString(), units: 6, type: 'rapid', reason: 'meal' }
const meal: MealEntry = { id: 'm1', timestamp: at(8).toISOString(), carbs: 40, protein: 0, fat: 0, fiber: 0, calories: 0, foods: [] }

describe('calculateClinicalStats', () => {
  it('has nothing to say without readings', () => {
    expect(calculateClinicalStats([])).toBeNull()
  })

  it('summarizes the readings', () => {
    expect(calculateClinicalStats([reading(60), reading(140)])).toMatchObject({
      averageGlucose: 100, stdDev: 40, cv: 40, gmi: 5.7, tir: { low: 50, target: 50 },
    })
  })
})

describe('buildChartData', () => {
  it('is empty without readings', () => {
    expect(buildChartData([], [dose], [meal], '1D')).toEqual([])
  })

  it('attaches events up to 19 minutes away, but not 20', () => {
    const [near, far] = buildChartData([reading(100, at(8, 19)), reading(100, at(8, 20))], [dose], [meal], '1D')

    expect(near).toMatchObject({ insulin: 6, carbs: 40 })
    expect(far).toMatchObject({ insulin: undefined, carbs: undefined })
  })

  it('averages each day over 30 days, oldest first', () => {
    const points = buildChartData([reading(200, at(12, 0, 11)), reading(100, at(12)), reading(121, at(13))], [], [], '30D')

    expect(points.map((p) => p.glucose)).toEqual([111, 200])
  })
})

describe('getPeriodRange', () => {
  const now = at(15)

  it('covers the chosen day in the daily view', () => {
    expect(getPeriodRange('1D', at(9, 0, 2), now)).toEqual({
      start: new Date(2026, 2, 2), end: new Date(2026, 2, 2, 23, 59, 59, 999),
    })
  })

  it.each([['7D', 3], ['30D', 8]] as const)('ends today for %s, whatever day was chosen', (period, startDay) => {
    const { start, end } = getPeriodRange(period, at(9, 0, 2), now)

    expect(end).toEqual(new Date(2026, 2, 10, 23, 59, 59, 999))
    expect(start.getDate()).toBe(startDay)
  })
})

describe('getRecords', () => {
  it('answers with a reading every 15 minutes of the range', async () => {
    const { glucose, insulin, meals } = await getRecords({ start: at(0), end: at(0, 59) })

    expect(glucose.map((r) => r.timestamp)).toEqual([0, 15, 30, 45].map((m) => at(0, m).toISOString()))
    expect(insulin).not.toHaveLength(0)
    expect(meals).not.toHaveLength(0)
  })
})
