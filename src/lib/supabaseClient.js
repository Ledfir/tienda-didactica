import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL_TIENDA;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY_TIENDA;

if (!supabaseUrl || !supabaseAnonKey) {
  // No lanzamos error duro para no romper el build en Vercel si faltan
  // variables temporalmente, pero avisamos claramente en consola.
  console.warn(
    "[Supabase] Faltan VITE_SUPABASE_URL_TIENDA o VITE_SUPABASE_ANON_KEY_TIENDA. Revisa tu archivo .env"
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
