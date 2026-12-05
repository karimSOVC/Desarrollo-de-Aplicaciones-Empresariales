import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button/Button.jsx'
import Skeleton from '../../components/Skeleton/Skeleton.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { describeError } from '../../services/apiClient.js'
import { orderService } from '../../services/orderService.js'
import { formatPrice } from '../../utils/formatPrice.js'
import './OrdersPage.css'

// 2026-12-04T10:30:00 -> "4 dic. 2026, 10:30"
function formatDate(value) {
  return new Date(value).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' })
}

// "Mis pedidos": GET /api/orders/ with the token; the API returns only mine.
function OrdersPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  function fetchOrders() {
    orderService
      .list()
      .then((data) => {
        setOrders(data)
        setStatus('success')
      })
      .catch((err) => {
        setError(describeError(err))
        setStatus('error')
      })
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  function handleRetry() {
    setStatus('loading')
    fetchOrders()
  }

  return (
    <section className="page">
      <p className="eyebrow">GET /api/orders/</p>
      <h1 className="page-title">Mis pedidos</h1>
      <p className="text-muted page-subtitle">Pedidos de {user.first_name || user.username}, del más reciente al más antiguo.</p>

      {status === 'loading' && (
        <div className="orders" role="status">
          <p className="visually-hidden">Cargando pedidos…</p>
          <Skeleton height="120px" radius="8px" />
          <Skeleton height="120px" radius="8px" />
        </div>
      )}

      {status === 'error' && (
        <div className="page-error" role="alert">
          <h2 className="page-error-title">⚠ No se pudieron cargar tus pedidos</h2>
          <p className="text-muted">{error}</p>
          <Button onClick={handleRetry}>Reintentar</Button>
        </div>
      )}

      {status === 'success' && orders.length === 0 && (
        <p className="text-muted">
          Todavía no tienes pedidos. <Link to="/tienda">Ir a la tienda</Link>
        </p>
      )}

      {status === 'success' && orders.length > 0 && (
        <div className="orders">
          {orders.map((order) => (
            <article key={order.id} className="order">
              <header className="order-head">
                <div>
                  <h2 className="order-title">Pedido #{order.id}</h2>
                  <span className="text-muted">{formatDate(order.created_at)}</span>
                </div>
                <span className={`order-status order-status-${order.status}`}>{order.status_display}</span>
              </header>
              <table className="order-lines">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th>Precio</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.product_id}>
                      <td>{item.product_name}</td>
                      <td>{item.quantity}</td>
                      <td>{formatPrice(item.unit_price)}</td>
                      <td>{formatPrice(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="order-total">
                Total: <strong>{formatPrice(order.total)}</strong>
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default OrdersPage
