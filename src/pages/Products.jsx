import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import ProductCard from "../components/ProductCard";
import { NIVELES } from "../lib/niveles";

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [loading, setLoading] = useState(true);

  const nivel = params.get("nivel") || "";
  const tipoEntrega = params.get("tipo") || "";
  const tipoId = params.get("categoria") || "";
  const q = params.get("q") || "";

  useEffect(() => {
    supabase.from("product_types").select("*").order("nombre").then(({ data }) => setTipos(data ?? []));
  }, []);

  useEffect(() => {
    setLoading(true);
    let query = supabase.from("products").select("*").eq("activo", true);
    if (nivel) query = query.eq("nivel_educativo", nivel);
    if (tipoEntrega) query = query.eq("tipo_entrega", tipoEntrega);
    if (tipoId) query = query.eq("product_type_id", tipoId);
    if (q) query = query.ilike("nombre", `%${q}%`);

    query.order("created_at", { ascending: false }).then(({ data }) => {
      setProducts(data ?? []);
      setLoading(false);
    });
  }, [nivel, tipoEntrega, tipoId, q]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-ink">Productos</h1>
      <p className="mt-1 text-inkSoft">Filtra por nivel, tipo de entrega o categoría.</p>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setParam("nivel", "")}
            className={`badge-nivel ${!nivel ? "bg-ink" : "bg-ink/30"}`}
          >
            Todos
          </button>
          {NIVELES.map((n) => (
            <button
              key={n.valor}
              onClick={() => setParam("nivel", n.valor)}
              className={`badge-nivel ${n.color} ${nivel === n.valor ? "" : "opacity-40"}`}
            >
              {n.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={tipoEntrega}
            onChange={(e) => setParam("tipo", e.target.value)}
            className="input-field !w-auto"
          >
            <option value="">Físico y descargable</option>
            <option value="fisico">Solo físico</option>
            <option value="descargable">Solo descargable</option>
          </select>

          <select
            value={tipoId}
            onChange={(e) => setParam("categoria", e.target.value)}
            className="input-field !w-auto"
          >
            <option value="">Todas las categorías</option>
            {tipos.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>

          <input
            defaultValue={q}
            onKeyDown={(e) => e.key === "Enter" && setParam("q", e.target.value)}
            placeholder="Buscar..."
            className="input-field !w-40"
          />
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-ink/5" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="py-16 text-center text-inkSoft">No encontramos productos con esos filtros.</p>
        ) : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
