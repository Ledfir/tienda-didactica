import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";
import { formatoMoneda } from "../lib/niveles";

export default function Checkout() {
  const { items, total, requiereEnvio, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [direccion, setDireccion] = useState({
    calle: "",
    ciudad: "",
    estado: "",
    codigoPostal: "",
    telefono: "",
  });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => setDireccion({ ...direccion, [e.target.name]: e.target.value });

  const confirmarPedido = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError("");

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        total,
        requiere_envio: requiereEnvio,
        direccion_envio: requiereEnvio ? direccion : null,
        status: "pendiente",
      })
      .select()
      .single();

    if (orderError) {
      setError("No pudimos crear tu pedido. Intenta de nuevo.");
      setEnviando(false);
      return;
    }

    const itemsPayload = items.map((i) => ({
      order_id: order.id,
      product_id: i.id,
      nombre_producto: i.nombre,
      cantidad: i.cantidad,
      precio_unitario: i.precio,
      tipo_entrega: i.tipo_entrega,
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(itemsPayload);

    if (itemsError) {
      setError("Tu pedido se creó pero hubo un problema con los artículos. Contáctanos.");
      setEnviando(false);
      return;
    }

    clearCart();
    navigate("/cuenta/pedidos", { state: { pedidoCreado: order.id } });
  };

  if (items.length === 0) {
    navigate("/carrito");
    return null;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-ink">Finalizar compra</h1>

      <div className="mt-8 grid gap-10 md:grid-cols-5">
        <form onSubmit={confirmarPedido} className="card md:col-span-3 space-y-4 p-6">
          {requiereEnvio ? (
            <>
              <p className="font-display font-bold text-ink">Dirección de envío</p>
              <input required name="calle" onChange={onChange} placeholder="Calle y número" className="input-field" />
              <div className="grid grid-cols-2 gap-3">
                <input required name="ciudad" onChange={onChange} placeholder="Ciudad" className="input-field" />
                <input required name="estado" onChange={onChange} placeholder="Estado" className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input required name="codigoPostal" onChange={onChange} placeholder="Código postal" className="input-field" />
                <input required name="telefono" onChange={onChange} placeholder="Teléfono de contacto" className="input-field" />
              </div>
            </>
          ) : (
            <p className="text-inkSoft">
              Tu compra es 100% digital. En cuanto confirmemos tu pago verás el enlace de descarga en{" "}
              <span className="font-semibold text-ink">Mi cuenta → Mis pedidos</span>.
            </p>
          )}

          <p className="text-xs text-inkSoft">
            Nota: este proyecto crea el pedido en estado "pendiente". Conecta aquí tu pasarela de pago
            (Stripe, Mercado Pago, Conekta, etc.) para confirmarlo automáticamente a "pagado".
          </p>

          {error && <p className="text-sm font-semibold text-brand">{error}</p>}

          <button disabled={enviando} className="btn-primary w-full">
            {enviando ? "Procesando..." : `Confirmar pedido — ${formatoMoneda(total)}`}
          </button>
        </form>

        <div className="card md:col-span-2 h-fit space-y-3 p-6">
          <p className="font-display font-bold text-ink">Resumen</p>
          {items.map((i) => (
            <div key={i.id} className="flex justify-between text-sm text-inkSoft">
              <span>
                {i.nombre} × {i.cantidad}
              </span>
              <span>{formatoMoneda(i.precio * i.cantidad)}</span>
            </div>
          ))}
          <div className="border-t border-ink/10 pt-3 flex justify-between font-display font-bold text-ink">
            <span>Total</span>
            <span>{formatoMoneda(total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
