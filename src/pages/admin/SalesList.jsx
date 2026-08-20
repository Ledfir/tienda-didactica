import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { formatoMoneda, ESTADOS_PEDIDO } from "../../lib/niveles";

const ESTADOS = ["pendiente", "pagado", "enviado", "entregado", "cancelado"];

export default function AdminSalesList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState("");

  const load = () => {
    setLoading(true);
    let query = supabase
      .from("orders")
      .select("*, order_items(*), profiles(full_name)")
      .order("created_at", { ascending: false });
    if (filtro) query = query.eq("status", filtro);
    query.then(({ data }) => {
      setOrders(data ?? []);
      setLoading(false);
    });
  };

  useEffect(load, [filtro]);

  const cambiarEstado = async (orderId, status) => {
    await supabase.from("orders").update({ status }).eq("id", orderId);
    load();
  };

  const totalVentas = orders
    .filter((o) => o.status !== "cancelado")
    .reduce((sum, o) => sum + Number(o.total), 0);

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Listado de ventas</h1>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase text-inkSoft">Pedidos</p>
          <p className="font-display text-2xl font-extrabold text-ink">{orders.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase text-inkSoft">Total (sin cancelados)</p>
          <p className="font-display text-2xl font-extrabold text-ink">{formatoMoneda(totalVentas)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase text-inkSoft">Filtrar por estado</p>
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)} className="input-field mt-1">
            <option value="">Todos</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {ESTADOS_PEDIDO[e].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-ink/10 text-inkSoft">
            <tr>
              <th className="p-4">Pedido</th>
              <th className="p-4">Cliente</th>
              <th className="p-4">Fecha</th>
              <th className="p-4">Artículos</th>
              <th className="p-4">Total</th>
              <th className="p-4">Estado</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="p-4 text-inkSoft" colSpan={6}>Cargando...</td></tr>
            ) : orders.length === 0 ? (
              <tr><td className="p-4 text-inkSoft" colSpan={6}>No hay ventas todavía.</td></tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="border-b border-ink/5 last:border-0">
                  <td className="p-4 font-mono text-xs text-ink">#{o.id.slice(0, 8)}</td>
                  <td className="p-4 text-ink">{o.profiles?.full_name || "—"}</td>
                  <td className="p-4 text-inkSoft">
                    {new Date(o.created_at).toLocaleDateString("es-MX")}
                  </td>
                  <td className="p-4 text-inkSoft">{o.order_items.length}</td>
                  <td className="p-4 font-semibold text-ink">{formatoMoneda(o.total)}</td>
                  <td className="p-4">
                    <select
                      value={o.status}
                      onChange={(e) => cambiarEstado(o.id, e.target.value)}
                      className={`rounded-full border-0 px-2.5 py-1 text-xs font-bold ${ESTADOS_PEDIDO[o.status].color}`}
                    >
                      {ESTADOS.map((e) => (
                        <option key={e} value={e}>
                          {ESTADOS_PEDIDO[e].label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
