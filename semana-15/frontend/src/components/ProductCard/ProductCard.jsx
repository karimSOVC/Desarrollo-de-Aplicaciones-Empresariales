import { Link } from 'react-router-dom'
import Button from '../Button/Button.jsx'
import { formatPrice } from '../../utils/formatPrice.js'
import './ProductCard.css'

// One product of the store: image, category, name, price and stock.
// It does not change the cart by itself: it tells the page through onAdd.
// Edit and delete are only drawn for staff (canEdit).
function ProductCard({ product, onAdd, canEdit, onDelete }) {
  const soldOut = product.stock === 0

  return (
    <article className="product-card">
      <Link className="product-card-image" to={`/tienda/${product.id}`}>
        {product.image ? (
          <img src={product.image} alt={product.name} />
        ) : (
          <span className="product-card-noimage">Sin imagen</span>
        )}
        <span className="product-card-category">{product.category.name}</span>
      </Link>
      <div className="product-card-body">
        <h3 className="product-card-name">
          <Link to={`/tienda/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="product-card-description">{product.description}</p>
        <div className="product-card-footer">
          <span className="product-card-price">{formatPrice(product.price)}</span>
          <span className={soldOut ? 'product-card-stock product-card-soldout' : 'product-card-stock'}>
            {soldOut ? 'Agotado' : `${product.stock} en stock`}
          </span>
        </div>
        <Button onClick={() => onAdd(product)} disabled={soldOut}>
          {soldOut ? 'Agotado' : '+ Agregar al carrito'}
        </Button>
        {canEdit && (
          <div className="product-card-actions">
            <Link className="button button-soft" to={`/tienda/${product.id}/editar`}>
              Editar
            </Link>
            <Button variant="danger" onClick={() => onDelete(product)}>
              Eliminar
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}

export default ProductCard
