import { Link } from "react-router-dom";
import { Download, Package } from "lucide-react";
import { nivelInfo, formatoMoneda } from "../lib/niveles";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const nivel = nivelInfo(product.nivel_educativo);

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/productos/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-ink/5">
        {product.imagen_url ? (
          <img
            src={product.imagen_url}
            alt={product.nombre}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-4xl">📚</div>
        )}
        <span className={`badge-nivel absolute left-3 top-3 ${nivel.color} rotate-[-3deg]`}>
          {nivel.label}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-inkSoft">
          {product.tipo_entrega === "descargable" ? (
            <>
              <Download size={14} /> Descargable
            </>
          ) : (
            <>
              <Package size={14} /> Físico
            </>
          )}
        </div>
        <Link to={`/productos/${product.slug}`} className="font-display text-lg font-bold text-ink hover:text-brand">
          {product.nombre}
        </Link>
        <p className="line-clamp-2 flex-1 text-sm text-inkSoft">{product.descripcion}</p>

        <div className="mt-2 flex items-center justify-between">
          <span className="font-display text-xl font-extrabold text-ink">
            {formatoMoneda(product.precio)}
          </span>
          <button
            onClick={() => addItem(product)}
            className="rounded-full bg-ink px-4 py-2 text-sm font-display font-semibold text-white transition hover:bg-brand"
          >
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
}
