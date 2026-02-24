import "../../styles/completed-sale.css";

type SaleItem = {
  name: string;
  price: number;
  quantity: number;
};

type Sale = {
  id: number;
  total: number;
  status: string;
  created_at: string;
  user_name: string;
  items: SaleItem[];
};

type Props = {
  sale: Sale | null;
  onBackToPOS: () => void;
};

export default function CompletedSaleScreen({ sale, onBackToPOS }: Props) {

  if (!sale) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="completed-overlay">

      <div className="completed-wrapper">

        {/* ===== TARJETA IZQUIERDA ===== */}
        <div className="completed-card">

          <div className="completed-header">
            ✅ Venta Realizada
          </div>

          <div className="completed-body">
            <div className="sale-row">
              <span>ID Venta</span>
              <strong>#{sale.id}</strong>
            </div>

            <div className="sale-row">
              <span>Fecha</span>
              <strong>{new Date(sale.created_at).toLocaleString()}</strong>
            </div>

            <div className="sale-row">
              <span>Estado</span>
              <span className="status-badge">
                {sale.status.toUpperCase()}
              </span>
            </div>

            <div className="total-box">
              Q {sale.total.toFixed(2)}
            </div>
          </div>

          <button
            className="back-btn"
            onClick={onBackToPOS}
          >
            ← Volver a Caja
          </button>

        </div>


        {/* ===== TARJETA RECIBO ===== */}
        <div className="receipt-card">

          <div className="receipt">

            <div className="receipt-header">
              <div>VENTA #{sale.id}</div>
              <div>{new Date(sale.created_at).toLocaleString()}</div>
              <div>Cajero: {sale.user_name}</div>
            </div>

            <div className="receipt-divider" />

            {/* SCROLLABLE ITEMS */}
            <div className="receipt-items-scroll">

              {sale.items.map((item, index) => {
                const subtotal = item.price * item.quantity;

                return (
                  <div key={index} className="receipt-item">
                    <div className="item-name">{item.name}</div>

                    <div className="item-line">
                      {item.price.toFixed(2)} × {item.quantity}
                      <span className="item-subtotal">
                        {subtotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}

            </div>

            <div className="receipt-divider" />

            <div className="receipt-total">
              TOTAL
              <span>Q {sale.total.toFixed(2)}</span>
            </div>

            {/* BOTÓN FIJO */}
            <button
              className="print-btn"
              onClick={handlePrint}
            >
              🖨 Imprimir Recibo
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}