import apiClient from './apiClient.js'

// POST /auth/login/ — answers { token, user } or 401 with the reason.
async function login(username, password) {
  const response = await apiClient.post('/auth/login/', { username, password })
  return response.data
}

export const authService = { login }
