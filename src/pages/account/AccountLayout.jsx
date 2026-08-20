import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AccountLayout() {
  const { profile, signOut } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-ink">
        Hola, {profile?.full_name?.split(" ")[0] || "de nuevo"} 👋
      </h1>

      <div className="mt-8 grid gap-8 md:grid-cols-4">
        <nav className="card flex h-fit flex-row gap-1 overflow-x-auto p-2 md:flex-col">
          <Item to="/cuenta" end label="Mis pedidos" />
          <Item to="/cuenta/perfil" label="Mi perfil" />
          <button
            onClick={signOut}
            className="rounded-xl px-4 py-2.5 text-left font-display font-semibold text-brand hover:bg-brand-light"
          >
            Cerrar sesión
          </button>
        </nav>

        <div className="md:col-span-3">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

function Item({ to, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `whitespace-nowrap rounded-xl px-4 py-2.5 font-display font-semibold transition ${
          isActive ? "bg-ink text-white" : "text-ink/70 hover:bg-ink/5"
        }`
      }
    >
      {label}
    </NavLink>
  );
}
