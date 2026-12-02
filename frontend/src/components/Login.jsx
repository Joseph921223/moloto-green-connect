
import { useState } from 'react'
import './Login.css'
import API_BASE_URL from '../api'

function Login({ onBack, onLoginSuccess }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            identifier: identifier.trim(),
            password: password,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || data.error || 'Login failed. Check your details.'
        )
      }

sessionStorage.setItem('mgc_access_token', data.access_token)

onLoginSuccess(data.user)

    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Check that Flask is running.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-heading">
          <span>WELCOME BACK</span>
          <h1>Log In</h1>
          <p>Access your Moloto Green Connect account.</p>
        </div>
<button
  type="button"
  className="back-home-button"
  onClick={onBack}
>
  ← Back to Home
</button>
        {message && (
          <div className="login-success">{message}</div>
        )}

        {error && (
          <div className="login-error">{error}</div>
        )}

        <form onSubmit={handleSubmit}>

          <label htmlFor="identifier">
            Email address or phone number
          </label>

          <input
            id="identifier"
            type="text"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            placeholder="Enter email or phone number"
            required
          />

          <label htmlFor="login-password">
            Password
          </label>

          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log In'}
          </button>

        </form>

      </div>
    </div>
  )
}

export default Login
