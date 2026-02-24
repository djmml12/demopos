const API_URL = "http://localhost:3000/api";

export async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = localStorage.getItem("token");

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });

    // 🔥 Manejo específico de 401
    if (response.status === 401) {
      console.error("401 Unauthorized - Token inválido o expirado");
      localStorage.removeItem("token");
      throw new Error("UNAUTHORIZED");
    }

    // 🔥 Si no es OK, mostramos error real del backend
    if (!response.ok) {
      const contentType = response.headers.get("content-type");

      let errorMessage = `HTTP ${response.status}`;

      if (contentType && contentType.includes("application/json")) {
        const errorData = await response.json();
        errorMessage = errorData.message || JSON.stringify(errorData);
      } else {
        const text = await response.text();
        errorMessage = text;
      }

      console.error("BACKEND ERROR:", errorMessage);
      throw new Error(errorMessage);
    }

    // 🔥 Si no hay contenido (ej: DELETE)
    if (response.status === 204) {
      return null;
    }

    return await response.json();

  } catch (error: any) {
    console.error("API REQUEST FAILED:", error.message);
    throw error;
  }
}
