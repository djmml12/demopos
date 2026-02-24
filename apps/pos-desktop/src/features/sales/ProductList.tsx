type Product = {
  id: number
  name: string
  price: string
  stock: number
}

export default function ProductList({
  products,
  onAdd
}: {
  products: Product[]
  onAdd: (product: Product) => void
}) {
  return (
    <div style={{ flex: 1, padding: 20 }}>
      <h2>Productos</h2>

      {Array.isArray(products) && products.map(product => (
        <button
          key={product.id}
          onClick={() => onAdd(product)}
          style={{
            display: 'block',
            marginBottom: 10,
            padding: 12,
            width: '100%',
            textAlign: 'left'
          }}
        >
          {product.name} — Q{product.price}
          <br />
          <small>Stock: {product.stock}</small>
        </button>
      ))}
    </div>
  )
}
