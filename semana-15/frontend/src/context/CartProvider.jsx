import { useEffect, useState } from 'react'
import { CartContext } from './cartContext.js'

const CART_KEY = 'cinelab-cart'

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

// The cart lives in the client: one shared state above all the screens,
// copied to localStorage so that it survives a page reload.
// The server only learns about it when the order is confirmed.
function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)

  // Save the cart every time it changes.
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items))
  }, [items])

  // Adds a product; if it is already there, adds to its quantity (up to the stock).
  function addItem(product, quantity = 1) {
    const found = items.find((item) => item.id === product.id)
    if (found) {
      const newQuantity = Math.min(found.quantity + quantity, product.stock)
      setItems(items.map((item) => (item.id === product.id ? { ...item, quantity: newQuantity, stock: product.stock } : item)))
    } else {
      const line = {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
        quantity: Math.min(quantity, product.stock),
      }
      setItems([...items, line])
    }
  }

  function changeQuantity(productId, quantity) {
    setItems(
      items.map((item) => {
        if (item.id !== productId) {
          return item
        }
        const limited = Math.max(1, Math.min(quantity, item.stock))
        return { ...item, quantity: limited }
      }),
    )
  }

  function removeItem(productId) {
    setItems(items.filter((item) => item.id !== productId))
  }

  function clearCart() {
    setItems([])
  }

  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0)

  const value = { items, count, total, addItem, changeQuantity, removeItem, clearCart }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
