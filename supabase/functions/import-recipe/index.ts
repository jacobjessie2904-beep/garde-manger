// Supabase Edge Function « import-recipe »
// Transforme un lien (Instagram, site de recettes), un texte collé ou des captures d'écran en fiche recette.
// Clé IA côté serveur : secret GEMINI_API_KEY (Edge Functions → Secrets). Modèle : secret GEMINI_MODEL.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const MODEL = Deno.env.get("GEMINI_MODEL") ?? "gemini-3.5-flash-lite";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

async function signedIn(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const apikey = req.headers.get("apikey") ?? "";
  if (!auth.startsWith("Bearer ") || !apikey) return false;
  const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/auth/v1/user`, { headers: { Authorization: auth, apikey } });
  return r.ok;
}

const decode = (s: string) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

// Récupère le texte d'une page : légende Instagram (balise og:description) ou contenu d'une page de recette.
async function pageText(url: string) {
  const u = new URL(url);
  if (!/^https?:$/.test(u.protocol)) throw new Error("lien invalide");
  const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36", "Accept-Language": "fr-FR,fr;q=0.9" } });
  const html = (await r.text()).slice(0, 1_500_000);
  const meta = (p: string) => html.match(new RegExp(`<meta[^>]+(?:property|name)="${p}"[^>]+content="([^"]*)"`, "i"))?.[1];
  const og = meta("og:description") ?? meta("description") ?? "";
  // Recette structurée (schema.org) si le site en publie une
  const ld = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n").slice(0, 40000);
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 30000);
  const image = decode(meta("og:image") ?? meta("twitter:image") ?? "");
  return { og: decode(og), ld, body: /instagram\.com/.test(u.host) ? "" : decode(body), image };
}

// Photo de la source (vignette du reel, photo du site), renvoyée en base64 car ces liens expirent.
async function fetchPhoto(src: string) {
  try {
    const r = await fetch(src, { headers: { "User-Agent": "Mozilla/5.0" } });
    const mime = r.headers.get("content-type") ?? "";
    if (!r.ok || !mime.startsWith("image/")) return null;
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.length > 3_000_000) return null;
    let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return { data: btoa(bin), mime };
  } catch (_) { return null; }
}

const PROMPT = `Tu reçois une recette (légende Instagram, page web, texte collé et/ou captures d'écran).
Restitue-la en fiche structurée EN FRANÇAIS, pour un couple végétarien.
- Reprends fidèlement les ingrédients et quantités de la source. Convertis les mesures américaines (cup, tbsp, °F) en g, ml, cs, cc, °C.
- Réécris les étapes avec tes propres mots, une action par étape, à l'impératif, vouvoiement. Indique la durée en secondes quand il faut attendre, sinon 0.
- Si une information manque (étapes, quantités, cuisson), complète de façon raisonnable et signale-le dans "note".
- Si la recette contient viande, poisson, fruits de mer, sauce poisson, dashi à la bonite ou gélatine : remplace-les par une alternative végétarienne courante, mets "adapted": true et explique dans "note".
- "author" : le compte ou le site de l'auteur s'il apparaît, sinon vide.
- "isRecipe" : false si le contenu ne contient pas de recette exploitable.
- Unités autorisées : g, ml, l, pc, cs, cc, boîte, pot, botte, gousse, cm, pincée, feuille.
- Noms d'ingrédients simples (ex. "Tofu ferme", "Lait de coco", "Oignon"). N'inclus pas l'eau, le sel et le poivre.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!(await signedIn(req))) return json({ error: "non connecté" }, 401);
  try {
    const { url, text, images } = await req.json();
    const key = Deno.env.get("GEMINI_API_KEY");
    if (!key) throw new Error("GEMINI_API_KEY non configurée");
    let source = "";
    let photo: { data: string; mime: string } | null = null;
    if (url) {
      try {
        const p = await pageText(url);
        if (p.image) photo = await fetchPhoto(p.image);
        source = [p.og && `Légende / description :\n${p.og}`, p.ld && `Données de recette :\n${p.ld}`, p.body && `Texte de la page :\n${p.body}`].filter(Boolean).join("\n\n");
      } catch (_) { /* page illisible : on continue avec le texte et les images */ }
    }
    if (text) source += `\n\nTexte collé :\n${String(text).slice(0, 20000)}`;
    const imgs = (Array.isArray(images) ? images : []).slice(0, 6);
    if (!source.trim() && !imgs.length) return json({ needText: true });

    const parts: unknown[] = [{ text: `${PROMPT}\n\nLien : ${url ?? "—"}\n\n${source}` }];
    for (const im of imgs) parts.push({ inline_data: { mime_type: im.mime || "image/jpeg", data: im.data } });

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              isRecipe: { type: "BOOLEAN" },
              title: { type: "STRING" },
              description: { type: "STRING" },
              cuisine: { type: "STRING" },
              author: { type: "STRING" },
              note: { type: "STRING" },
              adapted: { type: "BOOLEAN" },
              side: { type: "BOOLEAN", description: "true si c'est un accompagnement, une entrée, un apéro ou un dessert, pas un plat du soir" },
              minutes: { type: "NUMBER" },
              portions: { type: "NUMBER" },
              ingredients: { type: "ARRAY", items: { type: "OBJECT", properties: { name: { type: "STRING" }, qty: { type: "NUMBER" }, unit: { type: "STRING" } }, required: ["name", "qty", "unit"] } },
              steps: { type: "ARRAY", items: { type: "OBJECT", properties: { text: { type: "STRING" }, seconds: { type: "NUMBER" } }, required: ["text"] } },
            },
            required: ["isRecipe", "title", "minutes", "portions", "ingredients", "steps"],
          },
        },
      }),
    });
    if (!res.ok) throw new Error("IA : " + res.status + " " + (await res.text()).slice(0, 200));
    const out = await res.json();
    const recipe = JSON.parse(out?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}");
    if (!recipe.isRecipe || !(recipe.ingredients ?? []).length) return json({ needText: true, recipe: null });
    return json({ recipe, photo });
  } catch (e) {
    return json({ error: String((e as Error).message ?? e) }, 400);
  }
});
