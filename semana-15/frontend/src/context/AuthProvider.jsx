import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { clearTokens, hasSession, saveTokens, setSessionEndHandler } from '../services/apiClient.js'
import { authService } from '../services/authService.js'
import { AuthContext } from './authContext.js'

const USER_KEY = 'cinelab-user'

// Reads who was logged in. Only the identity is kept here; the tokens are
// kept by apiClient. Without a refresh token the saved user is not valid.
function loadUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(USER_KEY))
    if (saved && hasSession()) return saved
  } catch {
    // a broken value is ignored: the user logs in again
  }
  localStorage.removeItem(USER_KEY)
  return null
}

// Keeps the identity in one place for the whole app. The user comes with the
// tokens at login; after that every screen reads it from here.
function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser)
  const navigate = useNavigate()

  // When the refresh token is no longer valid: close the session and go to login.
  useEffect(() => {
    setSessionEndHandler(() => {
      localStorage.removeItem(USER_KEY)
      setUser(null)
      toast.error('Tu sesión venció. Vuelve a ingresar.')
      navigate('/ingresar', { replace: true })
    })
  }, [navigate])

  async function login(username, password) {
    const data = await authService.login(username, password)
    saveTokens({ access: data.access, refresh: data.refresh })
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  function logout() {
    clearTokens()
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }

  const value = { user, login, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
