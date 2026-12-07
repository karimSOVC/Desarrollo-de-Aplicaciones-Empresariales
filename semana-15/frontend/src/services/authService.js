import apiClient from './apiClient.js'

// POST /token/ — answers { access, refresh, user } or 401 with the reason.
async function login(username, password) {
  const response = await apiClient.post('/token/', { username, password })
  return response.data
}

export const authService = { login }
