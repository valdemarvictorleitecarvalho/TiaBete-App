import { render, renderHook } from '@testing-library/react'
import { useState, type ReactNode } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from '@shared/providers/auth-provider/auth-provider'
import { useAuth } from '@shared/hooks/use-auth'
import { setSession, type FakeUser } from './fake-supabase'

type Options = {
  user?: FakeUser | null
  /** Route pattern of the element under test. */
  path?: string
  /** Current URL. A previous entry is always in the history so `navigate(-1)` is observable. */
  url?: string
}

function CurrentLocation() {
  return <div data-testid="location">{useLocation().pathname}</div>
}

/** Mirrors PrivateRoute: the element only mounts once the session has been restored. */
function AfterAuth({ children }: { children: ReactNode }) {
  const { loading } = useAuth()
  const [ready, setReady] = useState(false)
  if (!loading && !ready) setReady(true)
  return ready ? children : null
}

function wrapperFor({ user = null, path = '/test', url = path }: Options, waitForAuth: boolean) {
  setSession(user)
  return function Wrapper({ children }: { children: ReactNode }) {
    const element = waitForAuth ? <AfterAuth>{children}</AfterAuth> : children
    return (
      <AuthProvider>
        <MemoryRouter initialEntries={['/previous', url]} initialIndex={1}>
          <Routes>
            <Route path={path} element={element} />
            <Route path="*" element={null} />
          </Routes>
          <CurrentLocation />
        </MemoryRouter>
      </AuthProvider>
    )
  }
}

export function renderApp(ui: ReactNode, options: Options = {}) {
  return render(ui, { wrapper: wrapperFor(options, true) })
}

export function renderAppHook<T>(hook: () => T, options: Options = {}) {
  return renderHook(hook, { wrapper: wrapperFor({ ...options, path: '*', url: options.url ?? '/test' }, false) })
}
