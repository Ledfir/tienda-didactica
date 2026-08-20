import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Package, Sparkles, ArrowRight } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import ProductCard from "../components/ProductCard";
import { NIVELES } from "../lib/niveles";

export default function Home() {
  const [destacados, setDestacados] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase
      .from("products")
      .select("*")
      .eq("activo", true)
      .eq("destacado", true)
      .limit(4)
      .then(({ data }) => {
        if (mounted) {
          setDestacados(data ?? []);
          setLoading(false);
        }
      });
    return () => (mounted = false);
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-paper to-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
          <div className="grid items-center gap-12 md:grid-cols-2">
            {/* Contenido izquierdo */}
            <div className="space-y-6">
              <div className="inline-block">
                <span className="rounded-full bg-brand/10 px-4 py-2 text-sm font-semibold text-brand">
                  ✨ Material didáctico curado
                </span>
              </div>
              
              <div className="space-y-4">
                <h1 className="font-display text-5xl font-bold leading-tight text-ink md:text-6xl">
                  Un archivo vivo de descubrimiento para cada etapa.
                </h1>
                <p className="text-lg text-inkSoft leading-relaxed max-w-md">
                  Materiales físicos y descargables que respeitan la organización del educador y la curiosidad del niño. De educación inicial a secundaria.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link 
                  to="/productos" 
                  className="inline-flex items-center justify-center gap-2 bg-brand hover:bg-brand/90 text-white font-semibold py-3 px-6 rounded-lg transition"
                >
                  Explorar catálogo <ArrowRight size={18} />
                </Link>
                <Link 
                  to="/cuenta/registro" 
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-paper text-brand border-2 border-brand font-semibold py-3 px-6 rounded-lg transition"
                >
                  Crear cuenta
                </Link>
              </div>
            </div>

            {/* Imagen derecha */}
            <div className="relative h-96 md:h-full min-h-96">
              <div className="absolute inset-0 bg-gradient-to-br from-brand/5 to-brand/10 rounded-2xl" />
              <div className="relative h-full w-full rounded-2xl bg-gradient-to-br from-yellow-100 to-orange-100 flex items-center justify-center overflow-hidden">
                <div className="text-center">
                  <div className="text-8xl mb-4">📚</div>
                  <p className="text-inkSoft font-semibold">Descargables instantáneos</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFICIOS */}
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-xl border border-ink/10 p-8 hover:shadow-lg transition">
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-brand/10 p-3 text-brand flex-shrink-0">
                  <Download size={24} />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">La instantaneidad digital</h3>
                  <p className="mt-2 text-inkSoft">Descargables listos para imprimir, disponibles al instante en tu correo con tan solo confirmar la compra.</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-ink/10 p-8 hover:shadow-lg transition">
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-brand/10 p-3 text-brand flex-shrink-0">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">La flexibilidad del aprendizaje</h3>
                  <p className="mt-2 text-inkSoft">Materiales físicos y digitales que se adaptan a cada ritmo, contexto y necesidad de los niños.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DESTACADOS */}
      <section className="bg-paper py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 flex items-end justify-between">
            <div>
              <h2 className="font-display text-4xl font-bold text-ink">Materiales destacados</h2>
              <p className="mt-2 text-inkSoft">Una selección curada para cada nivel educativo</p>
            </div>
            <Link 
              to="/productos" 
              className="inline-flex items-center gap-1 font-display font-semibold text-brand hover:underline"
            >
              Ver todo <ArrowRight size={18} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-ink/5" />
              ))}
            </div>
          ) : destacados.length === 0 ? (
            <p className="text-inkSoft text-center py-12">
              Aún no hay productos destacados. Ve a{" "}
              <Link to="/productos" className="text-brand underline">
                todos los productos
              </Link>
              .
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {destacados.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
