import { useState } from 'react'
import { apiRequest } from '../../services/api'

export default function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = async () => {
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })

      localStorage.setItem('token', data.token)
      onLogin()
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ padding: 40 }}>
      <h2>Login POS</h2>

      <input
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
      />

      <br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />

      <br />

      <button onClick={handleLogin}>Ingresar</button>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  )
}
