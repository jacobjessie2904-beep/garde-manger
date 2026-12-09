# Consignes pour Claude (et autres agents) sur ce dépôt

- App sans build : modules ES natifs. Ne pas ajouter de framework ni d'étape de compilation sans accord.
- Langue de l'interface : français, tutoiement entre Jessie et Flo, ton calme et pratique.
- Design : n'utiliser que les variables de `css/tokens.css` (miroir des variables Figma). Pas de couleur en dur dans les composants.
- Icônes : Heroicons (contour 1,5) via `icon()` dans `js/icons.js`. Une icône manquante se dessine dans le même style.
- Accessibilité : WCAG 2.2 AA. Cibles ≥ 44 px, contraste ≥ 4,5:1, `aria-label` sur les boutons-icônes, l'état ne passe jamais par la couleur seule.
- Ajouter une recette : l'ajouter dans `js/data.js` (tableau `RECIPES`). Les ingrédients utilisent les clés de `ING`, sinon on ajoute la clé. Réécrire les étapes avec nos propres mots, sans copier le texte de la source, et mettre le lien dans `source`.
- Après une modification : tester les parcours principaux dans un navigateur mobile (390×844).
- Les messages de commit sont en français et courts.
