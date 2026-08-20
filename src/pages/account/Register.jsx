import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AccountRegister() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [creado, setCreado] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { data, error } = await signUp(form);
    setLoading(false);

    if (error) {
      setError(error.message.includes("already registered") ? "Ese correo ya está registrado." : "No pudimos crear tu cuenta.");
      return;
    }

    // Si el proyecto de Supabase pide confirmación de correo, no hay sesión todavía
    if (!data.session) {
      setCreado(true);
      return;
    }
    navigate("/cuenta");
  };

  if (creado) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center sm:px-6">
        <p className="text-5xl">📬</p>
        <h1 className="mt-4 font-display text-2xl font-bold text-ink">Revisa tu correo</h1>
        <p className="mt-2 text-inkSoft">
          Te enviamos un enlace de confirmación a <strong>{form.email}</strong>. Confírmalo para poder
          ingresar.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-10 sm:px-6">
      <h1 className="text-center font-display text-3xl font-extrabold text-ink">Crea tu cuenta</h1>
      <p className="mt-2 text-center text-inkSoft">Guarda tus compras y accede a tus descargas cuando quieras.</p>

      <form onSubmit={onSubmit} className="card mt-8 space-y-4 p-6">
        <div>
          <label className="mb-1 block text-sm font-semibold text-ink">Nombre completo</label>
          <input
            required
            className="input-field"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-ink">Correo</label>
          <input
            required
            type="email"
            className="input-field"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-ink">Contraseña</label>
          <input
            required
            minLength={6}
            type="password"
            className="input-field"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        {error && <p className="text-sm font-semibold text-brand">{error}</p>}

        <button disabled={loading} className="btn-primary w-full">
          {loading ? "Creando cuenta..." : "Registrarme"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-inkSoft">
        ¿Ya tienes cuenta?{" "}
        <Link to="/cuenta/ingresar" className="font-semibold text-brand hover:underline">
          Ingresa aquí
        </Link>
      </p>
    </div>
  );
}
