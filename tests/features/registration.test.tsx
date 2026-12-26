import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RegisterInsulinPage } from '@features/register-insulin/register-insulin-page'
import { useRegisterInsulin } from '@features/register-insulin/hooks/use-register-insulin'
import { InsulinHelpModal } from '@features/register-insulin/components/insulin-help-modal'
import { RegisterMealPage } from '@features/register-meal/register-meal-page'
import { FOOD_GUIDE_DATA } from '@features/register-meal/@constants'
import { useMealFoods } from '@features/register-meal/hooks/use-meal-foods'
import { calculateTotals, inferKind, pluralize } from '@features/register-meal/utils'
import { render } from '@testing-library/react'
import { bySelector } from '../support/dom'
import { argsOf, fakeUser, onTable, queriesFor, supabase } from '../support/fake-supabase'
import { renderApp, renderAppHook } from '../support/render'

const location = () => screen.getByTestId('location').textContent
const user = () => userEvent.setup()

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('register insulin', () => {
  const open = async () => {
    renderApp(<RegisterInsulinPage />, { user: fakeUser() })
    await screen.findByRole('heading', { name: 'Registrar Insulina' })
  }
  const counter = () => bySelector('.units-number').textContent
  const [minus, plus] = [0, 1].map((i) => () => document.querySelectorAll<HTMLElement>('.circle-btn')[i])
  const confirm = () => user().click(screen.getByRole('button', { name: 'Confirmar Aplicação' }))

  it('counts units without going below zero', async () => {
    await open()

    await user().click(minus())
    expect(counter()).toBe('0')
    await user().click(plus())
    await user().click(plus())
    await user().click(minus())
    expect(counter()).toBe('1')
  })

  it('requires at least one unit', async () => {
    await open()

    await confirm()

    expect(screen.getByText('Adicione ao menos uma unidade de insulina')).toBeInTheDocument()
    expect(queriesFor('insulin_records')).toHaveLength(0)
  })

  it('saves rapid insulin for a meal by default and goes to the records', async () => {
    await open()

    await user().click(plus())
    await confirm()

    await waitFor(() => expect(location()).toBe('/records'))
    expect(argsOf(queriesFor('insulin_records')[0], 'insert')?.[0]).toMatchObject({
      units: 1, type: 'rapid', reason: 'meal',
    })
  })

  it('saves the chosen type and reason', async () => {
    await open()

    await user().click(screen.getByRole('button', { name: 'Basal' }))
    await user().click(screen.getByRole('button', { name: 'Correção' }))
    await user().click(plus())
    await confirm()

    expect(argsOf(queriesFor('insulin_records')[0], 'insert')?.[0]).toMatchObject({ type: 'basal', reason: 'correction' })
  })

  it.each([
    ['Rápida', 'Refeição', 'rapid', 'meal'],
    ['Mista', 'Outro', 'mixed', 'other'],
  ])('stores %s / %s with the values the database accepts', async (typeLabel, reasonLabel, type, reason) => {
    await open()

    await user().click(screen.getByRole('button', { name: typeLabel }))
    await user().click(screen.getByRole('button', { name: reasonLabel }))
    await user().click(plus())
    await confirm()

    expect(argsOf(queriesFor('insulin_records')[0], 'insert')?.[0]).toMatchObject({ type, reason })
  })

  it('stays on the page when saving fails', async () => {
    onTable('insulin_records', { error: { message: 'x' } })
    await open()

    await user().click(plus())
    await confirm()

    await waitFor(() => expect(bySelector('.error-banner')).toBeInTheDocument())
    expect(location()).toBe('/test')
  })

  it('does not register the same dose twice while saving', async () => {
    onTable('insulin_records', () => new Promise(() => {}))
    await open()

    await user().click(plus())
    await confirm()
    await confirm()

    expect(queriesFor('insulin_records', 'insert')).toHaveLength(1)
  })

  it('tells the user that saving failed', async () => {
    onTable('insulin_records', { error: { message: 'x' } })
    await open()

    await user().click(plus())
    await confirm()

    expect(await screen.findByText('Erro ao salvar. Tente novamente.', {}, { timeout: 500 })).toBeInTheDocument()
  })

  it('shows the current time and the guide', async () => {
    vi.useFakeTimers({ now: new Date(2026, 2, 10, 9, 5), shouldAdvanceTime: true })
    await open()
    expect(screen.getByText('Hoje, 09:05')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Guia de Insulina/ }))
    expect(screen.getByText('O que é este registro?')).toBeInTheDocument()
    fireEvent.click(bySelector('.close-btn'))
    act(() => void vi.advanceTimersByTime(300))
    expect(screen.queryByText('O que é este registro?')).not.toBeInTheDocument()
  })

  it('exposes the loading state while saving', async () => {
    const { result } = renderAppHook(useRegisterInsulin, { user: fakeUser() })
    act(() => result.current.incrementUnits())

    await act(() => result.current.register())

    expect(result.current).toMatchObject({ loading: false, error: null })
  })

  it('has a standalone help modal', async () => {
    const onClose = vi.fn()
    const closed = render(<InsulinHelpModal isOpen={false} onClose={onClose} />)
    expect(closed.container).toBeEmptyDOMElement()
    closed.unmount()

    render(<InsulinHelpModal isOpen onClose={onClose} />)
    await user().click(screen.getByText('Tipos de Insulina'))
    expect(onClose).not.toHaveBeenCalled()
    await user().click(screen.getByRole('button'))
    expect(onClose).toHaveBeenCalled()
  })
})

const foodRow = (id: string, name: string, portions: [string, number][]) => ({
  id, name, image_url: `${id}.png`, calories: 200, carbs: 40, protein: 10, fat: 5, fiber: 2,
  food_portions: portions.map(([label, grams], i) => ({ id: `${id}-${i}`, label, grams })),
})

describe('register meal', () => {
  beforeEach(() => {
    onTable('foods', {
      data: [foodRow('f1', 'Arroz', [['50 g', 50], ['colher', 25]]), foodRow('f2', 'Banana', [['unidade', 80]])],
    })
  })

  const open = async () => {
    renderApp(<RegisterMealPage />, { user: fakeUser() })
    await screen.findByText('Arroz')
  }
  const addedRow = () => bySelector('.added-foods .food-row')
  const quantity = () => bySelector('.quantity-pill span')
  const [less, more] = [0, 1].map((i) => () => document.querySelectorAll<HTMLElement>('.quantity-pill button')[i])
  const add = (name: string) =>
    user().click(within(screen.getByText(name).closest<HTMLElement>('.food-row')!).getByRole('button', { name: 'Adicionar' }))

  it('adds a food in its first portion and removes it from the available list', async () => {
    await open()
    expect(screen.getByText('Nenhum alimento adicionado')).toBeInTheDocument()

    await add('Arroz')

    expect(quantity()).toHaveTextContent('50 g')
    for (const text of ['20g carbs', '5g prot', '2.5g gord', '1g fibra', '100 kcal']) {
      expect(within(addedRow()).getByText(text)).toBeInTheDocument()
    }
    expect(bySelector('.total-food-calories')).toHaveTextContent('100 kcal')
    expect(screen.getAllByRole('button', { name: 'Adicionar' })).toHaveLength(1)
  })

  it('steps the quantity by the portion size, never down to zero', async () => {
    await open()
    await add('Arroz')

    await user().click(more())
    expect(quantity()).toHaveTextContent('100 g')
    expect(bySelector('.total-food-calories')).toHaveTextContent('200 kcal')

    await user().click(less())
    await user().click(less())
    expect(quantity()).toHaveTextContent('50 g')
  })

  it('cycles portions: units reset to one, grams keep the current weight', async () => {
    await open()
    await add('Arroz')

    await user().click(quantity())
    expect(quantity()).toHaveTextContent('1 colher')
    await user().click(more())
    expect(quantity()).toHaveTextContent('2 colheres')
    await user().click(more())
    await user().click(quantity())
    expect(quantity()).toHaveTextContent('75 g')
    await user().click(more())
    expect(quantity()).toHaveTextContent('125 g')
  })

  it('only changes the food that was acted on', async () => {
    await open()
    await add('Arroz')
    await add('Banana')
    expect(screen.getByText('Nenhum alimento disponível')).toBeInTheDocument()

    await user().click(document.querySelectorAll<HTMLElement>('.quantity-pill button')[1])
    await user().click(document.querySelectorAll<HTMLElement>('.quantity-pill span')[0])

    const pills = [...document.querySelectorAll('.quantity-pill span')].map((e) => e.textContent)
    expect(pills).toEqual(['1 colher', '1 unidade'])
    expect(bySelector('.total-food-calories')).toHaveTextContent('210 kcal')
  })

  it('adds a food with no registered portion by weight, per 100 g', async () => {
    onTable('foods', { data: [foodRow('f3', 'Tapioca', [])] })
    renderApp(<RegisterMealPage />, { user: fakeUser() })
    await screen.findByText('Tapioca')

    await add('Tapioca')
    await user().click(quantity())
    await user().click(screen.getByRole('button', { name: 'Registrar Refeição' }))

    await waitFor(() => expect(location()).toBe('/records'))
    expect(supabase.rpc).toHaveBeenCalledWith('register_meal', {
      items: [expect.objectContaining({ food_id: 'f3', grams: 100, portion_label: '100 g', total_calories: 200 })],
    })
  })

  it('saves the meal and goes to the records', async () => {
    await open()
    await add('Banana')

    await user().click(screen.getByRole('button', { name: 'Registrar Refeição' }))

    await waitFor(() => expect(location()).toBe('/records'))
    expect(supabase.rpc).toHaveBeenCalledWith('register_meal', {
      items: [expect.objectContaining({ food_id: 'f2', food_name: 'Banana', grams: 80, portion_label: 'unidade', total_calories: 160 })],
    })
  })

  it('allows trying again when saving fails', async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: { message: 'x' } })
    const { result } = renderAppHook(useMealFoods, { user: fakeUser() })

    await act(() => result.current.registerMeal().catch(() => {}))

    expect(result.current.saving).toBe(false)
    expect(result.current.error).toBe('Não foi possível registrar a refeição')
  })

  it('filters by name and warns when nothing matches', async () => {
    await open()
    const search = screen.getByPlaceholderText('Buscar alimento...')

    await user().type(search, ' BAN ')
    expect(screen.queryByText('Arroz')).not.toBeInTheDocument()
    expect(screen.getByText('Banana')).toBeInTheDocument()

    await user().type(search, 'zzz')
    expect(screen.getByText('Alimento inexistente')).toBeInTheDocument()

    await user().click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(screen.getByText('Arroz')).toBeInTheDocument()
  })

  it('explains in the guide that only counted measures reset the amount', () => {
    const help = FOOD_GUIDE_DATA.find((section) => section.title === 'Trocar a Medida')!
    const text = help.items.map((item) => item.desc).join(' ')

    expect(text).toContain('Ao passar para uma medida em gramas, o peso atual é mantido.')
    expect(text).not.toContain('valor mínimo')
  })

  it('opens and closes the guide', async () => {
    await open()

    await user().click(screen.getByRole('button', { name: /Guia de Refeição/ }))
    expect(screen.getByText('Buscar Alimentos')).toBeInTheDocument()
    await user().click(bySelector('.close-btn'))
    await waitFor(() => expect(screen.queryByText('Buscar Alimentos')).not.toBeInTheDocument())
  })
})

describe('meal calculations', () => {
  const food = { id: 'f', name: 'x', image_url: '', calories: 155, carbs: 33.33, protein: 12.34, fat: 0.55, fiber: 1, portions: [] }

  it('scales nutrients from 100 g, rounding calories and keeping one decimal', () => {
    expect(calculateTotals(food, 150)).toEqual({ totalCalories: 233, totalCarbs: 50, totalProtein: 18.5, totalFat: 0.8, totalFiber: 1.5 })
  })

  it.each([
    ['100 g', 'GRAM'],
    ['unidade', 'UNIT'],
    ['concha', 'UNIT'],
  ])('classifies "%s" as %s', (label, kind) => {
    expect(inferKind(label)).toBe(kind)
  })

  it.each(['50 g', '5g'])('classifies the weight "%s" as grams', (label) => {
    expect(inferKind(label)).toBe('GRAM')
  })

  it.each(['gomo', 'bago', 'fatia grande'])('classifies "%s" as a unit', (label) => {
    expect(inferKind(label)).toBe('UNIT')
  })

  it.each([
    ['unidade', 'unidades'],
    ['porção', 'porções'],
    ['porção média', 'porções média'],
    ['homem', 'homens'],
    ['colher de sopa', 'colheres de sopa'],
    ['noz', 'nozes'],
    ['chips', 'chips'],
  ])('pluralizes "%s" as "%s"', (label, plural) => {
    expect(pluralize(label, 2)).toBe(plural)
    expect(pluralize(label, 1)).toBe(label)
  })
})
