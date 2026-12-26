import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ConfigGlucosePage } from '@features/config/glucose/config-glucose-page'
import { useConfigGlucose } from '@features/config/glucose/hooks/use-config-glucose'
import { ConfigGoalsPage } from '@features/config/goals/config-goals-page'
import { useConfigGoals } from '@features/config/goals/hooks/use-config-goals'
import { ConfigInsulinRatioPage } from '@features/config/insulin-ratio/config-insulin-ratio-page'
import { useConfigInsulinRatio } from '@features/config/insulin-ratio/hooks/use-config-insulin-ratio'
import { ConfigPantryPage } from '@features/config/pantry/config-pantry-page'
import { useConfigPantry } from '@features/config/pantry/hooks/use-config-pantry'
import { ConfigProfilePage } from '@features/config/profile/config-profile-page'
import { ConfigSensorPage } from '@features/config/sensor/config-sensor-page'
import { ConfigSupportNetworkPage } from '@features/config/support-network/support-network-page'
import { PrivateRoute } from '../../src/routes/components/private-route'
import { bySelector } from '../support/dom'
import { argsOf, emitAuth, fakeUser, onTable, operationOf, queriesFor, supabase } from '../support/fake-supabase'
import { renderApp, renderAppHook } from '../support/render'

const location = () => screen.getByTestId('location').textContent
const goneBack = () => waitFor(() => expect(location()).toBe('/previous'))
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const finish = () => click('Finalizar')
const ready = () => waitFor(() => expect(screen.getByRole('button', { name: /Finalizar|Conectar$/ })).toBeEnabled())
const saved = (table: string, operation = 'upsert') => argsOf(queriesFor(table, operation)[0], operation)?.[0]
const type = (placeholder: string, value: string) =>
  fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } })

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

const open = (page: React.ReactNode) => renderApp(page, { user: fakeUser() })

describe('glucose settings', () => {
  it('saves a manual reading and goes back', async () => {
    open(<ConfigGlucosePage />)
    await screen.findByRole('heading', { name: 'Glicemia' })

    type('Glicemia atual em mg/dL', '130')
    await finish()

    await goneBack()
    expect(saved('user_glucose', 'insert')).toMatchObject({ value: 130 })
  })

  it('does not save a reading of zero and says why', async () => {
    open(<ConfigGlucosePage />)
    await screen.findByRole('heading', { name: 'Glicemia' })

    await finish()

    expect(await screen.findByText('Valor de glicemia inválido')).toBeInTheDocument()
    expect(queriesFor('user_glucose')).toHaveLength(0)
    expect(location()).toBe('/test')
  })

  it('stays on the page when saving fails', async () => {
    onTable('user_glucose', { error: { message: 'x' } })
    const { result } = renderAppHook(useConfigGlucose, { user: fakeUser() })
    act(() => result.current.setValue({ value: 100, measuredAt: '2026-01-01T00:00:00.000Z' }))

    await act(() => result.current.save().catch(() => {}))

    expect(queriesFor('user_glucose')).toHaveLength(1)
    expect(location()).toBe('/test')
  })

  it('shows an error when the database refuses an out-of-range reading', async () => {
    onTable('user_glucose', { error: { code: '23514' } })
    open(<ConfigGlucosePage />)
    await screen.findByRole('heading', { name: 'Glicemia' })

    type('Glicemia atual em mg/dL', '5000')
    await finish()

    expect(await screen.findByText('Não foi possível salvar a glicemia')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })
})

describe('goals settings', () => {
  it('loads the stored goals, saves the change and goes back', async () => {
    onTable('user_goals', { data: { min_glucose: 80, max_glucose: 160 } })
    open(<ConfigGoalsPage />)
    await ready()
    expect(screen.getByPlaceholderText('Meta mínima em mg/dL')).toHaveValue(80)

    type('Meta máxima em mg/dL', '170')
    await finish()

    await goneBack()
    expect(saved('user_goals')).toMatchObject({ min_glucose: 80, max_glucose: 170 })
  })

  it('starts empty without stored goals', async () => {
    open(<ConfigGoalsPage />)
    await ready()

    expect(screen.getByPlaceholderText('Meta mínima em mg/dL')).toHaveValue(null)
  })

  it('does not save a minimum above the maximum', async () => {
    open(<ConfigGoalsPage />)
    await ready()

    type('Meta mínima em mg/dL', '200')
    type('Meta máxima em mg/dL', '100')
    await finish()

    expect(queriesFor('user_goals', 'upsert')).toHaveLength(0)
    expect(screen.getByText('Intervalo de glicemia inválido')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })

  it('does not save empty goals', async () => {
    open(<ConfigGoalsPage />)
    await ready()

    await finish()

    expect(queriesFor('user_goals', 'upsert')).toHaveLength(0)
    expect(screen.getByText('Intervalo de glicemia inválido')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })

  it('stays on the page and shows an error when the database refuses the goals', async () => {
    onTable('user_goals', (q) =>
      q.ops[0].method === 'upsert' ? { error: { code: '23514' } } : { data: { min_glucose: 80, max_glucose: 700 } })
    open(<ConfigGoalsPage />)
    await ready()

    await finish()

    expect(await screen.findByText('Não foi possível salvar as metas')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })
})

describe('goals settings after a failed load', () => {
  const failLoad = () => onTable('user_goals', { data: null, error: { code: 'X' } })

  it('says so and does not let the empty form replace the stored goals', async () => {
    failLoad()
    open(<ConfigGoalsPage />)
    expect(await screen.findByText('Não foi possível carregar as metas')).toBeInTheDocument()

    type('Meta mínima em mg/dL', '80')
    type('Meta máxima em mg/dL', '160')
    await finish()

    expect(screen.getByRole('button', { name: 'Finalizar' })).toBeDisabled()
    expect(queriesFor('user_goals', 'upsert')).toHaveLength(0)
    expect(location()).toBe('/test')
  })

  it('refuses to save from the hook', async () => {
    failLoad()
    const { result } = renderAppHook(useConfigGoals, { user: fakeUser() })
    await waitFor(() => expect(result.current.loading).toBe(false))
    act(() => result.current.setValue({ min: 80, max: 160 }))

    await act(() => result.current.save())

    expect(queriesFor('user_goals', 'upsert')).toHaveLength(0)
  })
})

describe('pantry settings', () => {
  const item = (name: string) => screen.getByRole('button', { name: new RegExp(name) })

  it('loads the selection, toggles items and saves', async () => {
    onTable('user_pantry', { data: [{ item: 'arroz' }] })
    open(<ConfigPantryPage />)
    await ready()
    expect(item('Arroz')).toHaveClass('pantry-item-selected-form')

    await userEvent.click(item('Arroz'))
    await userEvent.click(item('Ovos'))
    await finish()

    await goneBack()
    expect(supabase.rpc).toHaveBeenCalledExactlyOnceWith('save_pantry', { items: ['ovos'] })
  })

  it('reports a loading failure', async () => {
    onTable('user_pantry', { data: null, error: { message: 'x' } })
    open(<ConfigPantryPage />)

    expect(await screen.findByText('Não foi possível carregar os itens da despensa')).toBeInTheDocument()
  })

  it('does not erase the stored pantry after a failed load', async () => {
    onTable('user_pantry', { data: null, error: { message: 'x' } })
    open(<ConfigPantryPage />)
    await screen.findByText('Não foi possível carregar os itens da despensa')

    await finish()

    expect(screen.getByRole('button', { name: 'Finalizar' })).toBeDisabled()
    expect(supabase.rpc).not.toHaveBeenCalled()
    expect(location()).toBe('/test')
  })

  it('refuses to save from the hook after a failed load', async () => {
    onTable('user_pantry', { data: null, error: { message: 'x' } })
    const { result } = renderAppHook(useConfigPantry, { user: fakeUser() })
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(() => result.current.save())

    expect(supabase.rpc).not.toHaveBeenCalled()
  })

  it('reports a saving failure and stays', async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: { message: 'x' } })
    open(<ConfigPantryPage />)
    await ready()

    await finish()

    expect(await screen.findByText('Não foi possível salvar a despensa')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })
})

describe('insulin ratio settings', () => {
  const checkbox = () => screen.getByRole('checkbox')
  const inputs = () => screen.getAllByRole('textbox')

  it('starts with a single ratio when nothing is stored, and saves it', async () => {
    open(<ConfigInsulinRatioPage />)
    await ready()
    expect(checkbox()).not.toBeChecked()

    fireEvent.change(inputs()[0], { target: { value: '12' } })
    await finish()

    await goneBack()
    expect(saved('user_insulin_ratio')).toMatchObject({ custom_by_time: false, single_ratio: 12 })
  })

  it('offers one ratio per meal when customised', async () => {
    open(<ConfigInsulinRatioPage />)
    await ready()

    await userEvent.click(checkbox())
    expect(inputs()).toHaveLength(4)
    fireEvent.change(inputs()[1], { target: { value: '9' } })
    await finish()

    expect(saved('user_insulin_ratio')).toMatchObject({
      custom_by_time: true,
      breakfast_ratio: null, lunch_ratio: 9, dinner_ratio: null, supper_ratio: null,
    })
  })

  it.each([
    [{ custom_by_time: true, breakfast_ratio: 7 }, true, '7'],
    [{ custom_by_time: false, single_ratio: 15 }, false, '15'],
    [{ custom_by_time: false, single_ratio: null }, false, '0'],
  ])('loads %j', async (data, custom, value) => {
    onTable('user_insulin_ratio', { data })
    open(<ConfigInsulinRatioPage />)
    await ready()

    expect(checkbox()).toHaveProperty('checked', custom)
    expect(inputs()[0]).toHaveValue(value)
  })

  it('fills the meal list when customising a stored custom config without ratios', async () => {
    onTable('user_insulin_ratio', { data: { custom_by_time: true } })
    open(<ConfigInsulinRatioPage />)
    await ready()

    await userEvent.click(checkbox())
    await userEvent.click(checkbox())

    expect(inputs()).toHaveLength(4)
  })

  it('shows each stored ratio next to its meal', async () => {
    onTable('user_insulin_ratio', { data: { custom_by_time: true, lunch_ratio: 9, supper_ratio: 11.5 } })
    open(<ConfigInsulinRatioPage />)
    await ready()

    expect(inputs().map((input) => (input as HTMLInputElement).value)).toEqual(['', '9', '', '11.5'])
  })

  it('does not save a ratio that is not a number', async () => {
    open(<ConfigInsulinRatioPage />)
    await ready()

    fireEvent.change(inputs()[0], { target: { value: 'dez' } })
    await finish()

    expect(await screen.findByText('Não foi possível salvar a razão insulina/carboidrato')).toBeInTheDocument()
    expect(queriesFor('user_insulin_ratio', 'upsert')).toHaveLength(0)
  })

  it('ignores a change to an unknown slot', async () => {
    const { result } = renderAppHook(useConfigInsulinRatio, { user: fakeUser() })
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => result.current.onTimeRatioChange(9, '1'))

    expect(result.current.timeRatios).toHaveLength(4)
  })

  it('does not overwrite the stored ratios after a failed load', async () => {
    onTable('user_insulin_ratio', { data: null, error: { code: 'X' } })
    open(<ConfigInsulinRatioPage />)
    expect(await screen.findByText('Não foi possível carregar a razão insulina/carboidrato')).toBeInTheDocument()

    await finish()

    expect(screen.getByRole('button', { name: 'Finalizar' })).toBeDisabled()
    expect(queriesFor('user_insulin_ratio', 'upsert')).toHaveLength(0)
    expect(location()).toBe('/test')
  })

  it('refuses to save from the hook after a failed load', async () => {
    onTable('user_insulin_ratio', { data: null, error: { code: 'X' } })
    const { result } = renderAppHook(useConfigInsulinRatio, { user: fakeUser() })
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(() => result.current.save())

    expect(queriesFor('user_insulin_ratio', 'upsert')).toHaveLength(0)
  })

  it('reports a saving failure and stays', async () => {
    onTable('user_insulin_ratio', (q) =>
      q.ops[0].method === 'upsert' ? { error: { code: 'X' } } : { data: null })
    open(<ConfigInsulinRatioPage />)
    await ready()

    await finish()

    expect(await screen.findByText('Não foi possível salvar a razão insulina/carboidrato')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })
})

describe('profile settings', () => {
  const user = fakeUser({ name: 'Ana', birthDate: '01/01/2000' })
  const openProfile = async () => {
    renderApp(<ConfigProfilePage />, { user })
    await ready()
  }

  it('loads the profile, saves name and birth date and goes back', async () => {
    await openProfile()
    expect(screen.getByPlaceholderText('Email')).toHaveValue('ana@example.com')

    type('Nome Completo', 'Bia')
    await finish()

    await goneBack()
    expect(supabase.auth.updateUser).toHaveBeenCalledWith({ data: { name: 'Bia', birthDate: '01/01/2000' } })
    expect(supabase.storage.bucket.upload).not.toHaveBeenCalled()
  })

  it('uploads the new photo before saving', async () => {
    await openProfile()

    await userEvent.upload(bySelector<HTMLInputElement>('input[type="file"]'), new File(['x'], 'a.png', { type: 'image/png' }))
    await finish()

    await goneBack()
    expect(supabase.storage.bucket.upload).toHaveBeenCalled()
  })

  it.each([
    ['photo', () => supabase.storage.bucket.upload.mockResolvedValue({ error: { message: 'x' } }), 'Erro ao salvar a foto de perfil.'],
    ['data', () => supabase.auth.updateUser.mockResolvedValue({ data: {}, error: { message: 'x' } }), 'Erro ao salvar os dados do perfil.'],
    ['request', () => supabase.auth.updateUser.mockRejectedValue('offline'), 'Não foi possível salvar o perfil'],
  ])('reports a %s failure', async (kind, arrange, message) => {
    arrange()
    await openProfile()
    if (kind === 'photo') {
      await userEvent.upload(bySelector<HTMLInputElement>('input[type="file"]'), new File(['x'], 'a.png', { type: 'image/png' }))
    }

    await finish()

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(location()).toBe('/test')
  })
})

describe('profile settings behind the private route', () => {
  it('stays on screen with the typed data and the reason when saving fails after the photo', async () => {
    supabase.auth.updateUser
      .mockImplementationOnce(async () => {
        const updated = fakeUser({ name: 'Ana', avatar_url: 'http://cdn.test/new.png' })
        emitAuth(updated)
        return { data: { user: updated }, error: null }
      })
      .mockResolvedValue({ data: { user: null }, error: { message: 'x' } })
    renderApp(<PrivateRoute><ConfigProfilePage /></PrivateRoute>, { user: fakeUser({ name: 'Ana' }) })
    await ready()

    type('Nome Completo', 'Bia')
    await userEvent.upload(bySelector<HTMLInputElement>('input[type="file"]'), new File(['x'], 'a.png', { type: 'image/png' }))
    await finish()

    expect(await screen.findByText('Erro ao salvar os dados do perfil.')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Nome Completo')).toHaveValue('Bia')
  })
})

describe('sensor settings', () => {
  const email = 'E-mail do LibreLinkUp'

  it('loads and saves the LibreLinkUp account', async () => {
    onTable('user_sensor', { data: { email: 'a@b.c' } })
    open(<ConfigSensorPage />)
    await ready()
    expect(screen.getByPlaceholderText(email)).toHaveValue('a@b.c')

    expect(screen.getByPlaceholderText('Senha')).toHaveValue('')
    type('Senha', 'new')
    await click('Conectar')

    await goneBack()
    expect(supabase.functions.invoke).toHaveBeenCalledWith('libre-reader', { body: { action: 'save', email: 'a@b.c', password: 'new' } })
  })

  it('requires both credentials', async () => {
    open(<ConfigSensorPage />)
    await ready()

    await click('Conectar')

    expect(screen.getByText('Credenciais Incorretas')).toBeInTheDocument()
    expect(queriesFor('user_sensor', 'upsert')).toHaveLength(0)
  })

  it('reports loading and saving failures', async () => {
    onTable('user_sensor', { data: null, error: { code: 'X' } })
    open(<ConfigSensorPage />)
    expect(await screen.findByText('Credenciais Incorretas')).toBeInTheDocument()

    supabase.functions.invoke.mockResolvedValue({ data: null, error: new Error('x') })
    type(email, 'a@b.c')
    type('Senha', 'pw')
    await click('Conectar')

    expect(location()).toBe('/test')
  })

  it('offers manual entry instead', async () => {
    open(<ConfigSensorPage />)

    await userEvent.click(await screen.findByRole('button', { name: /Adicione sua glicemia manualmente/ }))

    expect(location()).toBe('/config/glucose')
  })
})

describe('support network', () => {
  type Row = { id: string; name: string; phone: string; address: string }
  const cards = () => [...document.querySelectorAll<HTMLElement>('.support-network-card')]
  const cardOf = (name: string) => screen.getByRole('heading', { name }).closest<HTMLElement>('.support-network-card')!
  const emptyText = 'Você ainda não tem contatos de emergência cadastrados.'
  const failure = { error: { message: 'x' } }

  let rows: Row[] = []
  let failing: string | null = null

  /** A stateful stand-in for the table, so that a second visit reads what the first one wrote. */
  beforeEach(() => {
    rows = []
    failing = null
    onTable('support_contacts', (query) => {
      const operation = operationOf(query)
      if (operation === failing) return failure
      if (operation === 'insert') {
        const row = { id: `c${rows.length + 1}`, ...(argsOf(query, 'insert')![0] as Omit<Row, 'id'>) }
        rows = [...rows, row]
        return { data: row }
      }
      if (operation === 'delete') rows = rows.filter((row) => row.id !== argsOf(query, 'eq')![1])
      return { data: rows }
    })
  })

  const newContact = () => screen.getByRole('button', { name: 'Novo Contato' })
  const submit = () => screen.getByRole('button', { name: 'Adicionar Contato' })

  async function openNetwork() {
    const view = open(<ConfigSupportNetworkPage />)
    await waitFor(() => expect(newContact()).toBeEnabled())
    return view
  }

  async function fill(name: string, phone: string, address = '') {
    await userEvent.click(newContact())
    type('Nome do Contato', name)
    type('WhatsApp (Com DDD)', phone)
    type('Endereço', address)
  }

  async function addContact(name: string, phone: string, address = '') {
    await fill(name, phone, address)
    await userEvent.click(submit())
    await screen.findByRole('heading', { name: name.trim() })
  }

  it('saves a contact and lists it again on the next visit', async () => {
    const first = await openNetwork()
    expect(screen.getByText(emptyText)).toBeInTheDocument()

    await addContact(' Carla ', ' 11911112222 ', 'Rua C')

    expect(saved('support_contacts', 'insert')).toEqual({ name: 'Carla', phone: '11911112222', address: 'Rua C' })
    await userEvent.click(newContact())
    expect(screen.getByPlaceholderText('Nome do Contato')).toHaveValue('')

    first.unmount()
    await openNetwork()

    expect(cards()).toHaveLength(1)
    expect(cardOf('Carla')).toHaveTextContent('11911112222')
    expect(cardOf('Carla')).toHaveTextContent('Rua C')
  })

  it.each([
    ['', '11911112222', 'Informe o nome do contato'],
    ['Carla', '', 'Informe um telefone com DDD'],
    ['Carla', '123', 'Informe um telefone com DDD'],
  ])('says why it does not save name "%s" and phone "%s"', async (name, phone, reason) => {
    await openNetwork()
    await fill(name, phone)

    await userEvent.click(submit())

    expect(await screen.findByText(new RegExp(reason))).toBeInTheDocument()
    expect(queriesFor('support_contacts', 'insert')).toHaveLength(0)
    expect(submit()).toBeEnabled()
  })

  it('saves once on a double tap', async () => {
    await openNetwork()
    await fill('Carla', '11911112222')
    const button = submit()

    act(() => {
      // Both taps have to land before React renders the disabled button.
      const tap = () => fireEvent(button, new MouseEvent('click', { bubbles: true }))
      tap()
      tap()
    })

    await screen.findByRole('heading', { name: 'Carla' })
    expect(queriesFor('support_contacts', 'insert')).toHaveLength(1)
  })

  it('keeps what was typed when saving fails', async () => {
    failing = 'insert'
    await openNetwork()
    await fill('Carla', '11911112222', 'Rua C')

    await userEvent.click(submit())

    expect(await screen.findByText('Não foi possível salvar o contato')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Nome do Contato')).toHaveValue('Carla')
    expect(screen.getByPlaceholderText('WhatsApp (Com DDD)')).toHaveValue('11911112222')
    expect(screen.getByPlaceholderText('Endereço')).toHaveValue('Rua C')

    await userEvent.click(bySelector('.return-arrow-button'))

    expect(screen.queryByText('Não foi possível salvar o contato')).not.toBeInTheDocument()
  })

  it('reports a failed load instead of an empty list', async () => {
    failing = 'select'

    await openNetwork()

    expect(screen.getByText('Não foi possível carregar os contatos')).toBeInTheDocument()
    expect(screen.queryByText(emptyText)).not.toBeInTheDocument()
  })

  it('does not claim the list is empty while it loads', () => {
    onTable('support_contacts', () => new Promise(() => {}))

    open(<ConfigSupportNetworkPage />)

    return waitFor(() => {
      expect(newContact()).toBeDisabled()
      expect(screen.queryByText(emptyText)).not.toBeInTheDocument()
    })
  })

  it('removes a contact from the account', async () => {
    rows = [{ id: 'c1', name: 'Carla', phone: '11911112222', address: '' }]
    await openNetwork()

    await userEvent.click(bySelector('.delete', cardOf('Carla')))

    expect(await screen.findByText(emptyText)).toBeInTheDocument()
    expect(rows).toEqual([])
  })

  it('keeps the contact when removing fails', async () => {
    rows = [{ id: 'c1', name: 'Carla', phone: '11911112222', address: '' }]
    failing = 'delete'
    await openNetwork()

    await userEvent.click(bySelector('.delete', cardOf('Carla')))

    expect(await screen.findByText('Não foi possível remover o contato')).toBeInTheDocument()
    expect(cards()).toHaveLength(1)
  })

  it('can leave the form without adding', async () => {
    await openNetwork()
    await userEvent.click(newContact())

    await userEvent.click(bySelector('.return-arrow-button'))

    expect(screen.getByRole('heading', { name: 'Rede de Apoio' })).toBeInTheDocument()
    expect(queriesFor('support_contacts', 'insert')).toHaveLength(0)
  })

  it.each(['Rua C', ''])('asks only the tapped contact, with address "%s", for help on WhatsApp', async (address) => {
    const openWindow = vi.fn()
    vi.stubGlobal('open', openWindow)
    rows = [
      { id: 'c1', name: 'Carla', phone: '(11) 91111-2222', address },
      { id: 'c2', name: 'Bia', phone: '11933334444', address: '' },
    ]
    await openNetwork()

    await userEvent.click(bySelector('.alert', cardOf('Carla')))

    expect(openWindow).toHaveBeenCalledTimes(1)
    const [url, target] = openWindow.mock.calls[0]
    expect(target).toBe('_blank')
    expect(url).toContain('https://wa.me/5511911112222?text=')
    expect(decodeURIComponent(url)).toMatch(/\?text=SOS! Estou precisando de ajuda com minha glicemia\.$/)
    expect(screen.queryByRole('button', { name: /ALERTA DE EMERGÊNCIA/ })).not.toBeInTheDocument()
  })

  it('promises neither location sharing nor the loss of contacts', async () => {
    await openNetwork()
    expect(document.body).not.toHaveTextContent(/localização|não ficam salvos/)

    await userEvent.click(newContact())

    expect(document.body).not.toHaveTextContent(/localização|não ficam salvos/)
  })
})
