import { Routes } from '@routes/index'
import { AuthProvider } from '@shared/providers/auth-provider/auth-provider'

function App() {
  return (
    <AuthProvider>
      <Routes />
    </AuthProvider>
  )
}

export default App
