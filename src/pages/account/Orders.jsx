import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { formatoMoneda, ESTADOS_PEDIDO } from "../../lib/niveles";

export default function AccountOrders() {
  const { user, session } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [descargando, setDescargando] = useState(null);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders(data ?? []);
        setLoading(false);
      });
  }, [user]);

  const descargar = async (productId) => {
    setDescargando(productId);
    try {
      const { data, error } = await supabase.functions.invoke("get-download-url", {
        body: { product_id: productId },
      });
      if (error || data?.error) throw new Error(data?.error || error.message);
      window.open(data.url, "_blank");
    } catch (err) {
      alert(
        "No pudimos generar tu enlace de descarga. Si tu pedido ya está pagado, contáctanos. " +
          "(Recuerda desplegar la Edge Function 'get-download-url' en Supabase)."
      );
    } finally {
      setDescargando(null);
    }
  };

  if (loading) return <p className="text-inkSoft">Cargando pedidos...</p>;

  if (orders.length === 0) {
    return <p className="card p-6 text-inkSoft">Todavía no tienes pedidos.</p>;
  }

  return (
    <div className="space-y-5">
      {orders.map((order) => {
        const estado = ESTADOS_PEDIDO[order.status];
        const puedeDescargar = ["pagado", "entregado"].includes(order.status);
        return (
          <div key={order.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display font-bold text-ink">
                  Pedido #{order.id.slice(0, 8)}
                </p>
                <p className="text-xs text-inkSoft">
                  {new Date(order.created_at).toLocaleDateString("es-MX", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${estado.color}`}>
                {estado.label}
              </span>
            </div>

            <div className="mt-4 divide-y divide-ink/5">
              {order.order_items.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-ink">
                    {item.nombre_producto} × {item.cantidad}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-inkSoft">
                      {formatoMoneda(item.precio_unitario * item.cantidad)}
                    </span>
                    {item.tipo_entrega === "descargable" && puedeDescargar && (
                      <button
                        onClick={() => descargar(item.product_id)}
                        disabled={descargando === item.product_id}
                        className="flex items-center gap-1 rounded-full bg-nivel-primaria/15 px-3 py-1 text-xs font-bold text-nivel-primaria hover:bg-nivel-primaria/25"
                      >
                        <Download size={12} />
                        {descargando === item.product_id ? "..." : "Descargar"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex justify-end border-t border-ink/5 pt-3 font-display font-bold text-ink">
              Total: {formatoMoneda(order.total)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
