import { useState } from "react";
import "../styles/admin.css";
import InventorySheet from "../features/admin/InventorySheet";
import StaffManager from "../features/admin/StaffManager";
import Dashboard from "../features/reports/Dashboard";

type AdminView = "inventory" | "reports" | "staff";

interface Props {
  onBackToPos: () => void;
  onLogout: () => void;
}

export default function AdminLayout({
  onBackToPos,
  onLogout,
}: Props) {
  const [view, setView] = useState<AdminView>("inventory");

  return (
    <div className="admin-container">
      <aside className="admin-sidebar">
        <div className="admin-title">Admin Panel</div>

        <div className="admin-menu">
          <button
            className={view === "inventory" ? "active" : ""}
            onClick={() => setView("inventory")}
          >
            Inventario
          </button>

          <button
            className={view === "reports" ? "active" : ""}
            onClick={() => setView("reports")}
          >
            Reportes
          </button>

          <button
            className={view === "staff" ? "active" : ""}
            onClick={() => setView("staff")}
          >
            Personal
          </button>
        </div>

        <div className="admin-bottom">
          <button onClick={onBackToPos}>
            Ir a Caja
          </button>

          <button className="logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-content">
        {view === "inventory" && <InventorySheet />}
        {view === "staff" && <StaffManager />}
        {view === "reports" && <Dashboard />}
          <div style={{ padding: 20 }}>
            Sección de Reportes
          </div>
        
      </main>
    </div>
  );
}
