import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Download, Package, Check } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { nivelInfo, formatoMoneda } from "../lib/niveles";
import { useCart } from "../context/CartContext";

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    setLoading(true);
    supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("activo", true)
      .single()
      .then(({ data }) => {
        setProduct(data);
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return <div className="mx-auto max-w-6xl px-4 py-16 text-center text-inkSoft">Cargando...</div>;
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <p className="text-inkSoft">No encontramos este producto.</p>
        <Link to="/productos" className="mt-4 inline-block text-brand underline">
          Volver a productos
        </Link>
      </div>
    );
  }

  const nivel = nivelInfo(product.nivel_educativo);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-2xl bg-ink/5">
          {product.imagen_url ? (
            <img src={product.imagen_url} alt={product.nombre} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-6xl">📚</div>
          )}
        </div>

        <div>
          <span className={`badge-nivel ${nivel.color} rotate-[-2deg]`}>{nivel.label}</span>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-ink">{product.nombre}</h1>

          <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-inkSoft">
            {product.tipo_entrega === "descargable" ? (
              <>
                <Download size={16} /> Entrega digital inmediata
              </>
            ) : (
              <>
                <Package size={16} /> Envío a domicilio
              </>
            )}
          </div>

          <p className="mt-4 text-inkSoft">{product.descripcion}</p>

          <p className="mt-6 font-display text-4xl font-extrabold text-ink">
            {formatoMoneda(product.precio)}
          </p>

          {product.tipo_entrega === "fisico" && product.stock !== null && (
            <p className="mt-1 text-sm text-inkSoft">
              {product.stock > 0 ? `${product.stock} disponibles` : "Agotado temporalmente"}
            </p>
          )}

          <button
            disabled={product.tipo_entrega === "fisico" && product.stock === 0}
            onClick={() => {
              addItem(product);
              setAdded(true);
              setTimeout(() => setAdded(false), 1800);
            }}
            className="btn-primary mt-6 w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-40"
          >
            {added ? (
              <>
                <Check size={18} /> Agregado al carrito
              </>
            ) : (
              "Agregar al carrito"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
