import apiClient from './apiClient.js'

// The body travels as FormData because a product can carry an image file.
// The image is only sent when the user chose a new one.
function toFormData(product) {
  const data = new FormData()
  data.append('name', product.name)
  data.append('description', product.description)
  data.append('price', product.price)
  data.append('stock', product.stock)
  data.append('category_id', product.categoryId)
  if (product.image) {
    data.append('image', product.image)
  }
  return data
}

// GET /products/ — with categoryId, only the products of that category.
async function list(categoryId) {
  const params = categoryId ? { category: categoryId } : {}
  const response = await apiClient.get('/products/', { params })
  return response.data
}

// GET /products/{id}/
async function get(id) {
  const response = await apiClient.get(`/products/${id}/`)
  return response.data
}

// POST /products/
async function create(product) {
  const response = await apiClient.post('/products/', toFormData(product))
  return response.data
}

// PATCH /products/{id}/ — only the fields sent change; without image, it is kept.
async function update(id, product) {
  const response = await apiClient.patch(`/products/${id}/`, toFormData(product))
  return response.data
}

// DELETE /products/{id}/
async function remove(id) {
  await apiClient.delete(`/products/${id}/`)
}

export const productService = { list, get, create, update, remove }
