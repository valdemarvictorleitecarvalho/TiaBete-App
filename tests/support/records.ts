import { argsOf, onTable, type Query } from './fake-supabase'

/** The hosted API never returns more rows than this from one query. */
const API_MAX_ROWS = 1000

type Row = Record<string, unknown>

/** Answers like the API: filtered by the date bounds, cut to the asked range and to the row limit. */
function answer(column: string, rows: Row[]) {
  return (query: Query) => {
    const [, from] = argsOf(query, 'gte') ?? []
    const [, to] = argsOf(query, 'lte') ?? []
    const [first = 0, last = Infinity] = (argsOf(query, 'range') ?? []) as number[]
    const matching = rows
      .filter((row) => {
        const time = Date.parse(row[column] as string)
        return (!from || time >= Date.parse(from as string)) && (!to || time <= Date.parse(to as string))
      })
      .sort((a, b) => Date.parse(a[column] as string) - Date.parse(b[column] as string))

    return { data: matching.slice(first, Math.min(last + 1, first + API_MAX_ROWS)) }
  }
}

let nextId = 0
const id = () => `row-${nextId++}`

export const glucoseRow = (value: number, at: Date): Row => ({ id: id(), value, measured_at: at.toISOString() })

export const insulinRow = (units: number, at: Date, over: Row = {}): Row => ({
  id: id(), units, type: 'rapid', reason: 'meal', applied_at: at.toISOString(), ...over,
})

export const mealItem = (food_name: string, over: Row = {}): Row => ({
  food_name, portion_label: '1 porção', grams: 100,
  total_calories: 200, total_carbs: 40, total_protein: 10, total_fat: 5, total_fiber: 3, ...over,
})

export const mealRow = (at: Date, items: Row[] = [mealItem('Arroz branco')]): Row => ({
  id: id(), eaten_at: at.toISOString(), meal_items: items,
})

/** What the signed-in user has stored. Tables left out are empty. */
export function givenRecords({ glucose = [], insulin = [], meals = [] }: { glucose?: Row[]; insulin?: Row[]; meals?: Row[] }) {
  onTable('user_glucose', answer('measured_at', glucose))
  onTable('insulin_records', answer('applied_at', insulin))
  onTable('meals', answer('eaten_at', meals))
}
