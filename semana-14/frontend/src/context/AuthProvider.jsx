import { useState } from 'react'
import { setAuthToken } from '../services/apiClient.js'
import { authService } from '../services/authService.js'
import { AuthContext } from './authContext.js'

const AUTH_KEY = 'cinelab-auth'

// Reads the saved session. The token goes to Axios before the first request.
function loadSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUTH_KEY))
    if (saved?.token && saved?.user) {
      setAuthToken(saved.token)
      return saved
    }
  } catch {
    // a broken value is ignored: the user logs in again
  }
  return { user: null, token: null }
}

// Keeps the identity in one place for the whole app. The user is asked to the
// API only once, at login; after that every screen reads it from here.
function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)

  async function login(username, password) {
    const data = await authService.login(username, password)
    const next = { user: data.user, token: data.token }
    setAuthToken(next.token)
    localStorage.setItem(AUTH_KEY, JSON.stringify(next))
    setSession(next)
    return data.user
  }

  function logout() {
    setAuthToken(null)
    localStorage.removeItem(AUTH_KEY)
    setSession({ user: null, token: null })
  }

  const value = { user: session.user, token: session.token, login, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
