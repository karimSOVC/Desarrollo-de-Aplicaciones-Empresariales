import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/Button/Button.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useCart } from '../../hooks/useCart.js'
import { describeError } from '../../services/apiClient.js'
import { orderService } from '../../services/orderService.js'
import { formatPrice } from '../../utils/formatPrice.js'
import './CartPage.css'

// The cart screen reads the shared cart; it has no copy of its own.
function CartPage() {
  const { user } = useAuth()
  const { items, total, changeQuantity, removeItem, clearCart } = useCart()
  const navigate = useNavigate()
  const [errors, setErrors] = useState([])
  const [sending, setSending] = useState(false)

  async function handleConfirm() {
    if (!user) {
      navigate('/ingresar', { state: { from: '/carrito' } })
      return
    }
    setSending(true)
    setErrors([])
    try {
      const order = await orderService.create(items)
      clearCart()
      toast.success(`Pedido #${order.id} creado. Total confirmado: ${formatPrice(order.total)}`)
      navigate('/mis-pedidos')
    } catch (err) {
      if (err.response?.status === 400) {
        // The server said no (for example, there is no stock left).
        const data = err.response.data
        setErrors(data.items ?? Object.values(data).flat())
      } else {
        setErrors([describeError(err)])
      }
      setSending(false)
    }
  }

  if (items.length === 0) {
    return (
      <section className="page">
        <p className="eyebrow">Carrito</p>
        <h1 className="page-title">Tu carrito está vacío</h1>
        <p className="text-muted page-subtitle">Agrega canchita, bebidas o algún recuerdo desde la tienda.</p>
        <Link className="button button-primary cart-empty-link" to="/tienda">Ir a la tienda</Link>
      </section>
    )
  }

  return (
    <section className="page">
      <p className="eyebrow">Carrito</p>
      <h1 className="page-title">Tu carrito</h1>
      <p className="text-muted page-subtitle">El carrito se guarda en este navegador: sigue aquí aunque recargues la página.</p>

      <div className="cart-layout">
        <ul className="cart-lines">
          {items.map((item) => (
            <li key={item.id} className="cart-line">
              {item.image ? <img src={item.image} alt="" /> : <span className="cart-line-noimage" />}
              <div className="cart-line-info">
                <Link className="cart-line-name" to={`/tienda/${item.id}`}>{item.name}</Link>
                <span className="text-muted">{formatPrice(item.price)} c/u</span>
              </div>
              <div className="cart-line-quantity" aria-label={`Cantidad de ${item.name}`}>
                <button type="button" onClick={() => changeQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} aria-label="Quitar uno">−</button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => changeQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock} aria-label="Agregar uno">+</button>
              </div>
              <strong className="cart-line-subtotal">{formatPrice(Number(item.price) * item.quantity)}</strong>
              <button type="button" className="cart-line-remove" onClick={() => removeItem(item.id)} aria-label={`Quitar ${item.name}`}>
                ✕
              </button>
            </li>
          ))}
        </ul>

        <aside className="cart-summary">
          <h2 className="cart-summary-title">Resumen</h2>
          <div className="cart-summary-row">
            <span>Productos</span>
            <span>{items.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </div>
          <div className="cart-summary-row cart-summary-total">
            <span>Total provisional</span>
            <span>{formatPrice(total)}</span>
          </div>
          <p className="cart-summary-note">
            Este total es provisional: lo calcula tu navegador con los precios que viste. El total final lo calcula el servidor al
            confirmar el pedido, con el precio y el stock de ese momento.
          </p>

          {errors.length > 0 && (
            <ul className="cart-errors" role="alert">
              {errors.map((message) => (
                <li key={message}>⚠ {message}</li>
              ))}
            </ul>
          )}

          <Button onClick={handleConfirm} disabled={sending}>
            {sending ? 'Confirmando…' : user ? 'Confirmar pedido' : 'Ingresar para confirmar'}
          </Button>
        </aside>
      </div>
    </section>
  )
}

export default CartPage
