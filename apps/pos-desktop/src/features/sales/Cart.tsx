import type { CartItem } from './useCart'

type CartProps = {
  cart: CartItem[]
  onRemove: (id: number) => void
}

export default function Cart({ cart, onRemove }: CartProps) {
  return (
    <div
      style={{
        width: 320,
        borderLeft: '1px solid #ddd',
        padding: 20,
        background: '#fafafa',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <h2 style={{ marginBottom: 15 }}>Carrito</h2>

      {cart.length === 0 && (
        <p style={{ color: '#777' }}>Vacío</p>
      )}

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {cart.map(item => (
          <div
            key={item.id}
            style={{
              marginBottom: 12,
              padding: 12,
              background: 'white',
              border: '1px solid #ddd',
              borderRadius: 6
            }}
          >
            <strong>{item.name}</strong>

            <div style={{ marginTop: 6 }}>
              Cantidad: {item.quantity}
            </div>

            <div>
              Precio unitario: Q{item.price.toFixed(2)}
            </div>

            <div style={{ fontWeight: 'bold', marginTop: 4 }}>
              Subtotal: Q{(item.price * item.quantity).toFixed(2)}
            </div>

            <button
              onClick={() => onRemove(item.id)}
              style={{
                marginTop: 8,
                padding: '6px 10px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer'
              }}
            >
              Eliminar
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
