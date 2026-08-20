import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, EyeOff, Eye } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";
import { formatoMoneda, nivelInfo } from "../../lib/niveles";

export default function AdminProductsList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    supabase
      .from("products")
      .select("*, product_types(nombre)")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setProducts(data ?? []);
        setLoading(false);
      });
  };

  useEffect(load, []);

  const toggleActivo = async (product) => {
    await supabase.from("products").update({ activo: !product.activo }).eq("id", product.id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-ink">Productos</h1>
        <Link to="/admin/productos/nuevo" className="btn-primary">
          Nuevo producto
        </Link>
      </div>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-ink/10 text-inkSoft">
            <tr>
              <th className="p-4">Producto</th>
              <th className="p-4">Nivel</th>
              <th className="p-4">Categoría</th>
              <th className="p-4">Entrega</th>
              <th className="p-4">Precio</th>
              <th className="p-4">Estado</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="p-4 text-inkSoft" colSpan={7}>
                  Cargando...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td className="p-4 text-inkSoft" colSpan={7}>
                  Aún no hay productos.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const nivel = nivelInfo(p.nivel_educativo);
                return (
                  <tr key={p.id} className="border-b border-ink/5 last:border-0">
                    <td className="flex items-center gap-3 p-4 font-semibold text-ink">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-ink/5">
                        {p.imagen_url && (
                          <img src={p.imagen_url} className="h-full w-full object-cover" alt="" />
                        )}
                      </div>
                      {p.nombre}
                    </td>
                    <td className="p-4">
                      <span className={`badge-nivel ${nivel.color} text-[10px]`}>{nivel.label}</span>
                    </td>
                    <td className="p-4 text-inkSoft">{p.product_types?.nombre || "—"}</td>
                    <td className="p-4 capitalize text-inkSoft">{p.tipo_entrega}</td>
                    <td className="p-4 font-semibold text-ink">{formatoMoneda(p.precio)}</td>
                    <td className="p-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          p.activo ? "bg-emerald-100 text-emerald-800" : "bg-ink/10 text-inkSoft"
                        }`}
                      >
                        {p.activo ? "Activo" : "Oculto"}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/admin/productos/${p.id}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-ink/10 hover:bg-ink/5"
                        >
                          <Pencil size={14} />
                        </Link>
                        <button
                          onClick={() => toggleActivo(p)}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-ink/10 hover:bg-ink/5"
                        >
                          {p.activo ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
