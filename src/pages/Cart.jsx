import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { formatoMoneda } from "../lib/niveles";

export default function Cart() {
  const { items, updateQty, removeItem, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const irACheckout = () => {
    navigate(user ? "/checkout" : "/cuenta/ingresar", { state: { from: "/checkout" } });
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <p className="text-6xl">🛒</p>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">Tu carrito está vacío</h1>
        <Link to="/productos" className="btn-primary mt-6 inline-flex">
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-ink">Tu carrito</h1>

      <div className="mt-8 space-y-4">
        {items.map((item) => (
          <div key={item.id} className="card flex items-center gap-4 p-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-ink/5">
              {item.imagen_url && (
                <img src={item.imagen_url} alt={item.nombre} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="flex-1">
              <p className="font-display font-bold text-ink">{item.nombre}</p>
              <p className="text-sm text-inkSoft">{formatoMoneda(item.precio)}</p>
            </div>

            {item.tipo_entrega === "fisico" ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQty(item.id, item.cantidad - 1)}
                  className="grid h-8 w-8 place-items-center rounded-full border border-ink/20 hover:bg-ink/5"
                >
                  <Minus size={14} />
                </button>
                <span className="w-6 text-center font-semibold">{item.cantidad}</span>
                <button
                  onClick={() => updateQty(item.id, item.cantidad + 1)}
                  className="grid h-8 w-8 place-items-center rounded-full border border-ink/20 hover:bg-ink/5"
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <span className="text-xs font-semibold uppercase text-inkSoft">Digital</span>
            )}

            <p className="w-24 text-right font-display font-bold text-ink">
              {formatoMoneda(item.precio * item.cantidad)}
            </p>

            <button onClick={() => removeItem(item.id)} className="text-inkSoft hover:text-brand">
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-col items-end gap-4">
        <p className="font-display text-2xl font-extrabold text-ink">Total: {formatoMoneda(total)}</p>
        <button onClick={irACheckout} className="btn-primary">
          Continuar con la compra
        </button>
      </div>
    </div>
  );
}
