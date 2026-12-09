// Supabase Edge Function « suggest-recipe »
// Invente une recette végétarienne d'après les goûts du foyer et le stock.
// Clé IA côté serveur : secret GEMINI_API_KEY (Edge Functions → Secrets).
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

function prompt(b: Record<string, unknown>) {
  return `Tu es le cuisinier d'un couple végétarien en France (Jessie et Flo). Propose UNE recette pour ce soir.

Règles strictes :
- 100 % végétarienne : œufs et produits laitiers autorisés ; jamais de viande, poisson, fruits de mer, sauce poisson, dashi à la bonite, gélatine.
- Temps total ≤ ${b.maxMinutes} minutes, pour ${b.portions} portions.
- Utilise surtout le stock ci-dessous, en priorité ce qui est « à consommer vite ». Au maximum 3 ingrédients hors stock, courants en supermarché français. Sel, poivre et eau ne comptent pas.
- Ne propose pas une recette déjà connue (liste « connues ») ni une recette cuisinée récemment : invente une recette différente mais dans leurs goûts.
- Évite les ingrédients qu'ils n'aiment pas.
- Étapes courtes (une action par étape, 4 à 9 étapes), à l'impératif, vouvoiement. Indique la durée en secondes quand il faut attendre (cuisson, repos), sinon 0.
- Unités autorisées : g, ml, l, pc, cs (cuillère à soupe), cc (cuillère à café), boîte, pot, botte, gousse, cm, pincée.
- Noms d'ingrédients simples en français (ex. "Tofu ferme", "Lait de coco", "Oignon").

Leurs goûts :
- Recettes aimées : ${JSON.stringify(b.liked ?? [])}
- Recettes pas aimées : ${JSON.stringify(b.disliked ?? [])}
- Cuisines préférées : ${JSON.stringify(b.lovedCuisines ?? [])}
- Ingrédients appréciés : ${JSON.stringify(b.lovedIngredients ?? [])}
- Ingrédients à éviter : ${JSON.stringify(b.avoidIngredients ?? [])}
- Cuisiné récemment : ${JSON.stringify(b.recentlyCooked ?? [])}
- Connues : ${JSON.stringify(b.known ?? [])}

Stock actuel : ${JSON.stringify(b.stock ?? [])}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!(await signedIn(req))) {
    return new Response(JSON.stringify({ error: "non connecté" }), { status: 401, headers: { ...cors, "Content-Type": "application/json" } });
  }
  try {
    const brief = await req.json();
    const key = Deno.env.get("GEMINI_API_KEY");
    if (!key) throw new Error("GEMINI_API_KEY non configurée");
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt(brief) }] }],
        generationConfig: {
          temperature: 0.9,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              description: { type: "STRING" },
              cuisine: { type: "STRING" },
              minutes: { type: "NUMBER" },
              portions: { type: "NUMBER" },
              ingredients: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: { name: { type: "STRING" }, qty: { type: "NUMBER" }, unit: { type: "STRING" } },
                  required: ["name", "qty", "unit"],
                },
              },
              steps: {
                type: "ARRAY",
                items: { type: "OBJECT", properties: { text: { type: "STRING" }, seconds: { type: "NUMBER" } }, required: ["text"] },
              },
            },
            required: ["title", "minutes", "portions", "ingredients", "steps"],
          },
        },
      }),
    });
    if (!res.ok) throw new Error("IA : " + res.status + " " + (await res.text()).slice(0, 200));
    const out = await res.json();
    const recipe = JSON.parse(out?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}");
    // Garde-fou végétarien
    const banned = /(poulet|bœuf|boeuf|porc|jambon|lardon|bacon(?! v)|saumon|thon|crevette|anchois|sardine|poisson|bonite|gélatine|chorizo|canard|dinde)/i;
    if (banned.test(JSON.stringify(recipe.ingredients ?? []))) throw new Error("recette non végétarienne refusée, réessayez");
    return new Response(JSON.stringify({ recipe }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e) }), {
      status: 400,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});
