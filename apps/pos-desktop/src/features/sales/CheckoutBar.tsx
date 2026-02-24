export default function CheckoutBar({
  total,
  loading,
  onCheckout
}: {
  total: number
  loading: boolean
  onCheckout: () => void
}) {
  return (
    <div
      style={{
        padding: 20,
        background: '#f3f4f6',
        borderTop: '1px solid #ddd'
      }}
    >
      <h2>Total: Q{total.toFixed(2)}</h2>

      <button
        onClick={onCheckout}
        disabled={loading}
        style={{
          padding: 12,
          fontSize: 18,
          width: '100%'
        }}
      >
        {loading ? 'Procesando...' : 'Cobrar'}
      </button>
    </div>
  )
}

