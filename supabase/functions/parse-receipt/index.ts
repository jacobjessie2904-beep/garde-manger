// Supabase Edge Function « parse-receipt »
// Lit une photo de ticket de caisse ou une facture (image/PDF) et renvoie la liste des produits.
// La clé IA reste ici, côté serveur : secret GEMINI_API_KEY (Edge Functions → Secrets).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const MODEL = Deno.env.get("GEMINI_MODEL") ?? "gemini-3.5-flash-lite";

// Vérifie que l'appel vient d'une personne connectée à l'app (marche avec les nouvelles clés Supabase).
async function signedIn(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const apikey = req.headers.get("apikey") ?? "";
  if (!auth.startsWith("Bearer ") || !apikey) return false;
  const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/user`, { headers: { Authorization: auth, apikey } });
  return r.ok;
}

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const PROMPT = `Tu lis un ticket de caisse ou une facture d'épicerie française.
Renvoie UNIQUEMENT les produits alimentaires et ménagers achetés, sans les totaux, remises, frais ou consignes.
Pour chaque produit : nom simple en français (ex. "Tofu ferme", "Lait de coco", "Pâtes complètes"),
quantité achetée (nombre d'articles, ou poids/volume si c'est vendu au poids), unité parmi : pc, g, kg, ml, l, boîte, pot, botte.
Si une ligne est illisible, ignore-la. Ne mets aucune donnée personnelle (nom, adresse, numéro de carte).`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!(await signedIn(req))) {
    return new Response(JSON.stringify({ error: "non connecté" }), { status: 401, headers: { ...cors, "Content-Type": "application/json" } });
  }
  try {
    const { file, mime } = await req.json();
    if (!file || typeof file !== "string" || file.length > 14_000_000) throw new Error("fichier manquant ou trop lourd");
    const key = Deno.env.get("GEMINI_API_KEY");
    if (!key) throw new Error("GEMINI_API_KEY non configurée");

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: PROMPT }, { inline_data: { mime_type: mime || "image/jpeg", data: file } }] }],
          generationConfig: {
            temperature: 0,
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                items: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: { name: { type: "STRING" }, qty: { type: "NUMBER" }, unit: { type: "STRING" } },
                    required: ["name"],
                  },
                },
              },
              required: ["items"],
            },
          },
        }),
      },
    );
    if (!res.ok) throw new Error("IA : " + res.status + " " + (await res.text()).slice(0, 200));
    const out = await res.json();
    const text = out?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{"items":[]}';
    const parsed = JSON.parse(text);
    return new Response(JSON.stringify({ items: (parsed.items ?? []).slice(0, 80) }), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e) }), {
      status: 400,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});
