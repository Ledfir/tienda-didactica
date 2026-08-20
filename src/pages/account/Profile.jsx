import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabaseClient";

export default function AccountProfile() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    full_name: profile?.full_name || "",
    phone: profile?.phone || "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await supabase.from("profiles").update(form).eq("id", user.id);
    await refreshProfile();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form onSubmit={onSubmit} className="card max-w-lg space-y-4 p-6">
      <h2 className="font-display text-xl font-bold text-ink">Mi perfil</h2>

      <div>
        <label className="mb-1 block text-sm font-semibold text-ink">Correo</label>
        <input disabled value={user?.email || ""} className="input-field bg-ink/5" />
      </div>
      <div>
        <label className="mb-1 block text-sm font-semibold text-ink">Nombre completo</label>
        <input
          className="input-field"
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-semibold text-ink">Teléfono</label>
        <input
          className="input-field"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>

      <button disabled={saving} className="btn-primary">
        {saving ? "Guardando..." : "Guardar cambios"}
      </button>
      {saved && <p className="text-sm font-semibold text-nivel-primaria">Perfil actualizado.</p>}
    </form>
  );
}
