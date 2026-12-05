import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../../components/Button/Button.jsx'
import { describeError } from '../../services/apiClient.js'
import { categoryService } from '../../services/categoryService.js'
import { productService } from '../../services/productService.js'
import './ProductFormPage.css'

const EMPTY = { name: '', categoryId: '', description: '', price: '', stock: '', image: null }

// Shows the messages of one field returned by the API (HTTP 400).
function FieldErrors({ messages }) {
  if (!messages) {
    return null
  }
  return (
    <ul className="field-errors" role="alert">
      {messages.map((message) => (
        <li key={message}>⚠ {message}</li>
      ))}
    </ul>
  )
}

// Same form to create (/tienda/nuevo) and to edit (/tienda/:id/editar).
function ProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [currentImage, setCurrentImage] = useState(null)
  const [categories, setCategories] = useState([])
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // The category list comes from the API; when editing, also the product.
  useEffect(() => {
    categoryService.list().then(setCategories).catch((err) => toast.error(describeError(err)))
    if (id) {
      productService
        .get(id)
        .then((product) => {
          setForm({
            name: product.name,
            categoryId: String(product.category.id),
            description: product.description,
            price: product.price,
            stock: String(product.stock),
            image: null,
          })
          setCurrentImage(product.image)
        })
        .catch((err) => toast.error(describeError(err)))
    }
  }, [id])

  function handleChange(event) {
    const { name, value, files } = event.target
    setForm({ ...form, [name]: files ? files[0] : value })
  }

  async function handleSubmit(event) {
    event.preventDefault() // the browser does not send the form; React does
    setSaving(true)
    setErrors({})
    try {
      const product = isEdit
        ? await productService.update(id, form)
        : await productService.create(form)
      toast.success(isEdit ? `Se guardaron los cambios de «${product.name}»` : `Se creó «${product.name}»`)
      navigate('/tienda')
    } catch (err) {
      if (err.response?.status === 400) {
        setErrors(err.response.data)
      } else {
        toast.error(describeError(err))
      }
      setSaving(false)
    }
  }

  return (
    <section className="page">
      <p className="eyebrow">{isEdit ? `PATCH /api/products/${id}/` : 'POST /api/products/'}</p>
      <h1 className="page-title">{isEdit ? 'Editar producto' : 'Nuevo producto'}</h1>
      <p className="text-muted page-subtitle">Los datos se guardan en la API de Django.</p>

      <form className="product-form" onSubmit={handleSubmit} noValidate>
        <div className="product-form-grid">
          <div className="product-form-field product-form-wide">
            <label className="field-label" htmlFor="name">Nombre</label>
            <input id="name" name="name" className="field-input" value={form.name} onChange={handleChange} />
            <FieldErrors messages={errors.name} />
          </div>

          <div className="product-form-field">
            <label className="field-label" htmlFor="categoryId">Categoría</label>
            <select id="categoryId" name="categoryId" className="field-input" value={form.categoryId} onChange={handleChange}>
              <option value="">Elige una categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            <FieldErrors messages={errors.category_id} />
          </div>

          <div className="product-form-field">
            <label className="field-label" htmlFor="price">Precio (S/)</label>
            <input id="price" name="price" type="number" step="0.10" min="0" className="field-input" value={form.price} onChange={handleChange} />
            <FieldErrors messages={errors.price} />
          </div>

          <div className="product-form-field">
            <label className="field-label" htmlFor="stock">Existencias</label>
            <input id="stock" name="stock" type="number" min="0" className="field-input" value={form.stock} onChange={handleChange} />
            <FieldErrors messages={errors.stock} />
          </div>

          <div className="product-form-field">
            <label className="field-label" htmlFor="image">Imagen</label>
            <input id="image" name="image" type="file" accept="image/*" className="field-input" onChange={handleChange} />
            <FieldErrors messages={errors.image} />
          </div>

          <div className="product-form-field product-form-wide">
            <label className="field-label" htmlFor="description">Descripción</label>
            <textarea id="description" name="description" rows="3" className="field-input" value={form.description} onChange={handleChange} />
            <FieldErrors messages={errors.description} />
          </div>
        </div>

        {currentImage && !form.image && (
          <p className="text-muted product-form-current">
            <img src={currentImage} alt="" /> Imagen actual: se mantiene si no eliges otra.
          </p>
        )}

        <div className="product-form-actions">
          <Button type="submit">{saving ? 'Guardando…' : 'Guardar producto'}</Button>
          <Link className="button button-soft" to="/tienda">Cancelar</Link>
        </div>
      </form>
    </section>
  )
}

export default ProductFormPage
