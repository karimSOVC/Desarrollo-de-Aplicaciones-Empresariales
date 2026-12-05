import apiClient from './apiClient.js'

// GET /orders/ — only the orders of the user who sends the token.
async function list() {
  const response = await apiClient.get('/orders/')
  return response.data
}

// GET /orders/{id}/
async function get(id) {
  const response = await apiClient.get(`/orders/${id}/`)
  return response.data
}

// POST /orders/ — only the lines travel; the server sets prices, total and status.
async function create(cartItems) {
  const items = cartItems.map((item) => ({ product_id: item.id, quantity: item.quantity }))
  const response = await apiClient.post('/orders/', { items })
  return response.data
}

export const orderService = { list, get, create }
