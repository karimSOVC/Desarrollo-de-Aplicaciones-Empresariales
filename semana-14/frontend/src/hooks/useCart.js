import { useContext } from 'react'
import { CartContext } from '../context/cartContext.js'

// Any component reads or changes the cart with useCart().
export function useCart() {
  return useContext(CartContext)
}
