import { render, screen, waitFor } from '@testing-library/react'
import { act } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PrivateRoute } from '@routes/components/private-route'
import { RootLayout } from '@routes/components/route-layout'
import { routes } from '@routes/config/routes-config'
import { AuthProvider } from '@shared/providers/auth-provider/auth-provider'
import { fakeUser, keepAuthLoading, setSession } from '../support/fake-supabase'

function Where() {
  return <p data-testid="location">{useLocation().pathname}</p>
}

function renderAt(url: string) {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route element={<RootLayout />}>
            <Route path="/" element={<p>login</p>} />
            <Route path="/records" element={<PrivateRoute><p>secret</p></PrivateRoute>} />
            <Route path="*" element={<p>page</p>} />
          </Route>
        </Routes>
        <Where />
      </MemoryRouter>
    </AuthProvider>,
  )
}

const expectLocation = (path: string) =>
  waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(new RegExp(`^${path}$`)))

describe('access control', () => {
  it('renders nothing private while the session is loading', () => {
    keepAuthLoading()
    renderAt('/records')

    expect(screen.queryByText('secret')).not.toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/records')
  })

  it('sends anonymous visitors to the login page', async () => {
    setSession(null)
    renderAt('/records')

    await expectLocation('/')
  })

  it.each([
    [true, '/records', '/records'],
    [true, '/onboarding/goals', '/home'],
    [false, '/records', '/onboarding/sensor'],
    [false, '/onboarding/goals', '/onboarding/goals'],
  ])('with onboarding completed=%s, %s ends at %s', async (completed, from, to) => {
    setSession(fakeUser({ onboarding_completed: completed }))
    renderAt(from)

    await expectLocation(to)
  })
})

describe('route table', () => {
  it('only the login and the account creation are public', () => {
    expect(routes.filter((r) => !r.protected).map((r) => r.path)).toEqual(['/', '/onboarding/login', '/onboarding/profile'])
  })

  it('keeps every URL', () => {
    expect(routes.map((r) => r.path).sort()).toEqual([
      '/', '/chat', '/community', '/community/support-location',
      '/config/glucose', '/config/goals', '/config/insulin-ratio', '/config/pantry', '/config/profile', '/config/sensor', '/config/support-network',
      '/home', '/onboarding/glucose', '/onboarding/goals', '/onboarding/insulin-ratio', '/onboarding/login', '/onboarding/pantry',
      '/onboarding/profile', '/onboarding/sensor', '/profile', '/profile/achievements', '/recipe/:id', '/records',
      '/register-insulin', '/register-meal',
    ])
  })
})

describe('application entry point', () => {
  beforeEach(() => vi.resetModules())

  it('mounts the app and shows the login page to anonymous visitors', async () => {
    setSession(null)
    window.history.pushState({}, '', '/home')
    document.body.innerHTML = '<div id="root"></div>'

    await act(() => import('../../src/main'))

    expect(await screen.findByRole('button', { name: /Entre com E-mail/ })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/')
    document.body.innerHTML = ''
  })
})
