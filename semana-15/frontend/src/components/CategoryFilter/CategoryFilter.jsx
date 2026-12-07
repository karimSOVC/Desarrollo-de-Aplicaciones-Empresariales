import './CategoryFilter.css'

// Buttons to filter the catalog. The categories come from the API by props.
function CategoryFilter({ categories, selectedId, onChange }) {
  return (
    <div className="category-filter" role="group" aria-label="Filtrar por categoría">
      <button
        type="button"
        className="category-chip"
        aria-pressed={selectedId === null}
        onClick={() => onChange(null)}
      >
        Todas
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className="category-chip"
          aria-pressed={selectedId === category.id}
          onClick={() => onChange(category.id)}
        >
          {category.name}
          <span className="category-chip-count">{category.product_count}</span>
        </button>
      ))}
    </div>
  )
}

export default CategoryFilter
