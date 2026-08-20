import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function AdminCustomers() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Trae perfiles con rol 'cliente' y cuenta cuántos pedidos tiene cada uno
    supabase
      .from("profiles")
      .select("*, orders(count)")
      .eq("role", "cliente")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setClientes(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Clientes dados de alta</h1>
      <p className="mt-1 text-inkSoft">{clientes.length} clientes registrados.</p>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-ink/10 text-inkSoft">
            <tr>
              <th className="p-4">Nombre</th>
              <th className="p-4">Teléfono</th>
              <th className="p-4">Registrado</th>
              <th className="p-4">Pedidos</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="p-4 text-inkSoft" colSpan={4}>Cargando...</td></tr>
            ) : clientes.length === 0 ? (
              <tr><td className="p-4 text-inkSoft" colSpan={4}>Aún no hay clientes registrados.</td></tr>
            ) : (
              clientes.map((c) => (
                <tr key={c.id} className="border-b border-ink/5 last:border-0">
                  <td className="p-4 font-semibold text-ink">{c.full_name || "Sin nombre"}</td>
                  <td className="p-4 text-inkSoft">{c.phone || "—"}</td>
                  <td className="p-4 text-inkSoft">
                    {new Date(c.created_at).toLocaleDateString("es-MX")}
                  </td>
                  <td className="p-4 text-inkSoft">{c.orders?.[0]?.count ?? 0}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
