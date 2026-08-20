import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { supabase } from "../../lib/supabaseClient";

function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminProductTypes() {
  const [tipos, setTipos] = useState([]);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    supabase.from("product_types").select("*").order("nombre").then(({ data }) => setTipos(data ?? []));
  };

  useEffect(load, []);

  const crear = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError("");
    const { error } = await supabase
      .from("product_types")
      .insert({ nombre, slug: slugify(nombre), descripcion });
    setGuardando(false);
    if (error) {
      setError("No se pudo crear la categoría (¿nombre repetido?).");
      return;
    }
    setNombre("");
    setDescripcion("");
    load();
  };

  const eliminar = async (id) => {
    if (!confirm("¿Eliminar esta categoría? Los productos que la usan quedarán sin categoría.")) return;
    await supabase.from("product_types").delete().eq("id", id);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Tipos de producto</h1>
      <p className="mt-1 text-inkSoft">Categorías como fichas, cuadernillos, láminas, rompecabezas, etc.</p>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <form onSubmit={crear} className="card space-y-4 p-6">
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">Nombre</label>
            <input required value={nombre} onChange={(e) => setNombre(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">Descripción (opcional)</label>
            <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className="input-field" />
          </div>
          {error && <p className="text-sm font-semibold text-brand">{error}</p>}
          <button disabled={guardando} className="btn-primary">
            {guardando ? "Creando..." : "Crear categoría"}
          </button>
        </form>

        <div className="card divide-y divide-ink/5 p-2">
          {tipos.length === 0 ? (
            <p className="p-4 text-inkSoft">Aún no hay categorías.</p>
          ) : (
            tipos.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-semibold text-ink">{t.nombre}</p>
                  {t.descripcion && <p className="text-xs text-inkSoft">{t.descripcion}</p>}
                </div>
                <button onClick={() => eliminar(t.id)} className="text-inkSoft hover:text-brand">
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
