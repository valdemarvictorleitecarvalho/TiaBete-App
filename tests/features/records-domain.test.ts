import { describe, expect, it } from 'vitest'
import type { GlucoseEntry, InsulinEntry, MealEntry, Records } from '../../src/features/records/@types'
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
  const stats = (over: Partial<Records>) => calculateClinicalStats({ glucose: [], insulin: [], meals: [], ...over })!
  const units = (value: number, day: number, hour = 8): InsulinEntry => ({
    ...dose, id: `${value}-${day}-${hour}`, units: value, timestamp: at(hour, 0, day).toISOString(),
  })

  it('has nothing to say without records', () => {
    expect(calculateClinicalStats({ glucose: [], insulin: [], meals: [] })).toBeNull()
  })

  it('summarizes the readings, with no estimated A1c or fixed values', () => {
    expect(stats({ glucose: [reading(60), reading(140)] })).toEqual({
      averageGlucose: 100, stdDev: 40, cv: 40, totalInsulinAvg: null,
      tir: { veryLow: 0, low: 50, target: 50, high: 0, veryHigh: 0 },
    })
  })

  it('needs two readings for the variability', () => {
    expect(stats({ glucose: [reading(100)] })).toMatchObject({ averageGlucose: 100, stdDev: null, cv: null })
  })

  it('averages insulin over the days that have a dose, without any reading', () => {
    expect(stats({ insulin: [units(10, 5), units(20, 9)] })).toEqual({
      averageGlucose: null, stdDev: null, cv: null, tir: null, totalInsulinAvg: 15,
    })
  })

  it('counts a day once however many doses it has, by local date', () => {
    expect(stats({ insulin: [units(4, 9, 8), units(6.5, 9, 23)] }).totalInsulinAvg).toBe(10.5)
  })

  it('rounds the insulin average to one decimal', () => {
    expect(stats({ insulin: [units(10, 1), units(10, 2), units(11, 3)] }).totalInsulinAvg).toBe(10.3)
  })

  it('has no insulin average when only meals were recorded', () => {
    expect(stats({ meals: [meal] }).totalInsulinAvg).toBeNull()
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

  it('averages the evening readings into the local day they were taken', () => {
    const points = buildChartData([reading(100, at(20)), reading(200, at(22))], [], [], '30D')

    expect(points).toEqual([{ timestamp: new Date(2026, 2, 10).getTime(), glucose: 150 }])
  })
})

describe('getPeriodRange', () => {
  const now = at(15)

  it('covers the chosen day in the daily view', () => {
    expect(getPeriodRange('1D', at(9, 0, 2), now)).toEqual({
      start: new Date(2026, 2, 2), end: new Date(2026, 2, 2, 23, 59, 59, 999),
    })
  })

  it.each([
    ['7D', new Date(2026, 2, 4)],
    ['30D', new Date(2026, 1, 9)],
  ] as const)('covers whole days ending today for %s, whatever day was chosen', (period, start) => {
    expect(getPeriodRange(period, at(9, 0, 2), now)).toEqual({ start, end: new Date(2026, 2, 10, 23, 59, 59, 999) })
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
