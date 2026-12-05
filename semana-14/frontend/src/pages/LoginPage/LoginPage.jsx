import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/Button/Button.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { describeError } from '../../services/apiClient.js'
import './LoginPage.css'

// Login form. The check is done by Django; this page only sends the data
// and shows the answer.
function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const goTo = location.state?.from ?? '/tienda'
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSending(true)
    setError('')
    try {
      const loggedUser = await login(form.username, form.password)
      toast.success(`Bienvenido, ${loggedUser.first_name || loggedUser.username}`)
      navigate(goTo, { replace: true })
    } catch (err) {
      if (err.response?.status === 401) {
        setError(err.response.data.detail)
      } else if (err.response?.status === 400) {
        setError('Escribe tu usuario y tu contraseña.')
      } else {
        setError(describeError(err))
      }
      setSending(false)
    }
  }

  if (user) {
    return (
      <section className="page login-page">
        <h1 className="page-title">Ya ingresaste</h1>
        <p className="text-muted">
          Estás dentro como <strong>{user.username}</strong>. <Link to="/tienda">Ir a la tienda</Link>
        </p>
      </section>
    )
  }

  return (
    <section className="page login-page">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <p className="eyebrow">POST /api/auth/login/</p>
        <h1 className="page-title">Ingresar</h1>
        <p className="text-muted page-subtitle">
          {location.state?.from ? 'Para continuar necesitas ingresar.' : 'Usa la cuenta que te dio la tienda.'}
        </p>

        <label className="field-label" htmlFor="username">Usuario</label>
        <input id="username" name="username" className="field-input" autoComplete="username" value={form.username} onChange={handleChange} />

        <label className="field-label" htmlFor="password">Contraseña</label>
        <input id="password" name="password" type="password" className="field-input" autoComplete="current-password" value={form.password} onChange={handleChange} />

        {error && (
          <p className="login-error" role="alert">
            ⚠ {error}
          </p>
        )}

        <Button type="submit" disabled={sending}>{sending ? 'Ingresando…' : 'Ingresar'}</Button>
      </form>
    </section>
  )
}

export default LoginPage
