import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Menu, X, User } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "Inicio" },
  { to: "/productos", label: "Productos" },
  { to: "/contacto", label: "Contacto" },
];

export default function Navbar() {
  const { count } = useCart();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-ink">
          <span className="grid h-9 w-9 place-items-center rounded-sticker bg-brand text-white">🍎</span>
          Fresita didáctica
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `font-display font-semibold transition ${
                  isActive ? "text-brand" : "text-ink/70 hover:text-ink"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to={user ? "/cuenta" : "/cuenta/ingresar"}
            className="hidden items-center gap-1.5 font-display font-semibold text-ink/80 hover:text-ink sm:flex"
          >
            <User size={18} />
            {user ? "Mi cuenta" : "Ingresar"}
          </Link>
          <Link to="/carrito" className="relative rounded-full p-2 hover:bg-ink/5">
            <ShoppingBag size={22} className="text-ink" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-brand text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          <button className="p-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menú">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-ink/5 bg-paper px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                onClick={() => setOpen(false)}
                className="font-display font-semibold text-ink/80"
              >
                {l.label}
              </NavLink>
            ))}
            <Link
              to={user ? "/cuenta" : "/cuenta/ingresar"}
              onClick={() => setOpen(false)}
              className="font-display font-semibold text-ink/80"
            >
              {user ? "Mi cuenta" : "Ingresar"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
