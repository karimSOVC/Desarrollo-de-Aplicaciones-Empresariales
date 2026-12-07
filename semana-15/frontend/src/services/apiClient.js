import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL
const REFRESH_KEY = 'cinelab-refresh'

// The only Axios instance of the app: the base address lives here.
// Components never import axios; they use the services of this folder.
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 8000,
})

// Week 15: the tokens live only in this module.
// - access: in memory (a variable). It is lost when the page reloads and it
//   lasts 5 minutes, so it is never written to localStorage.
// - refresh: in localStorage, so the session survives a reload.
let accessToken = null
let onSessionEnd = () => {}

export function saveTokens({ access, refresh }) {
  accessToken = access
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
}

export function clearTokens() {
  accessToken = null
  localStorage.removeItem(REFRESH_KEY)
}

export function hasSession() {
  return Boolean(localStorage.getItem(REFRESH_KEY))
}

// AuthProvider says what to do when the session can no longer be renewed.
export function setSessionEndHandler(handler) {
  onSessionEnd = handler
}

// Request interceptor: every request gets the token here, not in each component.
apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// Asks for a new access token. It uses plain axios, not apiClient, so that a
// 401 here does not enter the interceptor again.
async function refreshAccess() {
  const refresh = localStorage.getItem(REFRESH_KEY)
  const response = await axios.post(`${API_URL}/token/refresh/`, { refresh })
  accessToken = response.data.access
}

let refreshing = null

// Response interceptor: a 401 means the access token is missing or expired.
// Try the refresh once and repeat the request; if the refresh also fails,
// close the session.
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config
    const isTokenUrl = request?.url?.startsWith('/token/')
    if (error.response?.status !== 401 || !request || request.retried || isTokenUrl || !hasSession()) {
      return Promise.reject(error)
    }
    request.retried = true
    try {
      // If several requests fail at once, they all wait for the same refresh.
      refreshing = refreshing ?? refreshAccess().finally(() => { refreshing = null })
      await refreshing
    } catch {
      clearTokens()
      onSessionEnd()
      return Promise.reject(error)
    }
    return apiClient(request)
  },
)

// Turns an Axios error into a message for the screen.
export function describeError(error) {
  if (error.response) {
    const detail = error.response.data?.detail ?? 'revisa los datos enviados'
    return `La API respondió con el código ${error.response.status}: ${detail}`
  }
  // No response: the server is off, or the browser blocked the answer (CORS).
  return 'No se pudo conectar con la API. Revisa que Django esté encendido en 127.0.0.1:8000.'
}

export default apiClient
