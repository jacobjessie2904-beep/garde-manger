// Règle : chaque recette du catalogue a sa propre photo (champ photo du lot, EXTRA_PHOTOS dans data.js ou fichier dans img/).
// Lancé automatiquement à la fin de build-catalog.mjs ; échoue si une recette n'en a pas.
globalThis.localStorage={getItem:()=>null,setItem(){}};globalThis.window={addEventListener(){}};
import fs from 'node:fs';
const {RECIPES}=await import('../js/data.js?'+Date.now());
const missing=RECIPES.filter(r=>!r.photo);
const badLocal=RECIPES.filter(r=>r.photo&&!/^https?:/.test(r.photo)&&!fs.existsSync(new URL('../'+r.photo,import.meta.url)));
for(const r of missing)console.error('SANS PHOTO :',r.id,'—',r.title);
for(const r of badLocal)console.error('PHOTO INTROUVABLE :',r.id,'→',r.photo);
if(missing.length||badLocal.length){console.error(`\n${missing.length+badLocal.length} recette(s) à corriger avant de publier.`);process.exit(1);}
console.log(`Photos : ${RECIPES.length} recettes, toutes avec une photo.`);
