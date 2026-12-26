import { describe, expect, it } from 'vitest'
import type { GlucoseEntry, InsulinEntry, MealEntry, Records } from '../../src/features/records/@types'
import { buildChartData } from '../../src/features/records/domain/build-chart-data'
import { calculateClinicalStats } from '../../src/features/records/domain/calculate-clinical-stats'
import { getPeriodRange } from '../../src/features/records/domain/get-period-range'
import { getRecords } from '../../src/features/records/services/get-records'
import { onTable } from '../support/fake-supabase'
import { givenRecords, glucoseRow, insulinRow, mealItem, mealRow } from '../support/records'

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

  it('keeps the variability unrounded, so the stability limit is exact', () => {
    // Mean 100, standard deviation 36.4.
    expect(stats({ glucose: [reading(63.6), reading(136.4)] })?.cv).toBeCloseTo(36.4)
    expect(stats({ glucose: [reading(64), reading(136)] })?.cv).toBe(36)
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

  it('draws each dose and meal once, on its nearest reading', () => {
    const points = buildChartData(
      [reading(100, at(7, 50)), reading(110, at(8, 2)), reading(120, at(8, 15))], [dose], [meal], '1D',
    )

    expect(points.map((p) => [p.insulin, p.carbs])).toEqual([[undefined, undefined], [6, 40], [undefined, undefined]])
  })

  it('keeps every event when several are near different or the same reading', () => {
    const later = { timestamp: at(8, 18).toISOString() }
    const points = buildChartData(
      [reading(100, at(8)), reading(120, at(8, 15))],
      [dose, { ...dose, ...later, id: 'i2', units: 2, reason: 'correction' }],
      [{ ...meal, description: 'Arroz' }, { ...meal, id: 'm2', description: 'Banana', carbs: 20 }, { ...meal, ...later, id: 'm3', carbs: 5 }],
      '1D',
    )

    expect(points[0]).toMatchObject({ insulin: 6, insulinType: 'meal', carbs: 60, mealDescription: 'Arroz, Banana' })
    expect(points[1]).toMatchObject({ insulin: 2, insulinType: 'correction', carbs: 5 })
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
  const range = { start: at(0), end: at(23, 59) }

  it('reads the glucose, insulin and meals stored within the range', async () => {
    givenRecords({
      glucose: [glucoseRow(110, at(8)), glucoseRow(90, at(8, 0, 9)), glucoseRow(95, at(0, 0, 11))],
      insulin: [insulinRow(6.5, at(12), { type: 'mixed', reason: 'correction' })],
      meals: [mealRow(at(13), [
        mealItem('Arroz', { grams: 150, total_carbs: 40.1 }),
        mealItem('Feijão', { portion_label: '1 concha', total_carbs: 0.2 }),
      ])],
    })

    const records = await getRecords(range)

    expect(records.glucose).toEqual([{ id: expect.any(String), value: 110, timestamp: at(8).toISOString(), source: 'manual' }])
    expect(records.insulin).toEqual([
      { id: expect.any(String), units: 6.5, type: 'mixed', reason: 'correction', timestamp: at(12).toISOString() },
    ])
    expect(records.meals).toEqual([{
      id: expect.any(String), timestamp: at(13).toISOString(), description: 'Arroz, Feijão',
      carbs: 40.3, protein: 20, fat: 10, fiber: 6, calories: 400,
      foods: [
        { food_name: 'Arroz', grams: 150, portion_label: '1 porção' },
        { food_name: 'Feijão', grams: 100, portion_label: '1 concha' },
      ],
    }])
  })

  it('reads past the row limit of the API', async () => {
    givenRecords({ glucose: Array.from({ length: 2001 }, (_, i) => glucoseRow(100, new Date(at(0).getTime() + i * 1000))) })

    const { glucose } = await getRecords(range)

    expect(glucose).toHaveLength(2001)
    expect(new Set(glucose.map((r) => r.id)).size).toBe(2001)
  })

  it.each(['user_glucose', 'insulin_records', 'meals'])('fails when %s cannot be read', async (table) => {
    givenRecords({ glucose: [glucoseRow(100, at(8))] })
    onTable(table, { data: null, error: new Error('offline') })

    await expect(getRecords(range)).rejects.toThrow('offline')
  })
})
