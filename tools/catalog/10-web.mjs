// Lot 10 — recettes de sites envoyées par Jessie. Étapes réécrites.
export const addedBy='Jessie'; // recettes envoyées par Jessie → « J’aime » de Jessie
export const ingredients={
  mirin:['Mirin','condiments','cs'],furikake:['Furikake','epicerie','cc'],
};
export default [
 {id:'enoki-laques-soja',title:'Enoki laqués à la sauce soja',photo:'img/enoki-laques-soja.jpg',time:15,cuisine:'Japonaise',serves:1,
  src:'https://ricesprinkles.com/recipe/soy-glazed-enoki-mushroom/',
  desc:'Une botte d’enoki coupée en « steaks » plats, saisie bien dorée puis nappée d’une sauce soja-mirin qui épaissit en laque. À servir sur un bol de riz avec furikake et ciboule. Prêt en 15 minutes.',
  note:'Recette de ricesprinkles, pour 1 personne (1 botte d’enoki ≈ 150 g) : l’app ajuste les quantités selon les portions. La source utilise de la sauce soja foncée (dark soy), plus épaisse et moins salée : avec de la sauce soja classique, la couleur sera plus claire et ce sera un peu plus salé. Mesures converties : ½ tasse d’eau ≈ 120 ml.',
  ing:[['=enoki',150],['=huile',1],['=soja',1],['=mirin',1],['=sucre',1],['=maizena',0.33,'cs'],['=riz',80],['=furikake',1],['=oignon_nouveau',1]],
  steps:[
   ['Mélangez dans un bol la sauce soja, le mirin, le sucre, la fécule et 120 ml d’eau jusqu’à ce qu’il n’y ait plus de grumeaux. Lancez le riz si vous en servez.'],
   ['Coupez les enoki juste au-dessus de la base compacte et jetez-la. Recoupez le bouquet dans l’épaisseur pour obtenir 2 ou 3 « steaks » plats qui tiennent ensemble.'],
   ['Chauffez l’huile dans une poêle à feu moyen-vif. Posez les enoki à plat sans les bouger jusqu’à ce que le dessous soit bien doré.',180],
   ['Retournez-les délicatement et dorez l’autre face.',180],
   ['Baissez à feu moyen, versez la sauce et laissez-la épaissir en arrosant les champignons à la cuillère pour bien les laquer.',120],
   ['Servez sur le riz, parsemé de furikake et d’oignon nouveau ciselé.']]},
];
