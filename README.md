# Garde-manger

App web installable (PWA) pour Jessie & Flo : *que cuisiner ce soir avec ce qu'on a*, stock partagé, courses à deux.
Version de test de 2 semaines.

- **Sans installation ni compilation** : HTML, CSS et JavaScript simples. GitHub Pages publie le dépôt tel quel.
- **Design** : les tokens de `css/tokens.css` reprennent les variables du fichier Figma (page « Design system »). Les composants de `js/ui.js` portent les mêmes noms que dans Figma.
- **Données** : elles sont gardées sur le téléphone, puis synchronisées avec Supabase dès que `js/config.js` est rempli.

## Structure

| Fichier | Rôle |
|---|---|
| `css/tokens.css` | Couleurs, espacements, rayons, typos (= variables Figma) |
| `css/app.css` | Styles des composants |
| `js/ui.js` | Composants (Button, TimeCard, RecipeCard, TabBar…) |
| `js/screens.js` | Écrans |
| `js/app.js` | Navigation, actions, minuteur, scan, import ticket/facture |
| `js/logic.js` | Règles métier : propositions du soir, stock, liste de courses |
| `js/store.js` | Stockage local + synchronisation Supabase |
| `js/data.js` | Recettes (exemples pour l'instant), ingrédients connus, rayons |
| `supabase/schema.sql` | Base de données à coller dans Supabase |
| `supabase/functions/parse-receipt` | Lecture des tickets et factures par IA (Gemini) |

## Mise en place (une seule fois)

### 1. Mettre en ligne
1. Ouvrir le dépôt sur GitHub, puis **Settings → Pages → Source : GitHub Actions**.
2. Après chaque envoi sur `main`, l'app se publie à l'adresse `https://<utilisateur>.github.io/garde-manger/`.

### 2. Base partagée (Supabase)
1. Créer un projet sur supabase.com, région Europe.
2. Dans **Authentication → Sign In / Providers**, activer **Allow anonymous sign-ins**.
3. Dans **SQL Editor → New query**, coller `supabase/schema.sql`, puis cliquer sur **Run**.
4. Dans **Project Settings → API**, copier l'**URL** et la clé **anon public** dans `js/config.js`.
   Ces deux valeurs sont publiques par nature : la sécurité est assurée par les règles d'accès de la base.
   Ne jamais mettre la clé `service_role` dans l'app.

### 3. IA : lecture des tickets et recettes inventées
1. Créer une clé sur aistudio.google.com/apikey.
2. Dans Supabase, aller dans **Edge Functions → Secrets** et ajouter `GEMINI_API_KEY`.
3. Dans **Edge Functions → Deploy a new function → Via editor**, créer deux fonctions en collant le code de chaque fichier :
   - `parse-receipt` ← `supabase/functions/parse-receipt/index.ts` (tickets, factures)
   - `suggest-recipe` ← `supabase/functions/suggest-recipe/index.ts` (« Inventer avec notre stock »)
   - `import-recipe` ← `supabase/functions/import-recipe/index.ts` (« Partager → Garde-manger » depuis Instagram, liens, captures)

Avec l'offre gratuite de Gemini, Google peut utiliser les images envoyées pour améliorer ses modèles. Activer la facturation l'évite, pour un coût de quelques centimes par mois à notre volume.

### 4. Installer sur les téléphones (Android, Chrome)
1. Ouvrir l'adresse de l'app.
2. Menu ⋮ → **Ajouter à l'écran d'accueil** → Installer.
3. Choisir son prénom. Le premier crée le foyer et donne le code à l'autre.

## Ce que le test doit nous apprendre (à relire dans 2 semaines)
- Combien de soirs avons-nous ouvert l'app pour répondre à « Du temps ce soir ? » ?
- Flo l'utilise-t-il sans qu'on le relance ?
- Le stock affiché correspond-il encore au frigo à la fin de la 1re semaine ?
