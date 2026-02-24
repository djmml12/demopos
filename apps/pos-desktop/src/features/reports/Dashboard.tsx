import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import "../../styles/admin.css";

interface DashboardData {
  total_sales: number;
  avg_ticket: number;
  total_profit: number;
  top_product: { name: string; units: number } | null;
  top_seller: { name: string; total_sold: number } | null;
}

export default function Dashboard() {
  const today = new Date().toISOString().split("T")[0];

  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const result = await apiRequest(
        `/reports/dashboard?from=${from}&to=${to}`
      );

      setData(result);
    } catch (error) {
      console.error(error);
      alert("Error cargando dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <div className="dashboard-container">

      {/* ============================
          FILTROS
      ============================ */}
      <div className="dashboard-filters">
        <div>
          <label>Desde:</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>

        <div>
          <label>Hasta:</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>

        <button onClick={loadDashboard}>
          Actualizar
        </button>
      </div>

      {/* ============================
          KPI CARDS
      ============================ */}
      {loading && <p>Cargando...</p>}

      {data && (
        <div className="kpi-grid">

          <div className="kpi-card">
            <h3>Ventas Totales</h3>
            <p>Q {data.total_sales.toFixed(2)}</p>
          </div>

          <div className="kpi-card">
            <h3>Ticket Promedio</h3>
            <p>Q {data.avg_ticket.toFixed(2)}</p>
          </div>

          <div className="kpi-card">
            <h3>Utilidad</h3>
            <p>Q {data.total_profit.toFixed(2)}</p>
          </div>

          <div className="kpi-card">
            <h3>Producto Más Vendido</h3>
            <p>
              {data.top_product
                ? `${data.top_product.name} (${data.top_product.units})`
                : "N/A"}
            </p>
          </div>

          <div className="kpi-card">
            <h3>Mejor Vendedor</h3>
            <p>
              {data.top_seller
                ? `${data.top_seller.name}`
                : "N/A"}
            </p>
          </div>

        </div>
      )}
    </div>
  );
}
