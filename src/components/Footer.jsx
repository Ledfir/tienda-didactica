import { Link } from "react-router-dom";
import { NIVELES } from "../lib/niveles";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <p className="font-display text-lg font-bold text-ink">� Fresita didáctica</p>
          <p className="mt-2 text-sm text-inkSoft">
            Material educativo físico y descargable para acompañar cada etapa de aprendizaje.
          </p>
        </div>

        <div>
          <p className="font-display font-semibold text-ink">Niveles</p>
          <ul className="mt-3 space-y-2 text-sm">
            {NIVELES.map((n) => (
              <li key={n.valor}>
                <Link to={`/productos?nivel=${n.valor}`} className="text-inkSoft hover:text-ink">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-display font-semibold text-ink">Tienda</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/productos" className="text-inkSoft hover:text-ink">Todos los productos</Link></li>
            <li><Link to="/contacto" className="text-inkSoft hover:text-ink">Contacto</Link></li>
            <li><Link to="/cuenta/ingresar" className="text-inkSoft hover:text-ink">Mi cuenta</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-display font-semibold text-ink">Contacto</p>
          <ul className="mt-3 space-y-2 text-sm text-inkSoft">
            <li>hola@fresitadidactica.com</li>
            <li>Lun - Vie, 9:00 - 18:00</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink/5 py-4 text-center text-xs text-inkSoft">
        © {new Date().getFullYear()} Fresita didáctica. Todos los derechos reservados.
      </div>
    </footer>
  );
}
