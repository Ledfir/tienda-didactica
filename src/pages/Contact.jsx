import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { supabase } from "../lib/supabaseClient";

export default function Contact() {
  const [form, setForm] = useState({ nombre: "", email: "", mensaje: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    // Guarda el mensaje en una tabla "contact_messages" si la creas en Supabase.
    // Si prefieres no crear tabla, puedes cambiar esto por un servicio de email (p.ej. Resend) desde una Edge Function.
    const { error } = await supabase.from("contact_messages").insert({
      nombre: form.nombre,
      email: form.email,
      mensaje: form.mensaje,
    });
    if (error) {
      setStatus("error");
      return;
    }
    setStatus("sent");
    setForm({ nombre: "", email: "", mensaje: "" });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-ink">Contacto</h1>
      <p className="mt-2 max-w-lg text-inkSoft">
        ¿Dudas sobre un producto, un pedido o quieres una cotización para tu escuela? Escríbenos.
      </p>

      <div className="mt-10 grid gap-10 md:grid-cols-5">
        <div className="md:col-span-2 space-y-5">
          <InfoRow icon={<Mail size={18} />} text="hola@fresitadidactica.com" />
          <InfoRow icon={<Phone size={18} />} text="+52 81 0000 0000" />
          <InfoRow icon={<MapPin size={18} />} text="Monterrey, Nuevo León, México" />
        </div>

        <form onSubmit={onSubmit} className="card md:col-span-3 space-y-4 p-6">
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">Nombre</label>
            <input
              required
              name="nombre"
              value={form.nombre}
              onChange={onChange}
              className="input-field"
              placeholder="Tu nombre"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">Correo</label>
            <input
              required
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              className="input-field"
              placeholder="tu@correo.com"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-ink">Mensaje</label>
            <textarea
              required
              name="mensaje"
              value={form.mensaje}
              onChange={onChange}
              rows={5}
              className="input-field"
              placeholder="Cuéntanos en qué te ayudamos"
            />
          </div>

          <button disabled={status === "sending"} className="btn-primary w-full sm:w-auto">
            <Send size={16} />
            {status === "sending" ? "Enviando..." : "Enviar mensaje"}
          </button>

          {status === "sent" && (
            <p className="text-sm font-semibold text-nivel-primaria">¡Gracias! Te responderemos pronto.</p>
          )}
          {status === "error" && (
            <p className="text-sm font-semibold text-brand">
              No pudimos enviar tu mensaje. Intenta de nuevo o escríbenos directo por correo.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

function InfoRow({ icon, text }) {
  return (
    <div className="flex items-center gap-3 text-inkSoft">
      <span className="grid h-10 w-10 place-items-center rounded-sticker bg-brand-light text-brand">
        {icon}
      </span>
      {text}
    </div>
  );
}
