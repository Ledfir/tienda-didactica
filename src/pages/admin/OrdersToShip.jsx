import { useEffect, useState } from "react";
import { Truck } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { formatoMoneda } from "../../lib/niveles";

export default function AdminOrdersToShip() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    supabase
      .from("orders")
      .select("*, order_items(*), profiles(full_name, phone)")
      .eq("requiere_envio", true)
      .in("status", ["pagado"])
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        setOrders(data ?? []);
        setLoading(false);
      });
  };

  useEffect(load, []);

  const marcarEnviado = async (orderId) => {
    await supabase.from("orders").update({ status: "enviado" }).eq("id", orderId);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Pedidos por enviar</h1>
      <p className="mt-1 text-inkSoft">
        Pedidos pagados que incluyen material físico y aún no han sido despachados.
      </p>

      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="text-inkSoft">Cargando...</p>
        ) : orders.length === 0 ? (
          <p className="card p-6 text-inkSoft">No hay pedidos pendientes de envío. 🎉</p>
        ) : (
          orders.map((o) => (
            <div key={o.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-ink">#{o.id.slice(0, 8)}</p>
                  <p className="text-sm text-inkSoft">{o.profiles?.full_name}</p>
                  <p className="text-sm text-inkSoft">{o.profiles?.phone}</p>
                </div>

                {o.direccion_envio && (
                  <div className="text-sm text-inkSoft">
                    <p>{o.direccion_envio.calle}</p>
                    <p>
                      {o.direccion_envio.ciudad}, {o.direccion_envio.estado} — CP{" "}
                      {o.direccion_envio.codigoPostal}
                    </p>
                    <p>Tel: {o.direccion_envio.telefono}</p>
                  </div>
                )}

                <button
                  onClick={() => marcarEnviado(o.id)}
                  className="flex items-center gap-2 rounded-full bg-nivel-primaria px-4 py-2 text-sm font-display font-bold text-white hover:opacity-90"
                >
                  <Truck size={16} /> Marcar como enviado
                </button>
              </div>

              <ul className="mt-4 divide-y divide-ink/5 border-t border-ink/5 pt-3 text-sm">
                {o.order_items
                  .filter((i) => i.tipo_entrega === "fisico")
                  .map((i) => (
                    <li key={i.id} className="flex justify-between py-1.5">
                      <span>
                        {i.nombre_producto} × {i.cantidad}
                      </span>
                      <span className="text-inkSoft">{formatoMoneda(i.precio_unitario * i.cantidad)}</span>
                    </li>
                  ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
