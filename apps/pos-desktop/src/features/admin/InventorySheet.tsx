import React, { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import "../../styles/admin.css";

interface Category {
  id: number;
  name: string;
  is_active: boolean;
}

interface Product {
  id: number;
  name: string;
  stock: number;
  cost_price: number;
  price: number;
  is_active: boolean;
}

export default function InventorySheet() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Record<number, Product[]>>({});
  const [expandedCategory, setExpandedCategory] = useState<number | null>(null);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newProduct, setNewProduct] = useState<Record<number, Partial<Product>>>({});
  const [stockInputs, setStockInputs] = useState<Record<number, string>>({});
  const [editingCell, setEditingCell] = useState<{
    productId: number;
    field: keyof Product;
  } | null>(null);

  /* ================= LOAD ================= */

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const data = await apiRequest("/categories?includeInactive=true");
    setCategories(data);
  };

  /* ================= CATEGORY ================= */

  const createCategory = async () => {
    if (!newCategoryName.trim()) return;

    const created = await apiRequest("/categories", {
      method: "POST",
      body: JSON.stringify({ name: newCategoryName }),
    });

    setCategories((prev) => [...prev, created]);
    setNewCategoryName("");
  };

  const toggleCategoryActive = async (category: Category) => {
    const endpoint = category.is_active
      ? `/categories/${category.id}/deactivate`
      : `/categories/${category.id}/activate`;

    await apiRequest(endpoint, { method: "PATCH" });

    setCategories((prev) =>
      prev.map((c) =>
        c.id === category.id ? { ...c, is_active: !c.is_active } : c
      )
    );
  };

  /* ================= PRODUCTS ================= */

  const toggleCategory = async (categoryId: number) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory(null);
      return;
    }

    if (!products[categoryId]) {
      const data = await apiRequest(
        `/products?category_id=${categoryId}&includeInactive=true`
      );

      setProducts((prev) => ({
        ...prev,
        [categoryId]: data,
      }));
    }

    setExpandedCategory(categoryId);
  };

  const toggleProductActive = async (categoryId: number, product: Product) => {
    const endpoint = product.is_active
      ? `/products/${product.id}/deactivate`
      : `/products/${product.id}/activate`;

    await apiRequest(endpoint, { method: "PATCH" });

    setProducts((prev) => ({
      ...prev,
      [categoryId]: prev[categoryId].map((p) =>
        p.id === product.id ? { ...p, is_active: !p.is_active } : p
      ),
    }));
  };

  const updateProductField = (
    categoryId: number,
    productId: number,
    field: keyof Product,
    value: string
  ) => {
    setProducts((prev) => ({
      ...prev,
      [categoryId]: prev[categoryId].map((p) =>
        p.id === productId
          ? { ...p, [field]: field === "name" ? value : Number(value) }
          : p
      ),
    }));
  };

  const saveProduct = async (product: Product) => {
    await apiRequest(`/products/${product.id}`, {
      method: "PATCH",
      body: JSON.stringify(product),
    });
  };

  const handleNewProductChange = (
    categoryId: number,
    field: keyof Product,
    value: string
  ) => {
    setNewProduct((prev) => ({
      ...prev,
      [categoryId]: {
        ...prev[categoryId],
        [field]: value,
      },
    }));
  };

  const createProduct = async (categoryId: number) => {
    const product = newProduct[categoryId];
    if (!product?.name) return;

    const created = await apiRequest("/products", {
      method: "POST",
      body: JSON.stringify({
        name: product.name,
        stock: Number(product.stock) || 0,
        cost_price: Number(product.cost_price) || 0,
        price: Number(product.price) || 0,
        category_id: categoryId,
      }),
    });

    setProducts((prev) => ({
      ...prev,
      [categoryId]: [...(prev[categoryId] || []), created],
    }));

    setNewProduct((prev) => ({
      ...prev,
      [categoryId]: {},
    }));
  };

  /* ================= ADD STOCK ================= */

  const addStockToProduct = async (
    categoryId: number,
    product: Product
  ) => {
    const quantityToAdd = Number(stockInputs[product.id]);

    if (!quantityToAdd || quantityToAdd <= 0) {
      alert("Cantidad inválida");
      return;
    }

    const newStock = product.stock + quantityToAdd;

    try {
      const updated = await apiRequest(`/products/${product.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...product,
          stock: newStock,
        }),
      });

      setProducts((prev) => ({
        ...prev,
        [categoryId]: prev[categoryId].map((p) =>
          p.id === product.id ? updated : p
        ),
      }));

      setStockInputs((prev) => ({
        ...prev,
        [product.id]: "",
      }));

    } catch {
      alert("Error actualizando stock");
    }
  };

  /* ================= RENDER ================= */

  return (
    <div className="inventory-container">
      {/* ================= PRODUCT TABLE ================= */}
      <div className="table-wrapper">
        <table className="inventory-table">
          <thead>
            <tr>
              <th style={{ width: 120 }}>Estado</th>
              <th>Nombre</th>
              <th>Stock</th>
              <th>Costo</th>
              <th>Venta</th>
              <th style={{ width: 120 }}>Sumar</th>
            </tr>
          </thead>

          <tbody>
            {categories.map((category) => {
              const categoryProducts = products[category.id] || [];

              return (
                <React.Fragment key={category.id}>
                  <tr className="category-row">
                    <td colSpan={6}>
                      <span onClick={() => toggleCategory(category.id)}>
                        ▶ {category.name}
                      </span>
                    </td>
                  </tr>

                  {expandedCategory === category.id && (
                    <>
                      {/* CREAR PRODUCTO */}
                      <tr className="add-row">
                        <td />
                        <td>
                          <input
                            placeholder="Nuevo producto..."
                            value={newProduct[category.id]?.name || ""}
                            onChange={(e) =>
                              handleNewProductChange(category.id, "name", e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            value={newProduct[category.id]?.stock || ""}
                            onChange={(e) =>
                              handleNewProductChange(category.id, "stock", e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="0.01"
                            value={newProduct[category.id]?.cost_price || ""}
                            onChange={(e) =>
                              handleNewProductChange(category.id, "cost_price", e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="0.01"
                            value={newProduct[category.id]?.price || ""}
                            onChange={(e) =>
                              handleNewProductChange(category.id, "price", e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") createProduct(category.id);
                            }}
                          />
                        </td>
                        <td />
                      </tr>

                      {/* PRODUCTOS */}
                      {categoryProducts.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <button onClick={() => toggleProductActive(category.id, product)}>
                              {product.is_active ? "Ocultar" : "Reactivar"}
                            </button>
                          </td>

                          {(["name", "stock", "cost_price", "price"] as const).map((field) => (
                            <td
                              key={field}
                              onClick={() =>
                                setEditingCell({ productId: product.id, field })
                              }
                            >
                              {editingCell?.productId === product.id &&
                              editingCell.field === field ? (
                                <input
                                  autoFocus
                                  type={field === "name" ? "text" : "number"}
                                  step={field === "cost_price" || field === "price" ? "0.01" : undefined}
                                  value={product[field]}
                                  onChange={(e) =>
                                    updateProductField(
                                      category.id,
                                      product.id,
                                      field,
                                      e.target.value
                                    )
                                  }
                                  onBlur={() => {
                                    saveProduct(product);
                                    setEditingCell(null);
                                  }}
                                />
                              ) : field === "cost_price" || field === "price" ? (
                                `Q ${Number(product[field]).toFixed(2)}`
                              ) : (
                                product[field]
                              )}
                            </td>
                          ))}

                          <td>
                            <input
                              type="number"
                              style={{ width: 60 }}
                              value={stockInputs[product.id] ?? ""}
                              onChange={(e) =>
                                setStockInputs((prev) => ({
                                  ...prev,
                                  [product.id]: e.target.value,
                                }))
                              }
                            />
                            <button onClick={() => addStockToProduct(category.id, product)}>
                              +
                            </button>
                          </td>
                        </tr>
                      ))}
                    </>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ================= CATEGORY MANAGEMENT ================= */}
      <div style={{ height: 40 }} />

      <div className="table-wrapper">
        <table className="inventory-table">
          <thead>
            <tr>
              <th style={{ width: 120 }}>Estado</th>
              <th>Nombre</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td />
              <td>
                <input
                  placeholder="Nueva categoría..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") createCategory();
                  }}
                />
              </td>
            </tr>

            {categories.map((category) => (
              <tr key={category.id}>
                <td>
                  <button onClick={() => toggleCategoryActive(category)}>
                    {category.is_active ? "Ocultar" : "Reactivar"}
                  </button>
                </td>
                <td>{category.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}