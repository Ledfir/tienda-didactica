// Edge Function: get-download-url
// Verifica que el usuario autenticado haya comprado el producto
// (pedido en estado 'pagado' o 'entregado') y, si es así, devuelve
// una URL firmada y temporal (10 minutos) hacia el archivo descargable
// guardado en el bucket privado "descargables".
//
// Deploy: supabase functions deploy get-download-url
// Requiere los secrets por defecto SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY
// (ya disponibles automáticamente en el entorno de Edge Functions).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { product_id } = await req.json();
    if (!product_id) {
      return new Response(JSON.stringify({ error: "product_id requerido" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No autenticado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Cliente "anon" para identificar al usuario a partir de su token
    const supabaseAnon = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const {
      data: { user },
      error: userError,
    } = await supabaseAnon.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "No autenticado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Cliente con service role para saltar RLS y verificar la compra + firmar URL
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: purchase } = await supabaseAdmin
      .from("order_items")
      .select("id, orders!inner(user_id, status)")
      .eq("product_id", product_id)
      .eq("orders.user_id", user.id)
      .in("orders.status", ["pagado", "entregado"])
      .limit(1)
      .maybeSingle();

    if (!purchase) {
      return new Response(
        JSON.stringify({ error: "No tienes una compra válida de este producto" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: product } = await supabaseAdmin
      .from("products")
      .select("archivo_url")
      .eq("id", product_id)
      .single();

    if (!product?.archivo_url) {
      return new Response(JSON.stringify({ error: "Este producto no tiene archivo" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: signed, error: signError } = await supabaseAdmin.storage
      .from("descargables")
      .createSignedUrl(product.archivo_url, 60 * 10);

    if (signError) throw signError;

    return new Response(JSON.stringify({ url: signed.signedUrl }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
