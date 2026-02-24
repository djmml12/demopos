import { useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import '../../styles/admin.css'

type Category = {
  id: number
  name: string
  is_active: boolean
}

type Product = {
  id: number
  name: string
  stock: number
  cost_price: string
  price: string
}

export default function ProductManager() {
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    const data = await apiRequest('/categories?includeInactive=true')
    setCategories(data)
  }

  const loadProducts = async (categoryId: number) => {
    const data = await apiRequest(`/products?category_id=${categoryId}`)
    setProducts(data)
  }

  const handleCategoryClick = (id: number) => {
    setSelectedCategory(id)
    loadProducts(id)
  }

  const handleChange = (
    id: number,
    field: keyof Product,
    value: string
  ) => {
    setProducts(prev =>
      prev.map(p =>
        p.id === id ? { ...p, [field]: value } : p
      )
    )
  }

  const handleSave = async (product: Product) => {
    try {
      await apiRequest(`/products/${product.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: product.name,
          stock: Number(product.stock),
          cost_price: Number(product.cost_price),
          price: Number(product.price)
        })
      })

      alert('Producto actualizado')

    } catch (err: any) {
      alert(err.message)
    }
  }

  const activeCategories = categories.filter(c => c.is_active)
  const inactiveCategories = categories.filter(c => !c.is_active)

  return (
    <div className="admin-container">

      {/* CATEGORÍAS */}
      <div className="category-grid">

        {activeCategories.map(cat => (
          <div
            key={cat.id}
            className={`category-card ${selectedCategory === cat.id ? 'active' : ''}`}
            onClick={() => handleCategoryClick(cat.id)}
          >
            {cat.name}
          </div>
        ))}

        {inactiveCategories.map(cat => (
          <div
            key={cat.id}
            className="category-card inactive"
            onClick={() => handleCategoryClick(cat.id)}
          >
            {cat.name}
          </div>
        ))}

      </div>

      {/* PRODUCTOS */}
      {selectedCategory && (
        <div className="product-table-container">

          <table className="product-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Stock</th>
                <th>Costo</th>
                <th>Venta</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {products.map(product => (
                <tr key={product.id}>
                  <td>
                    <input
                      value={product.name}
                      onChange={e =>
                        handleChange(product.id, 'name', e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      value={product.stock}
                      onChange={e =>
                        handleChange(product.id, 'stock', e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      step="0.01"
                      value={product.cost_price}
                      onChange={e =>
                        handleChange(product.id, 'cost_price', e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <input
                      type="number"
                      step="0.01"
                      value={product.price}
                      onChange={e =>
                        handleChange(product.id, 'price', e.target.value)
                      }
                    />
                  </td>

                  <td>
                    <button
                      onClick={() => handleSave(product)}
                    >
                      Guardar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>
      )}

    </div>
  )
}
