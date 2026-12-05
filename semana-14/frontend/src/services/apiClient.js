import axios from 'axios'

// The only Axios instance of the app: the base address lives here.
// Components never import axios; they use the services of this folder.
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 8000,
})

// The token is no longer fixed in .env.local: it comes from the login.
// AuthProvider calls this function when the user logs in or out.
export function setAuthToken(token) {
  if (token) {
    apiClient.defaults.headers.common.Authorization = `Token ${token}`
  } else {
    delete apiClient.defaults.headers.common.Authorization
  }
}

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
