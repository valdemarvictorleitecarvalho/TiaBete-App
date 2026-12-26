import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HomePage } from '@features/home/home-page'
import { useHomeData } from '@features/home/hooks/use-home-data'
import { GlucoseCard } from '@features/home/components/glucose-card'
import { RecipeDetailsPage } from '@features/recipe-details/recipe-details-page'
import { useRecipeDetails } from '@features/recipe-details/hooks/use-recipe-details'
import { formatSectionTitle } from '@features/recipe-details/utils'
import { recipes as sampleRecipes } from '@features/recipe-details/@constants'
import { SupportLocationPage } from '@features/support-locations/support-location-page'
import { saveGlucose } from '@shared/services/onboarding/glucose/glucose.service'
import { saveGoals } from '@shared/services/onboarding/goals/goals.service'
import { argsOf, fakeUser, onTable, queries, queriesFor, supabase, type FakeUser } from '../support/fake-supabase'
import { renderApp, renderAppHook } from '../support/render'

const location = () => screen.getByTestId('location').textContent

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

const recipeRow = {
  id: 'r1', title: 'Risoto', image_url: 'r.png', calories: 1, carbs: 2, protein: 3, fat: 4, fiber: 5, match_percentage: 80,
}

describe('home data', () => {
  async function load(user: FakeUser = fakeUser()) {
    const view = renderAppHook(useHomeData, { user })
    await waitFor(() => expect(view.result.current.loading).toBe(false))
    return view
  }
  const manual = (value: number) => onTable('user_glucose', { data: [{ value }] })
  const withSensor = () => onTable('user_sensor', { data: { email: 'a@b.c' } })

  it('greets by first name and exposes the avatar', async () => {
    const { result } = await load(fakeUser({ avatar_url: 'me.png' }))

    expect(result.current).toMatchObject({ userName: 'Ana', avatarUrl: 'me.png', glucose: null, status: 'normal', recipes: [] })
  })

  it.each([
    [69, 'low'], [70, 'normal'], [180, 'normal'], [181, 'high'],
  ])('classifies %i mg/dL as %s with the default goals', async (value, status) => {
    manual(value)

    const { result } = await load()

    expect(result.current).toMatchObject({ glucose: { value, source: 'manual' }, status })
  })

  it('keeps the time of each reading', async () => {
    withSensor()
    supabase.functions.invoke.mockResolvedValue({ data: { value: 140, date: '3/10/2026 5:05:00 PM' }, error: null })

    const { result } = await load()

    expect(result.current.glucose?.measuredAt).toBe('2026-03-10T17:05:00.000Z')
  })

  it('classifies with the goals of the user', async () => {
    onTable('user_goals', { data: { min_glucose: 100, max_glucose: 120 } })
    manual(130)

    const { result } = await load()

    expect(result.current.status).toBe('high')
  })

  it('prefers the sensor reading when credentials exist', async () => {
    withSensor()
    manual(90)
    supabase.functions.invoke.mockResolvedValue({ data: { value: 140 }, error: null })

    const { result } = await load()

    expect(result.current.glucose).toEqual({ value: 140, source: 'sensor' })
    expect(supabase.functions.invoke).toHaveBeenCalledWith('libre-reader', { method: 'POST' })
    expect(queriesFor('user_glucose')).toHaveLength(0)
  })

  it.each([
    ['answers with an error', () => supabase.functions.invoke.mockResolvedValue({ data: null, error: new Error('x') })],
    ['answers without a value', () => supabase.functions.invoke.mockResolvedValue({ data: {}, error: null })],
    ['throws', () => supabase.functions.invoke.mockRejectedValue(new Error('x'))],
  ])('falls back to the manual reading when the sensor %s', async (_case, arrange) => {
    withSensor()
    manual(90)
    arrange()

    const { result } = await load()

    expect(result.current.glucose).toEqual({ value: 90, source: 'manual' })
  })

  it('caches the reading and reuses it for five minutes', async () => {
    vi.useFakeTimers({ now: new Date(2026, 2, 10), shouldAdvanceTime: true })
    manual(100)
    ;(await load()).unmount()
    manual(200)

    vi.advanceTimersByTime(4 * 60_000)
    const cached = await load()
    expect(cached.result.current.glucose?.value).toBe(100)
    cached.unmount()

    vi.advanceTimersByTime(2 * 60_000)
    const fresh = await load()
    await waitFor(() => expect(fresh.result.current.glucose?.value).toBe(200))
  })

  it('refresh ignores the cache', async () => {
    manual(100)
    const { result } = await load()
    manual(200)

    await act(async () => result.current.refresh())

    await waitFor(() => expect(result.current.glucose?.value).toBe(200))
  })

  it('survives unreadable cache entries', async () => {
    localStorage.setItem('@tiabete:last_glucose', '{')
    localStorage.setItem('@tiabete:smart_recipes', '{')

    const { result } = await load()

    expect(result.current.recipes).toEqual([])
  })

  it('still shows recipes when the glucose lookup fails', async () => {
    onTable('user_goals', { data: null, error: { code: 'X' } })
    supabase.rpc.mockResolvedValue({ data: [recipeRow], error: null })

    const { result } = await load()

    expect(result.current).toMatchObject({ glucose: null, recipes: [expect.objectContaining({ id: 'r1' })] })
  })

  it('shows a reading saved during the cooldown instead of the cached one', async () => {
    manual(180)
    ;(await load()).unmount()

    await saveGlucose({ value: 55 })
    manual(55)
    const { result } = await load()

    await waitFor(() => expect(result.current).toMatchObject({ glucose: { value: 55 }, status: 'low' }))
  })

  it('reclassifies the reading after new goals are saved', async () => {
    manual(130)
    ;(await load()).unmount()

    await saveGoals({ min: 80, max: 120 })
    onTable('user_goals', { data: { min_glucose: 80, max_glucose: 120 } })
    const { result } = await load()

    await waitFor(() => expect(result.current.status).toBe('high'))
  })

  it('does not bring back the replaced reading when it cannot fetch the new one', async () => {
    manual(180)
    ;(await load()).unmount()

    await saveGlucose({ value: 55 })
    onTable('user_glucose', { data: null, error: { message: 'offline' } })
    const { result } = await load()

    expect(result.current).toMatchObject({ glucose: null, status: 'normal' })
  })

  it('does not show the glucose of another account', async () => {
    manual(100)
    ;(await load()).unmount()
    onTable('user_glucose', { data: [] })

    const other = await load({ ...fakeUser(), id: 'user-2' })

    expect(other.result.current.glucose).toBeNull()
  })
})

describe('GlucoseCard over time', () => {
  const warning = () => screen.queryByText(/Leitura antiga/)
  const openAt = (now: Date) => {
    vi.useFakeTimers({ now })
    render(<GlucoseCard value={100} status="normal" source="sensor" measuredAt={now.toISOString()} />)
    expect(warning()).not.toBeInTheDocument()
  }

  it('warns once the reading gets old while the card stays open', () => {
    openAt(new Date(2026, 2, 10, 12, 0))

    act(() => vi.advanceTimersByTime(16 * 60_000))

    expect(warning()).toBeInTheDocument()
  })

  it('warns as soon as the app is visible again', () => {
    openAt(new Date(2026, 2, 10, 12, 0))

    // In background the timers are suspended: only the clock moves.
    vi.setSystemTime(new Date(2026, 2, 10, 13, 0))
    act(() => void document.dispatchEvent(new Event('visibilitychange')))

    expect(warning()).toBeInTheDocument()
  })
})

describe('HomePage', () => {
  const stubImage = (outcome: 'onload' | 'onerror') =>
    vi.stubGlobal(
      'Image',
      class {
        onload?: () => void
        onerror?: () => void
        set src(_url: string) {
          queueMicrotask(() => this[outcome]?.())
        }
      },
    )

  beforeEach(() => {
    onTable('user_glucose', { data: [{ value: 200 }] })
    supabase.rpc.mockResolvedValue({ data: [recipeRow], error: null })
  })

  it('shows glucose, actions and recipes', async () => {
    renderApp(<HomePage />, { user: fakeUser() })

    expect(await screen.findByText('Hiperglicemia')).toBeInTheDocument()
    expect(screen.getByText('200')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Bem-vindo, Ana')
    expect(screen.getByText('80% compatível')).toBeInTheDocument()
  })

  it.each([
    [/Refeição/, '/register-meal'],
    [/Insulina/, '/register-insulin'],
    [/Risoto/, '/recipe/r1'],
  ])('navigates with %s', async (name, path) => {
    renderApp(<HomePage />, { user: fakeUser() })

    await userEvent.click(await screen.findByRole('button', { name }))

    expect(location()).toBe(path)
  })

  it('explains an empty recipe list and hides the card without readings', async () => {
    onTable('user_glucose', { data: [] })
    supabase.rpc.mockResolvedValue({ data: [], error: null })

    renderApp(<HomePage />, { user: fakeUser() })

    expect(await screen.findByText(/Nenhuma receita encontrada/)).toBeInTheDocument()
    expect(screen.queryByText('mg/dL')).not.toBeInTheDocument()
  })

  it.each(['onload', 'onerror'] as const)('waits for the avatar (%s)', async (outcome) => {
    stubImage(outcome)

    renderApp(<HomePage />, { user: fakeUser({ avatar_url: 'me.png' }) })

    expect(await screen.findByText('Hiperglicemia')).toBeInTheDocument()
  })

  it('warns on the card when the reading is old, and only then', () => {
    const warning = /Leitura antiga/
    const { rerender } = render(<GlucoseCard value={1} status="normal" source="manual" measuredAt={new Date().toISOString()} />)
    expect(screen.queryByText(warning)).not.toBeInTheDocument()

    rerender(<GlucoseCard value={1} status="normal" source="manual" measuredAt="2020-01-01T12:00:00Z" />)

    expect(screen.getByText(warning)).toBeInTheDocument()
    expect(screen.getByText(/Informado por você, 01\/01/)).toBeInTheDocument()
  })

  it.each([
    ['low', 'Hipoglicemia'], ['normal', 'Dentro da Meta'], ['high', 'Hiperglicemia'],
  ] as const)('labels a %s status as "%s"', (status, label) => {
    render(<GlucoseCard value={1} status={status} source="manual" />)

    expect(screen.getByText(label)).toBeInTheDocument()
  })
})

describe('recipe details', () => {
  const data = {
    ...recipeRow,
    description: 'Cremoso',
    preparation: 'Cozinhe.',
    recipe_ingredients: [{ name: 'arroz', quantity: '1 xícara', section: 'main' }],
  }
  const open = (url = '/recipe/r1', path = '/recipe/:id') => renderApp(<RecipeDetailsPage />, { path, url })

  it('shows the recipe, its nutrition and both tabs', async () => {
    onTable('recipes', { data })
    open()

    expect(await screen.findByRole('heading', { name: 'Risoto' })).toBeInTheDocument()
    for (const text of ['Cremoso', '2g', '3g', '4g', '5g', 'Ingredientes Gerais', '1 xícara arroz']) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }

    await userEvent.click(screen.getByRole('button', { name: 'Preparação' }))
    expect(screen.getByText('Cozinhe.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ingredientes' }))
    expect(screen.getByText('1 xícara arroz')).toBeInTheDocument()
  })

  it('shows "--" for fat and fiber that are not informed, never zero', async () => {
    onTable('recipes', { data: { ...data, fat: null, fiber: null } })
    open()

    expect(await screen.findAllByText('--')).toHaveLength(2)
    expect(screen.queryByText('0g')).not.toBeInTheDocument()
  })

  it('falls back when there is no preparation or description', async () => {
    onTable('recipes', { data: { ...data, preparation: null, description: null } })
    open()

    await userEvent.click(await screen.findByRole('button', { name: 'Preparação' }))

    expect(screen.getByText('Modo de preparo não disponível.')).toBeInTheDocument()
  })

  it('reuses the cached recipe without querying again', async () => {
    onTable('recipes', { data })
    const first = open()
    await screen.findByRole('heading', { name: 'Risoto' })
    first.unmount()
    queries.length = 0

    open()

    expect(await screen.findByRole('heading', { name: 'Risoto' })).toBeInTheDocument()
    expect(queries).toHaveLength(0)
  })

  const failure = /Não foi possível carregar esta receita/
  const cacheKey = '@tiabete:recipe_details:r1'
  const DAY_MS = 24 * 60 * 60 * 1000

  it.each([
    ['is unknown', { data: null }],
    ['cannot be fetched', () => Promise.reject(new Error('offline'))],
  ])('explains when the recipe %s', async (_case, handler) => {
    onTable('recipes', handler)
    open()

    expect(await screen.findByText(failure)).toBeInTheDocument()
  })

  it('stops loading after a failed request', async () => {
    onTable('recipes', () => Promise.reject(new Error('offline')))
    const { result } = renderAppHook(() => useRecipeDetails('r1'))

    await waitFor(() => expect(result.current.loading).toBe(false))
  })

  it('ignores and replaces an unreadable cache entry', async () => {
    localStorage.setItem(cacheKey, '{')
    onTable('recipes', { data })
    open()

    expect(await screen.findByRole('heading', { name: 'Risoto' })).toBeInTheDocument()
  })

  it('fetches again once the cache is a day old', async () => {
    vi.useFakeTimers({ now: new Date(2026, 2, 10), shouldAdvanceTime: true })
    onTable('recipes', { data })
    const first = open()
    await screen.findByRole('heading', { name: 'Risoto' })
    first.unmount()
    onTable('recipes', { data: { ...data, title: 'Risoto novo' } })
    vi.advanceTimersByTime(DAY_MS)

    open()

    expect(await screen.findByRole('heading', { name: 'Risoto novo' })).toBeInTheDocument()
  })

  it('keeps showing the old copy when it cannot be refreshed', async () => {
    vi.useFakeTimers({ now: new Date(2026, 2, 10), shouldAdvanceTime: true })
    onTable('recipes', { data })
    const first = open()
    await screen.findByRole('heading', { name: 'Risoto' })
    first.unmount()
    onTable('recipes', () => Promise.reject(new Error('offline')))
    vi.advanceTimersByTime(DAY_MS)

    open()

    expect(await screen.findByRole('heading', { name: 'Risoto' })).toBeInTheDocument()
    expect(screen.queryByText(failure)).not.toBeInTheDocument()
  })

  it('does not show the previous recipe while another id loads', async () => {
    onTable('recipes', { data })
    const { result, rerender } = renderHook(({ id }) => useRecipeDetails(id), { initialProps: { id: 'r1' } })
    await waitFor(() => expect(result.current.recipe?.id).toBe('r1'))
    onTable('recipes', () => new Promise(() => {}))

    rerender({ id: 'r2' })

    expect(result.current).toMatchObject({ recipe: null, loading: true })
  })

  it('does not query without an id', async () => {
    open('/recipe', '/recipe')

    await screen.findAllByRole('button')
    expect(queries).toHaveLength(0)
  })

  it('titles the ingredient sections', () => {
    expect(['main', 'sauce', 'pasta', 'filling', 'Principal', 'topping'].map(formatSectionTitle)).toEqual([
      'Ingredientes Gerais', 'Molho', 'Massa', 'Recheio', 'Principal', 'Topping',
    ])
  })

  it('has sample recipes with unique ids', () => {
    expect(new Set(sampleRecipes.map((r) => r.id)).size).toBe(sampleRecipes.length)
  })
})

describe('support locations', () => {
  const rows = [
    { id: 's1', name: 'Farma', address: 'Rua A', phone: '123', display_distance: '1 km', is_partner: true, coupon_code: 'DOCE10', category: 'Farmácia' },
    { id: 's2', name: 'Hosp', address: 'Rua B', phone: null, display_distance: '2 km', is_partner: false, coupon_code: 'X', category: 'Hospital' },
  ]
  const search = () => screen.getByPlaceholderText('Buscar local...')
  const tick = (ms = 500) => act(() => vi.advanceTimersByTimeAsync(ms))

  beforeEach(() => vi.useFakeTimers())

  async function open() {
    renderApp(<SupportLocationPage />)
    await act(() => vi.advanceTimersByTimeAsync(0))
  }

  it('lists locations, with partner badge and pharmacy coupon', async () => {
    onTable('support_locations_ranked', { data: rows })
    await open()
    expect(screen.queryByText('Local Inexistente')).not.toBeInTheDocument()

    await tick()

    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Farma', 'Hosp'])
    expect(screen.getByText('Parceiro')).toBeInTheDocument()
    expect(screen.getByText('Cupom: DOCE10')).toBeInTheDocument()
    expect(screen.queryByText('Cupom: X')).not.toBeInTheDocument()
    expect(screen.getByText('Sem telefone')).toBeInTheDocument()
    expect(screen.getByText('2 km')).toBeInTheDocument()
  })

  it('searches once, after the user stops typing', async () => {
    await open()
    await tick()
    queries.length = 0

    fireEvent.change(search(), { target: { value: 'fa' } })
    await tick(300)
    fireEvent.change(search(), { target: { value: 'farma' } })
    await tick()

    expect(queries).toHaveLength(1)
    expect(argsOf(queries[0], 'or')?.[0]).toContain('%farma%')
    expect(screen.getByText('Local Inexistente')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(search()).toHaveValue('')
  })

  it('recovers when the request throws', async () => {
    onTable('support_locations_ranked', () => {
      throw new Error('offline')
    })
    await open()

    await tick()

    expect(screen.getByText('Local Inexistente')).toBeInTheDocument()
  })

  it('shows the results of the latest search', async () => {
    let releaseFirst!: (value: { data: unknown }) => void
    onTable('support_locations_ranked', () => new Promise((resolve) => (releaseFirst = resolve)))
    await open()
    await tick()
    onTable('support_locations_ranked', { data: [rows[1]] })
    fireEvent.change(search(), { target: { value: 'hosp' } })
    await tick()

    await act(async () => releaseFirst({ data: [rows[0]] }))

    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Hosp')
  })
})
