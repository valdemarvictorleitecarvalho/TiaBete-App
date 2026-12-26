import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LoginPage } from '@features/login/login-page'
import { OnBoardingLoginPage } from '@features/onboarding/login'
import { OnBoardingProfilePage } from '@features/onboarding/profile/onboarding-profile-page'
import { OnBoardingSensorPage } from '@features/onboarding/sensor/onboarding-sensor-page'
import { OnBoardingGlucosePage } from '@features/onboarding/glucose/onboarding-glucose-page'
import { OnBoardingGoalsPage } from '@features/onboarding/goals/onboarding-goals-page'
import { OnBoardingPantryPage } from '@features/onboarding/pantry/onboarding-pantry-page'
import { OnBoardingInsulinRatioPage } from '@features/onboarding/insulin-ratio/onboarding-insulin-ratio-page'
import { useFinishOnboarding } from '@features/onboarding/insulin-ratio/hooks/use-finish-onboarding'
import { argsOf, fakeUser, onTable, queriesFor, supabase } from '../support/fake-supabase'
import { renderApp, renderAppHook } from '../support/render'

const location = () => screen.getByTestId('location').textContent
const goesTo = (path: string) => waitFor(() => expect(location()).toBe(path))
const click = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))
const type = (placeholder: string, value: string) =>
  fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } })
const failing = { data: null, error: { message: 'x' } }

async function open(page: React.ReactNode, user = fakeUser({ onboarding_completed: false }) as ReturnType<typeof fakeUser> | null) {
  renderApp(page, { user })
  await screen.findAllByRole('button')
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('login page', () => {
  it('signs in with Google or goes to the e-mail login', async () => {
    await open(<LoginPage />, null)

    await click(/Entre com Google/)
    expect(supabase.auth.signInWithOAuth).toHaveBeenCalledWith({ provider: 'google' })

    await click(/Entre com E-mail/)
    expect(location()).toBe('/onboarding/login')
  })
})

describe('e-mail login', () => {
  const fill = () => {
    type('E-mail', 'a@b.c')
    type('Senha', 'pw')
  }

  it('signs in and goes home', async () => {
    await open(<OnBoardingLoginPage />, null)

    fill()
    await click('Entrar')

    await goesTo('/home')
    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({ email: 'a@b.c', password: 'pw' })
  })

  it('requires e-mail and password', async () => {
    await open(<OnBoardingLoginPage />, null)

    await click('Entrar')

    expect(screen.getByText('Credenciais Incorretas')).toBeInTheDocument()
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
  })

  it('stays on wrong credentials', async () => {
    supabase.auth.signInWithPassword.mockResolvedValue(failing)
    await open(<OnBoardingLoginPage />, null)

    fill()
    await click('Entrar')

    expect(await screen.findByText('Credenciais Incorretas')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })

  it('offers to create an account', async () => {
    await open(<OnBoardingLoginPage />, null)

    await click(/Cadastre-se manualmente/)

    expect(location()).toBe('/onboarding/profile')
  })
})

describe('account creation', () => {
  const fill = () => {
    type('Nome Completo', 'Ana')
    type('Email', 'a@b.c')
    type('Senha', 'pw')
  }
  const fillBirthDate = () => userEvent.type(screen.getByPlaceholderText('Data de Nascimento'), '01012000')

  it('creates the account and continues to the sensor step', async () => {
    await open(<OnBoardingProfilePage />, null)

    fill()
    await fillBirthDate()
    await click('Continuar')

    await goesTo('/onboarding/sensor')
    expect(supabase.auth.signUp.mock.calls[0][0].options.data).toMatchObject({ name: 'Ana', birthDate: '01/01/2000' })
  })

  it('requires every field', async () => {
    await open(<OnBoardingProfilePage />, null)

    fill()
    await click('Continuar')

    expect(screen.getByText('Preencha todos os campos')).toBeInTheDocument()
    expect(supabase.auth.signUp).not.toHaveBeenCalled()
  })

  it('reports a refused account', async () => {
    supabase.auth.signUp.mockResolvedValue({ data: { user: null }, error: { message: 'x' } })
    await open(<OnBoardingProfilePage />, null)

    fill()
    await fillBirthDate()
    await click('Continuar')

    expect(await screen.findByText('Erro ao criar conta')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })
})

describe('sensor step', () => {
  const fill = () => {
    type('E-mail do LibreLinkUp', 'a@b.c')
    type('Senha', 'pw')
  }

  it('saves the account and continues to the goals', async () => {
    await open(<OnBoardingSensorPage />)

    fill()
    await click('Conectar')

    await goesTo('/onboarding/goals')
    expect(supabase.functions.invoke).toHaveBeenCalledWith('libre-reader', { body: expect.objectContaining({ action: 'save' }) })
  })

  it('requires both credentials', async () => {
    await open(<OnBoardingSensorPage />)

    await click('Conectar')

    expect(screen.getByText('Credenciais Incorretas')).toBeInTheDocument()
  })

  it('stays when saving fails', async () => {
    supabase.functions.invoke.mockResolvedValue({ data: null, error: new Error('x') })
    await open(<OnBoardingSensorPage />)

    fill()
    await click('Conectar')

    expect(await screen.findByText('Credenciais Incorretas')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })

  it('offers manual entry', async () => {
    await open(<OnBoardingSensorPage />)

    await click(/Adicione sua glicemia manualmente/)

    expect(location()).toBe('/onboarding/glucose')
  })
})

describe('glucose step', () => {
  it('saves the reading and continues', async () => {
    await open(<OnBoardingGlucosePage />)

    type('Glicemia atual em mg/dL', '100')
    await click('Continuar')

    await goesTo('/onboarding/goals')
    expect(argsOf(queriesFor('user_glucose')[0], 'insert')?.[0]).toMatchObject({ value: 100 })
  })

  it('stays when saving fails', async () => {
    onTable('user_glucose', failing)
    await open(<OnBoardingGlucosePage />)

    type('Glicemia atual em mg/dL', '110')
    await click('Continuar')

    expect(await screen.findByText('Não foi possível salvar a glicemia')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })

  it('does not store a reading of zero', async () => {
    await open(<OnBoardingGlucosePage />)

    await click('Continuar')

    expect(queriesFor('user_glucose', 'insert')).toHaveLength(0)
  })
})

describe('goals step', () => {
  const fill = (min: string, max: string) => {
    type('Meta mínima em mg/dL', min)
    type('Meta máxima em mg/dL', max)
  }

  it('saves a valid interval and continues', async () => {
    await open(<OnBoardingGoalsPage />)

    fill('70', '180')
    await click('Continuar')

    await goesTo('/onboarding/pantry')
    expect(argsOf(queriesFor('user_goals')[0], 'upsert')?.[0]).toMatchObject({ min_glucose: 70, max_glucose: 180 })
  })

  it.each([['0', '180'], ['70', '0'], ['180', '70'], ['100', '100']])('rejects the interval %s to %s', async (min, max) => {
    await open(<OnBoardingGoalsPage />)

    fill(min, max)
    await click('Continuar')

    expect(screen.getByText('Intervalo de glicemia inválido')).toBeInTheDocument()
    expect(queriesFor('user_goals')).toHaveLength(0)
  })

  it('stays when saving fails', async () => {
    onTable('user_goals', failing)
    await open(<OnBoardingGoalsPage />)

    fill('70', '180')
    await click('Continuar')

    expect(await screen.findByText('Não foi possível salvar as metas')).toBeInTheDocument()
  })
})

describe('pantry step', () => {
  it('saves the selected items and continues', async () => {
    await open(<OnBoardingPantryPage />)

    await click(/Arroz/)
    await click(/Ovos/)
    await click(/Arroz/)
    await click('Continuar')

    await goesTo('/onboarding/insulin-ratio')
    expect(supabase.rpc).toHaveBeenCalledExactlyOnceWith('save_pantry', { items: ['ovos'] })
  })

  it('stays when saving fails', async () => {
    supabase.rpc.mockResolvedValue(failing)
    await open(<OnBoardingPantryPage />)

    await click('Continuar')

    expect(await screen.findByText('Não foi possível salvar sua despensa')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })
})

describe('insulin ratio step', () => {
  const saved = () => argsOf(queriesFor('user_insulin_ratio')[0], 'upsert')?.[0]
  const completion = { data: { onboarding_completed: true } }

  it('saves ratios per meal, completes the onboarding and goes home', async () => {
    await open(<OnBoardingInsulinRatioPage />)
    expect(screen.getByRole('checkbox')).toBeChecked()

    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: '10' } })
    await click('Finalizar')

    await goesTo('/home')
    expect(saved()).toMatchObject({ custom_by_time: true, breakfast_ratio: 10, lunch_ratio: null })
    expect(supabase.auth.updateUser).toHaveBeenCalledWith(completion)
  })

  it('saves a single ratio when not customised', async () => {
    await open(<OnBoardingInsulinRatioPage />)

    await userEvent.click(screen.getByRole('checkbox'))
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '15' } })
    await click('Finalizar')

    await goesTo('/home')
    expect(saved()).toMatchObject({ custom_by_time: false, single_ratio: 15 })
  })

  it('does not finish the onboarding when saving fails', async () => {
    onTable('user_insulin_ratio', failing)
    await open(<OnBoardingInsulinRatioPage />)

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Finalizar' })))

    expect(supabase.auth.updateUser).not.toHaveBeenCalled()
  })

  it.each([
    ['is refused', () => supabase.auth.updateUser.mockResolvedValue({ data: { user: null }, error: { message: 'x' } })],
    ['cannot be sent', () => supabase.auth.updateUser.mockRejectedValue(new Error('offline'))],
  ])('stays on the step and says so when the completion %s', async (_case, arrange) => {
    arrange()
    await open(<OnBoardingInsulinRatioPage />)

    await click('Finalizar')

    expect(await screen.findByText('Não foi possível concluir o cadastro. Tente novamente.')).toBeInTheDocument()
    expect(location()).toBe('/test')
  })

  it('cannot finish without a user', async () => {
    const { result } = renderAppHook(useFinishOnboarding)

    await act(() => result.current.finishOnboarding())

    expect(supabase.auth.updateUser).not.toHaveBeenCalled()
  })
})
