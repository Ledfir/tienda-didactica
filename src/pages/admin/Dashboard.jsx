import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Receipt, Truck, Users } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { formatoMoneda } from "../../lib/niveles";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      const [{ count: productos }, { data: orders }, { count: clientes }, { count: porEnviar }] =
        await Promise.all([
          supabase.from("products").select("*", { count: "exact", head: true }),
          supabase.from("orders").select("total, status"),
          supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "cliente"),
          supabase
            .from("orders")
            .select("*", { count: "exact", head: true })
            .eq("requiere_envio", true)
            .eq("status", "pagado"),
        ]);

      const totalVentas = (orders ?? [])
        .filter((o) => o.status !== "cancelado")
        .reduce((sum, o) => sum + Number(o.total), 0);

      setStats({ productos, clientes, porEnviar, totalVentas, pedidos: orders?.length ?? 0 });
    })();
  }, []);

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Panel de administración</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card icon={<Receipt size={20} />} label="Ventas totales" value={stats ? formatoMoneda(stats.totalVentas) : "…"} to="/admin/ventas" />
        <Card icon={<Package size={20} />} label="Productos" value={stats?.productos ?? "…"} to="/admin/productos" />
        <Card icon={<Truck size={20} />} label="Por enviar" value={stats?.porEnviar ?? "…"} to="/admin/ventas/por-enviar" />
        <Card icon={<Users size={20} />} label="Clientes" value={stats?.clientes ?? "…"} to="/admin/clientes" />
      </div>
    </div>
  );
}

function Card({ icon, label, value, to }) {
  return (
    <Link to={to} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5">
      <span className="grid h-11 w-11 place-items-center rounded-sticker bg-brand-light text-brand">
        {icon}
      </span>
      <div>
        <p className="text-xs font-semibold uppercase text-inkSoft">{label}</p>
        <p className="font-display text-xl font-extrabold text-ink">{value}</p>
      </div>
    </Link>
  );
}
