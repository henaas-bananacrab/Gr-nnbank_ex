import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { userApi } from '../service/api.js'

const ROLE_OPTIONS = [
  { value: 1, label: 'Admin' },
  { value: 2, label: 'Support' },
  { value: 3, label: 'Drift' },
  { value: 4, label: 'HR' },
  { value: 5, label: 'User' },
]

function AuthPage({ mode = 'login' }) {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [isRegisterMode, setIsRegisterMode] = useState(mode === 'register')
  const [form, setForm] = useState({ username: '', password: '', role: '5' })
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError(null)
    setMessage(null)
    setIsSubmitting(true)

    try {
      if (isRegisterMode) {
        await userApi.register(form.username.trim(), form.password, Number(form.role))
        const loginResult = await login(form.username.trim(), form.password)

        if (!loginResult.success) {
          setError(loginResult.error || 'Account created, but automatic sign-in failed.')
          return
        }

        setMessage('Account created and signed in successfully.')
        navigate('/', { replace: true })
        return
      }

      const loginResult = await login(form.username.trim(), form.password)

      if (!loginResult.success) {
        setError(loginResult.error || 'Login failed')
        return
      }

      navigate('/', { replace: true })
    } catch (submitError) {
      setError(submitError.response?.data?.message || 'Authentication failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  const switchMode = () => {
    setIsRegisterMode((current) => !current)
    setError(null)
    setMessage(null)
  }

  return (
    <main className="auth-screen">
      <section className="auth-panel">
        <div className="auth-panel__intro">
          <p className="eyebrow">GreenBank case portal</p>
          <h1>{isRegisterMode ? 'Create an account' : 'Sign in to manage cases'}</h1>
          <p>
            Use the existing API-backed authentication flow to access case lists, department views,
            and role-restricted actions.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Username
            <input
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              autoComplete="username"
              required
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
              required
            />
          </label>

          {isRegisterMode ? (
            <label>
              Role
              <select name="role" value={form.role} onChange={handleChange}>
                {ROLE_OPTIONS.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          {error ? <p className="feedback feedback--error">{error}</p> : null}
          {message ? <p className="feedback feedback--success">{message}</p> : null}

          <button type="submit" className="button button--primary button--full" disabled={isSubmitting}>
            {isSubmitting ? 'Working...' : isRegisterMode ? 'Create account' : 'Sign in'}
          </button>

          <button type="button" className="button button--ghost button--full" onClick={switchMode}>
            {isRegisterMode ? 'Already have an account? Sign in' : 'Need an account? Register'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default AuthPage