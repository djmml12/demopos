import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import "../../styles/pos.css";
import CompletedSaleScreen from "../pos/CompletedSaleScreen";

/* ================= TYPES ================= */

type Category = {
  id: number;
  name: string;
};

type Product = {
  id: number;
  name: string;
  price: string;
  stock: number;
  category_id: number;
};

type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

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
  onGoToAdmin: () => void;
  onLogout: () => void;
};

export default function PosScreen({ onGoToAdmin, onLogout }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  const [screen, setScreen] = useState<"pos" | "completed">("pos");
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);

  /* ================= SEARCH STATES ================= */

  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  /* ================= LOAD ================= */

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, []);

  const loadCategories = async () => {
    const data = await apiRequest("/categories");
    setCategories(data);
  };

  const loadProducts = async (categoryId?: number) => {
    let url = "/products";
    if (categoryId) url += `?category_id=${categoryId}`;
    const data = await apiRequest(url);
    setProducts(data);
  };

  const resetPOS = async () => {
    setCompletedSale(null);
    setScreen("pos");

    if (selectedCategory) {
      await loadProducts(selectedCategory);
    } else {
      await loadProducts();
    }
  };

  /* ================= SEARCH LOGIC ================= */

  const normalize = (text: string) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const handleSearch = (value: string) => {
    setSearchTerm(value);

    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    const normalizedValue = normalize(value);

    const filtered = products
      .filter(product =>
        normalize(product.name).includes(normalizedValue)
      )
      .sort((a, b) => {
        const aStarts = normalize(a.name).startsWith(normalizedValue);
        const bStarts = normalize(b.name).startsWith(normalizedValue);

        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        return a.name.localeCompare(b.name);
      })
      .slice(0, 8);

    setSuggestions(filtered);
    setShowSuggestions(true);
  };

  /* ================= CART ================= */

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);

      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: parseFloat(product.price),
          quantity: 1
        }
      ];
    });
  };

  const increaseQuantity = (id: number) => {
    setCart(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (id: number) => {
    setCart(prev =>
      prev
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const removeItem = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  /* ================= TOTAL ================= */

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  /* ================= CHECKOUT ================= */

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert("El ticket está vacío");
      return;
    }

    try {
      const payload = {
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity
        }))
      };

      const response = await apiRequest("/sales", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      const sale: Sale = response.data;

      setCompletedSale(sale);
      setCart([]);
      setScreen("completed");

    } catch (err: any) {
      alert(err.message || "Error al procesar la venta");
    }
  };

  /* ================= COMPLETED SCREEN ================= */

  if (screen === "completed" && completedSale) {
    return (
      <CompletedSaleScreen
        sale={completedSale}
        onBackToPOS={resetPOS}
      />
    );
  }

  /* ================= RENDER POS ================= */

  return (
    <div className="pos-container">

      <div className="pos-products">

        <div className="pos-header">
          <strong>Caja</strong>
          <div>
            <button onClick={onGoToAdmin}>Admin</button>
            <button onClick={onLogout}>Logout</button>
          </div>
        </div>

        {/* ================= SEARCH ================= */}
        <div className="search-section">

          <input
            type="text"
            placeholder="Buscar producto..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            className="search-input"
          />

          {showSuggestions && suggestions.length > 0 && (
            <div className="search-dropdown">
              {suggestions.map(product => (
                <div
                  key={product.id}
                  className="search-item"
                  onClick={() => {
                    addToCart(product);
                    setSearchTerm("");
                    setSuggestions([]);
                    setShowSuggestions(false);
                  }}
                >
                  <span>{product.name}</span>
                  <span className="search-price">
                    Q {parseFloat(product.price).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* ================= CATEGORIES ================= */}
        <div className="pos-section categories-section">
          <div className="section-title">Categorías</div>

          <div className="categories-slider">
            {categories.map(cat => (
              <div
                key={cat.id}
                className={`category-card ${
                  selectedCategory === cat.id ? "selected" : ""
                }`}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  loadProducts(cat.id);
                }}
              >
                {cat.name}
              </div>
            ))}
          </div>
        </div>

        {/* ================= PRODUCTS ================= */}
        <div className="pos-section products-section">
          <div className="section-title">Productos</div>

          <div className="pos-grid">
            {products.map(product => {
              const isZero = product.stock === 0;
              const isNegative = product.stock < 0;

              return (
                <div
                  key={product.id}
                  className={`product-card 
                    ${isZero ? "low-stock" : ""} 
                    ${isNegative ? "negative-stock" : ""}
                  `}
                  onClick={() => addToCart(product)}
                >
                  <div className="product-name">{product.name}</div>
                  <div className="product-price">
                    Q {parseFloat(product.price).toFixed(2)}
                  </div>
                  <div className="product-stock">
                    {product.stock > 0 && product.stock}
                    {isZero && "BAJO"}
                    {isNegative && `NEG ${product.stock}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* ================= TICKET ================= */}
      <div className="pos-ticket">

        <div className="ticket-items">
          {cart.length === 0 && (
            <div className="empty-ticket">
              No hay productos en el ticket
            </div>
          )}

          {cart.map(item => (
            <div key={item.id} className="ticket-row">

              <div className="ticket-left">
                <button
                  className="qty-btn minus"
                  onClick={() => decreaseQuantity(item.id)}
                >
                  −
                </button>

                <span className="ticket-name">{item.name}</span>

                <button
                  className="qty-btn plus"
                  onClick={() => increaseQuantity(item.id)}
                >
                  +
                </button>

                <span className="ticket-qty">x{item.quantity}</span>
              </div>

              <div className="ticket-right">
                <span className="ticket-price">
                  Q {(item.price * item.quantity).toFixed(2)}
                </span>

                <button
                  className="remove-btn"
                  onClick={() => removeItem(item.id)}
                >
                  ✕
                </button>
              </div>

            </div>
          ))}
        </div>

        <div className="ticket-total">
          <span>Total:</span>
          <span>Q {total.toFixed(2)}</span>
        </div>

        <div className="checkout-area">
          <button onClick={handleCheckout} className="checkout-btn">
            COBRAR
          </button>
        </div>

      </div>

    </div>
  );
}