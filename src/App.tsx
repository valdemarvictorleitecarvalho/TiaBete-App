import { Routes } from '@routes/index'
import { AuthProvider } from '@shared/providers/auth-provider/auth-provider'

/** `AuthProvider` wraps the router because guards and pages read the session. */
function App() {
  return (
    <AuthProvider>
      <Routes />
    </AuthProvider>
  )
}

export default App
