import { useState } from "react";
import AdminLayout from "../layout/AdminLayout";
import PosScreen from "../features/pos/PosScreen";
import LoginPage from "../features/auth/LoginPage";

export default function App() {
  const [authenticated, setAuthenticated] = useState(() => {
  return !!localStorage.getItem('token');
});

  const [mode, setMode] = useState<"pos" | "admin">("pos");

  const handleLogout = () => {
    localStorage.removeItem("token");
    setAuthenticated(false);
    setMode("pos"); // opcional pero limpio
  };

  if (!authenticated) {
    return <LoginPage onLogin={() => setAuthenticated(true)} />;
  }

  return (
    <>
      {mode === "pos" && (
        <PosScreen
          onGoToAdmin={() => setMode("admin")}
          onLogout={handleLogout}
        />
      )}

      {mode === "admin" && (
        <AdminLayout
          onBackToPos={() => setMode("pos")}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}
