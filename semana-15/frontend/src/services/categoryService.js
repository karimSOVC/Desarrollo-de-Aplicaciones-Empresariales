import apiClient from './apiClient.js'

// GET /categories/ — each category with its product_count.
async function list() {
  const response = await apiClient.get('/categories/')
  return response.data
}

// GET /categories/{id}/
async function get(id) {
  const response = await apiClient.get(`/categories/${id}/`)
  return response.data
}

// POST /categories/ with { name, description }
async function create(category) {
  const response = await apiClient.post('/categories/', category)
  return response.data
}

// PATCH /categories/{id}/
async function update(id, category) {
  const response = await apiClient.patch(`/categories/${id}/`, category)
  return response.data
}

// DELETE /categories/{id}/
async function remove(id) {
  await apiClient.delete(`/categories/${id}/`)
}

export const categoryService = { list, get, create, update, remove }
