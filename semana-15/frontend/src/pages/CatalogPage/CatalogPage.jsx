import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/Button/Button.jsx'
import CategoryFilter from '../../components/CategoryFilter/CategoryFilter.jsx'
import ProductCard from '../../components/ProductCard/ProductCard.jsx'
import Skeleton from '../../components/Skeleton/Skeleton.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useCart } from '../../hooks/useCart.js'
import { describeError } from '../../services/apiClient.js'
import { categoryService } from '../../services/categoryService.js'
import { productService } from '../../services/productService.js'
import './CatalogPage.css'

// Store catalog: products and categories come from the API through the services.
function CatalogPage() {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [categories, setCategories] = useState([])
  const [categoryId, setCategoryId] = useState(null)
  const { user } = useAuth()
  const { addItem } = useCart()
  const isStaff = Boolean(user?.is_staff)

  // Asks the service for the products of the chosen category (or all).
  function fetchProducts(selectedId) {
    productService
      .list(selectedId)
      .then((data) => {
        setProducts(data)
        setStatus('success')
      })
      .catch((err) => {
        setError(describeError(err))
        setStatus('error')
      })
  }

  function fetchCategories() {
    categoryService
      .list()
      .then(setCategories)
      .catch(() => setCategories([]))
  }

  // When the page is mounted: products and categories.
  useEffect(() => {
    fetchProducts(null)
    fetchCategories()
  }, [])

  function handleCategoryChange(selectedId) {
    setCategoryId(selectedId)
    setStatus('loading')
    fetchProducts(selectedId)
  }

  function handleRetry() {
    setStatus('loading')
    fetchProducts(categoryId)
    fetchCategories()
  }

  // Deletes with the service and refreshes the list without reloading the page.
  async function handleDelete(product) {
    if (!window.confirm(`¿Eliminar «${product.name}» del catálogo?`)) {
      return
    }
    try {
      await productService.remove(product.id)
      toast.success(`Se eliminó «${product.name}»`)
      fetchProducts(categoryId)
      fetchCategories()
    } catch (err) {
      toast.error(describeError(err))
    }
  }

  // The card only asks; the shared cart (CartProvider) keeps the product.
  function handleAdd(product) {
    addItem(product)
    toast.success(`«${product.name}» se agregó al carrito`)
  }

  const selected = categories.find((category) => category.id === categoryId)

  return (
    <section className="page page-wide">
      <div className="page-head">
        <div>
          <p className="eyebrow">Dulcería y tienda</p>
          <h1 className="page-title">Tienda CineLab</h1>
          <p className="text-muted page-subtitle">
            {selected ? selected.description : 'Todo lo que puedes llevar a tu función.'}
          </p>
        </div>
        {isStaff && (
          <Link className="button button-primary" to="/tienda/nuevo">
            + Nuevo producto
          </Link>
        )}
      </div>

      <CategoryFilter categories={categories} selectedId={categoryId} onChange={handleCategoryChange} />

      {status === 'loading' && (
        <div className="catalog-grid" role="status">
          <p className="visually-hidden">Cargando productos…</p>
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="catalog-skeleton">
              <div className="catalog-skeleton-image">
                <Skeleton height="100%" radius="8px 8px 0 0" />
              </div>
              <div className="catalog-skeleton-body">
                <Skeleton width="70%" height="18px" />
                <Skeleton width="95%" height="13px" />
                <Skeleton width="40%" height="22px" />
              </div>
            </div>
          ))}
        </div>
      )}

      {status === 'error' && (
        <div className="page-error" role="alert">
          <h2 className="page-error-title">⚠ No se pudo cargar el catálogo</h2>
          <p className="text-muted">{error}</p>
          <Button onClick={handleRetry}>Reintentar</Button>
        </div>
      )}

      {status === 'success' && products.length === 0 && (
        <p className="text-muted">No hay productos en esta categoría.</p>
      )}

      {status === 'success' && products.length > 0 && (
        <div className="catalog-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={handleAdd}
              canEdit={isStaff}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default CatalogPage
