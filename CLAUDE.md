# Consignes pour Claude (et autres agents) sur ce dépôt

- App sans build : modules ES natifs. Ne pas ajouter de framework ni d'étape de compilation sans accord.
- Langue de l'interface : français, tutoiement entre Jessie et Flo, ton calme et pratique.
- Design : n'utiliser que les variables de `css/tokens.css` (miroir des variables Figma). Pas de couleur en dur dans les composants.
- Icônes : Heroicons (contour 1,5) via `icon()` dans `js/icons.js`. Une icône manquante se dessine dans le même style.
- Accessibilité : WCAG 2.2 AA. Cibles ≥ 44 px, contraste ≥ 4,5:1, `aria-label` sur les boutons-icônes, l'état ne passe jamais par la couleur seule.
- Ajouter une recette : dans un lot `tools/catalog/NN-*.mjs`, puis `node tools/build-catalog.mjs` (qui régénère `js/catalog.js`). Les ingrédients utilisent les clés de `ING` (préfixe `=` pour forcer une clé), sinon on ajoute la clé dans `ingredients` du lot. Réécrire les étapes avec nos propres mots, sans copier le texte de la source, et mettre le lien dans `src`. Recettes envoyées par Jessie : `export const addedBy='Jessie'` dans le lot.
- **Règle photo (obligatoire)** : toute nouvelle recette a une photo dès son ajout. Par ordre de préférence : la photo envoyée par Jessie (recadrée sans texte, enregistrée dans `img/`), sinon pour une recette d'un site la photo de la recette sur ce site (balise og:image, affichée depuis le site et non copiée dans le dépôt, avec le lien dans `src`), sinon une photo Unsplash libre qui montre ce plat ou son ingrédient principal (ajoutée dans `EXTRA_PHOTOS` de `js/data.js` ou dans le champ `photo` du lot). `build-catalog.mjs` lance `tools/check-photos.mjs`, qui échoue s'il manque une photo : ne jamais publier dans ce cas. Dans l'app, une recette sans photo ou dont la photo ne charge pas affiche une photo de secours par type de plat (`fallbackPhoto`), et les recettes importées reprennent la photo de la source quand elle existe.
- Après une modification : tester les parcours principaux dans un navigateur mobile (390×844).
- Les messages de commit sont en français et courts.
