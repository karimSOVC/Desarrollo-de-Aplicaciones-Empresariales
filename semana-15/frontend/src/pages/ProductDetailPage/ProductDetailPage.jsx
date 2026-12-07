import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/Button/Button.jsx'
import Skeleton from '../../components/Skeleton/Skeleton.jsx'
import { useCart } from '../../hooks/useCart.js'
import { describeError } from '../../services/apiClient.js'
import { productService } from '../../services/productService.js'
import { formatPrice } from '../../utils/formatPrice.js'
import './ProductDetailPage.css'

// Detail of one product: GET /api/products/{id}/ with the category nested.
function ProductDetailPage() {
  const { id } = useParams()
  const { items, addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    productService
      .get(id)
      .then(setProduct)
      .catch((err) => setError(describeError(err)))
  }, [id])

  if (error) {
    return (
      <section className="page">
        <div className="page-error" role="alert">
          <h2 className="page-error-title">⚠ No se pudo cargar el producto</h2>
          <p className="text-muted">{error}</p>
          <Link className="button button-soft" to="/tienda">Volver a la tienda</Link>
        </div>
      </section>
    )
  }

  if (!product) {
    return (
      <section className="page detail" role="status">
        <p className="visually-hidden">Cargando producto…</p>
        <div className="detail-image"><Skeleton height="100%" /></div>
        <div className="detail-info">
          <Skeleton width="40%" height="16px" />
          <Skeleton width="80%" height="40px" />
          <Skeleton width="100%" height="60px" />
        </div>
      </section>
    )
  }

  const inCart = items.find((item) => item.id === product.id)?.quantity ?? 0
  const available = product.stock - inCart
  const soldOut = product.stock === 0

  function handleAdd() {
    addItem(product, quantity)
    toast.success(`${quantity} × «${product.name}» al carrito`)
    setQuantity(1)
  }

  return (
    <section className="page detail">
      <div className="detail-image">
        {product.image ? <img src={product.image} alt={product.name} /> : <span>Sin imagen</span>}
      </div>
      <div className="detail-info">
        <Link className="detail-back" to="/tienda">← Volver a la tienda</Link>
        <p className="eyebrow">{product.category.name}</p>
        <h1 className="page-title">{product.name}</h1>
        <p className="detail-description">{product.description}</p>
        <p className="detail-price">{formatPrice(product.price)}</p>
        <p className="text-muted">
          {soldOut ? 'Agotado' : `${product.stock} en stock`}
          {inCart > 0 && ` · ya tienes ${inCart} en el carrito`}
        </p>

        {!soldOut && (
          <div className="detail-buy">
            <label className="field-label" htmlFor="quantity">Cantidad</label>
            <input
              id="quantity"
              type="number"
              min="1"
              max={Math.max(available, 1)}
              className="field-input detail-quantity"
              value={quantity}
              onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))}
            />
            <Button onClick={handleAdd} disabled={available < 1}>
              {available < 1 ? 'Ya tienes todo el stock' : '+ Agregar al carrito'}
            </Button>
          </div>
        )}
        <Link className="detail-cart-link" to="/carrito">Ver el carrito →</Link>
      </div>
    </section>
  )
}

export default ProductDetailPage
