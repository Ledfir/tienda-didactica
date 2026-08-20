import { NavLink, Outlet, Link } from "react-router-dom";
import {
  LayoutGrid,
  Package,
  Tag,
  PlusCircle,
  Receipt,
  Truck,
  Users,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const nav = [
  {
    grupo: "Productos",
    items: [
      { to: "/admin/productos", label: "Listado", icon: Package, end: true },
      { to: "/admin/productos/nuevo", label: "Crear producto", icon: PlusCircle },
      { to: "/admin/productos/tipos", label: "Tipos de producto", icon: Tag },
    ],
  },
  {
    grupo: "Ventas",
    items: [
      { to: "/admin/ventas", label: "Listado de ventas", icon: Receipt, end: true },
      { to: "/admin/ventas/por-enviar", label: "Pedidos por enviar", icon: Truck },
    ],
  },
  {
    grupo: "Clientes",
    items: [{ to: "/admin/clientes", label: "Clientes dados de alta", icon: Users }],
  },
];

export default function AdminLayout() {
  const { profile, signOut } = useAuth();

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="hidden w-64 shrink-0 flex-col bg-ink text-white md:flex">
        <Link to="/admin" className="flex items-center gap-2 px-6 py-6 font-display text-lg font-bold">
          <LayoutGrid size={20} /> Admin
        </Link>

        <nav className="flex-1 space-y-6 px-3">
          {nav.map((grupo) => (
            <div key={grupo.grupo}>
              <p className="px-3 text-xs font-bold uppercase tracking-wider text-white/40">
                {grupo.grupo}
              </p>
              <div className="mt-2 space-y-1">
                {grupo.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                        isActive ? "bg-brand text-white" : "text-white/70 hover:bg-white/10"
                      }`
                    }
                  >
                    <item.icon size={16} /> {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-xs text-white/50">{profile?.full_name}</p>
          <button
            onClick={signOut}
            className="mt-2 flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white"
          >
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-x-hidden p-4 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}
