import { createContext, useContext, useEffect, useState, useMemo } from "react";

const CartContext = createContext(undefined);
const STORAGE_KEY = "fresita_cart_v1";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, cantidad = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        // los descargables no acumulan cantidad, no tiene sentido comprar 2 veces el mismo PDF
        if (product.tipo_entrega === "descargable") return prev;
        return prev.map((i) =>
          i.id === product.id ? { ...i, cantidad: i.cantidad + cantidad } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          nombre: product.nombre,
          precio: product.precio,
          imagen_url: product.imagen_url,
          tipo_entrega: product.tipo_entrega,
          cantidad: product.tipo_entrega === "descargable" ? 1 : cantidad,
        },
      ];
    });
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((i) => i.id !== productId));
  };

  const updateQty = (productId, cantidad) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === productId ? { ...i, cantidad: Math.max(1, cantidad) } : i
      )
    );
  };

  const clearCart = () => setItems([]);

  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.precio * i.cantidad, 0),
    [items]
  );
  const count = useMemo(() => items.reduce((sum, i) => sum + i.cantidad, 0), [items]);
  const requiereEnvio = useMemo(() => items.some((i) => i.tipo_entrega === "fisico"), [items]);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQty, clearCart, total, count, requiereEnvio }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
