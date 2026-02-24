import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import "../../styles/admin.css";

type User = {
  id: number;
  name: string;
  email: string;
  role_id: number;
  is_active: boolean;
};

type Role = {
  id: number;
  name: string;
};

export default function StaffManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
  });

  /* ================= LOAD DATA ================= */

  useEffect(() => {
    loadUsers();
    loadRoles();
  }, []);

  const loadUsers = async () => {
    const data = await apiRequest("/users");
    setUsers(data);
  };

  const loadRoles = async () => {
    const data = await apiRequest("/roles");
    setRoles(data);
  };

  /* ================= CREATE USER ================= */

  const createUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password || !newUser.role) {
      alert("Completa todos los campos");
      return;
    }

    try {
      await apiRequest("/users", {
        method: "POST",
        body: JSON.stringify(newUser),
      });

      alert("Usuario creado correctamente");

      setNewUser({
        name: "",
        email: "",
        password: "",
        role: "",
      });

      loadUsers();
    } catch (error: any) {
      alert(error.message);
    }
  };

  /* ================= RENDER ================= */

  return (
  <div className="staff-container">
    <h2>Gestión de Personal</h2>

    {/* ================= CREATE USER SECTION ================= */}

    <div className="staff-create-section">
      <div className="staff-card">
        <h3>Crear Usuario</h3>

        <input
          placeholder="Nombre"
          value={newUser.name}
          onChange={(e) =>
            setNewUser({ ...newUser, name: e.target.value })
          }
        />

        <input
          placeholder="Email"
          value={newUser.email}
          onChange={(e) =>
            setNewUser({ ...newUser, email: e.target.value })
          }
        />

        <input
          type="password"
          placeholder="Contraseña"
          value={newUser.password}
          onChange={(e) =>
            setNewUser({ ...newUser, password: e.target.value })
          }
        />

        <div style={{ marginTop: 10 }}>
          <strong>Rol:</strong>

          {roles.map((role) => (
            <div key={role.id}>
              <label>
                <input
                  type="checkbox"
                  checked={newUser.role === role.name}
                  onChange={() =>
                    setNewUser({ ...newUser, role: role.name })
                  }
                />
                {role.name}
              </label>
            </div>
          ))}
        </div>

        <button className="save-btn" onClick={createUser}>
          Crear Usuario
        </button>
      </div>
    </div>

    {/* ================= SEPARADOR VISUAL ================= */}

    <div className="staff-divider"></div>

    {/* ================= USER LIST ================= */}

    <div className="staff-grid">
      {users.map((user) => (
        <div key={user.id} className="staff-card">
          <strong>{user.name}</strong>
          <div>{user.email}</div>
          <div>
            Rol: {roles.find((r) => r.id === user.role_id)?.name}
          </div>
        </div>
      ))}
    </div>
  </div>
);
}