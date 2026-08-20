import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { NIVELES } from "../../lib/niveles";

const vacio = {
  nombre: "",
  descripcion: "",
  precio: "",
  tipo_entrega: "fisico",
  nivel_educativo: "inicial",
  product_type_id: "",
  stock: "",
  activo: true,
  destacado: false,
};

function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(vacio);
  const [tipos, setTipos] = useState([]);
  const [imagenFile, setImagenFile] = useState(null);
  const [archivoFile, setArchivoFile] = useState(null);
  const [imagenActual, setImagenActual] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.from("product_types").select("*").order("nombre").then(({ data }) => setTipos(data ?? []));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        if (data) {
          setForm({
            ...data,
            precio: data.precio ?? "",
            stock: data.stock ?? "",
            product_type_id: data.product_type_id ?? "",
          });
          setImagenActual(data.imagen_url || "");
        }
      });
  }, [id, isEdit]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError("");

    try {
      let imagen_url = imagenActual;
      if (imagenFile) {
        const path = `${Date.now()}-${slugify(imagenFile.name)}`;
        const { error: upErr } = await supabase.storage.from("productos").upload(path, imagenFile);
        if (upErr) throw upErr;
        imagen_url = supabase.storage.from("productos").getPublicUrl(path).data.publicUrl;
      }

      let archivo_url = form.archivo_url || null;
      if (archivoFile) {
        const path = `${Date.now()}-${slugify(archivoFile.name)}`;
        const { error: upErr } = await supabase.storage.from("descargables").upload(path, archivoFile);
        if (upErr) throw upErr;
        archivo_url = path;
      }

      const payload = {
        nombre: form.nombre,
        slug: form.slug || slugify(form.nombre),
        descripcion: form.descripcion,
        precio: Number(form.precio),
        tipo_entrega: form.tipo_entrega,
        nivel_educativo: form.nivel_educativo,
        product_type_id: form.product_type_id || null,
        stock: form.tipo_entrega === "fisico" ? Number(form.stock || 0) : null,
        imagen_url,
        archivo_url,
        activo: form.activo,
        destacado: form.destacado,
      };

      if (isEdit) {
        const { error: updErr } = await supabase.from("products").update(payload).eq("id", id);
        if (updErr) throw updErr;
      } else {
        const { error: insErr } = await supabase.from("products").insert(payload);
        if (insErr) throw insErr;
      }

      navigate("/admin/productos");
    } catch (err) {
      setError(err.message || "Ocurrió un error al guardar el producto.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">
        {isEdit ? "Editar producto" : "Nuevo producto"}
      </h1>

      <form onSubmit={onSubmit} className="card mt-6 max-w-2xl space-y-4 p-6">
        <div>
          <label className="mb-1 block text-sm font-semibold text-ink">Nombre</label>
          <input required name="nombre" value={form.nombre} onChange={onChange} className="input-field" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-ink">Descripción</label>
          <textarea
            name="descripcion"
            value={form.descripcion}
            onChange={onChange}
            rows={4}
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">Precio (MXN)</label>
            <input
              required
              type="number"
              step="0.01"
              min="0"
              name="precio"
              value={form.precio}
              onChange={onChange}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">Nivel educativo</label>
            <select name="nivel_educativo" value={form.nivel_educativo} onChange={onChange} className="input-field">
              {NIVELES.map((n) => (
                <option key={n.valor} value={n.valor}>
                  {n.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">Tipo de entrega</label>
            <select name="tipo_entrega" value={form.tipo_entrega} onChange={onChange} className="input-field">
              <option value="fisico">Físico</option>
              <option value="descargable">Descargable</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">Categoría</label>
            <select
              name="product_type_id"
              value={form.product_type_id}
              onChange={onChange}
              className="input-field"
            >
              <option value="">Sin categoría</option>
              {tipos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        {form.tipo_entrega === "fisico" && (
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">Stock disponible</label>
            <input
              type="number"
              min="0"
              name="stock"
              value={form.stock}
              onChange={onChange}
              className="input-field"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-semibold text-ink">Imagen del producto</label>
          {imagenActual && !imagenFile && (
            <img src={imagenActual} alt="" className="mb-2 h-24 w-24 rounded-lg object-cover" />
          )}
          <input type="file" accept="image/*" onChange={(e) => setImagenFile(e.target.files[0])} />
        </div>

        {form.tipo_entrega === "descargable" && (
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">
              Archivo descargable (PDF/ZIP)
            </label>
            {form.archivo_url && !archivoFile && (
              <p className="mb-1 text-xs text-inkSoft">Ya hay un archivo cargado. Sube uno nuevo para reemplazarlo.</p>
            )}
            <input type="file" accept=".pdf,.zip" onChange={(e) => setArchivoFile(e.target.files[0])} />
          </div>
        )}

        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input type="checkbox" name="activo" checked={form.activo} onChange={onChange} />
            Visible en la tienda
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input type="checkbox" name="destacado" checked={form.destacado} onChange={onChange} />
            Destacado en Home
          </label>
        </div>

        {error && <p className="text-sm font-semibold text-brand">{error}</p>}

        <button disabled={guardando} className="btn-primary">
          {guardando ? "Guardando..." : "Guardar producto"}
        </button>
      </form>
    </div>
  );
}
