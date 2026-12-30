// Lot 13 — les 6 sauces chinoises du guide « 6 Essential Chinese Sauces » de Tiny Leaf by Victoria (PDF envoyé par Jessie).
// Quantités d'après le guide, étapes réécrites. Photos tirées du guide.
export const addedBy='Jessie'; // recettes envoyées par Jessie → « J’aime » de Jessie
export const ingredients={
  huile_neutre:['Huile neutre (arachide ou tournesol)','condiments','cs'],
  piment_poudre:['Piment en poudre','condiments','cc'],
  cinq_epices:['Cinq-épices chinois','condiments','cc'],
  vinaigre_noir:['Vinaigre noir chinois (Chinkiang)','condiments','cs'],
  soja_foncee:['Sauce soja foncée (dark soy)','condiments','cs'],
  huile_sichuan:['Huile de poivre du Sichuan','condiments','cc'],
  poivre_sichuan:['Poivre du Sichuan en grains','condiments','pincée'],
  piments_seches:['Piments séchés','epicerie','pc'],
  doubanjiang:['Doubanjiang de Pixian (pâte de fèves pimentée)','condiments','cs'],
  douchi:['Douchi (haricots noirs fermentés)','condiments','cc'],
  tianmianjiang:['Tianmianjiang (sauce sucrée de soja fermenté)','condiments','cc'],
};
const SRC=null;
const BY='D’après le guide « 6 Essential Chinese Sauces » de Tiny Leaf by Victoria (tinyleafbyvictoria).';
const OIL='Huile neutre ou d’arachide uniquement : l’huile d’olive ou de coco a trop de goût.';
const GARLIC='Écrasez l’ail du plat du couteau puis hachez-le finement : râpé, il devient trop piquant.';
export default [
 {id:'sauce-huile-ciboule-gingembre',title:'Huile parfumée oignon nouveau & gingembre',photo:'img/sauce-oil-ciboule-gingembre.jpg',time:5,cuisine:'Sauce',serves:3,side:true,src:SRC,
  desc:'La sauce cantonaise la plus simple : de l’huile très chaude versée sur du gingembre et de l’oignon nouveau hachés. Trois ingrédients, 5 minutes, et un riz blanc, des nouilles ou des légumes vapeur deviennent irrésistibles.',
  note:BY+' '+OIL+' Hachez le gingembre au couteau, ne le râpez pas. Le test : l’huile est prête quand un morceau d’oignon y grésille aussitôt ; si la sauce sent encore le cru, l’huile n’était pas assez chaude. Astuce : assaisonnez d’abord la base (un filet d’huile de sésame et une pincée de sel sur le riz, un trait de soja sur les légumes).',
  ing:[['=gingembre',4],['=oignon_nouveau',2],['=huile_neutre',5]],
  steps:[['Hachez finement le gingembre et l’oignon nouveau (environ 2 c. à soupe et 3 c. à soupe) et mettez-les dans un petit bol résistant à la chaleur.'],
   ['Chauffez l’huile dans une petite casserole à feu moyen-vif jusqu’à ce qu’elle soit très chaude.',120],
   ['Versez-la d’un coup sur les aromates : ça doit grésiller. Mélangez : l’odeur devient douce et parfumée, l’oignon reste vert.'],
   ['Versez sur un plat simple : riz nature, nouilles, légumes ou tofu.']]},

 {id:'sauce-vinaigre-noir',title:'Sauce au vinaigre noir pour plats froids',photo:'img/sauce-vinaigre-noir.jpg',time:10,cuisine:'Sauce',serves:3,side:true,src:SRC,
  desc:'Un assaisonnement fumé, acidulé et légèrement sucré au vinaigre noir chinois, à l’ail et au cinq-épices, réveillé à l’huile chaude. Pour des champignons blanchis froids, du concombre, des nouilles froides ou des légumes croquants.',
  note:BY+' '+GARLIC+' Ni balsamique, ni vinaigre de riz : il faut du vinaigre noir chinois (épicerie asiatique, se garde des mois). Pressez bien les légumes avant d’assaisonner (concombre salé-sucré puis pressé), sinon la sauce se dilue. Préparée quelques heures à l’avance et gardée au frais, elle est encore meilleure.',
  ing:[['=huile_neutre',2],['=ail',3],['=piment_poudre',0.5],['=cinq_epices',0.5],['=poivre_blanc',0.25],['=soja',2],['=vinaigre_noir',2],['=sucre',1],['=sauce_huitre_vege',0.33],['=huile_sesame',0.5],['=coriandre',0.25]],
  steps:[['Hachez finement l’ail (environ 1 c. à soupe) et mettez-le dans un bol résistant à la chaleur avec le piment en poudre, le cinq-épices et le poivre blanc.'],
   ['Chauffez l’huile jusqu’à ce qu’elle soit très chaude et versez-la sur les épices pour les torréfier et adoucir l’ail.',90],
   ['Ajoutez la sauce soja, le vinaigre noir, le sucre et la sauce végétarienne façon huître, puis quelques gouttes d’huile de sésame sans en abuser.'],
   ['Goûtez et équilibrez : salé, acidulé, un peu sucré et parfumé. Versez sur votre plat froid et finissez avec de la coriandre fraîche.']]},

 {id:'sauce-sesame-sichuan',title:'Sauce sésame au poivre du Sichuan (pour nouilles)',photo:'img/sauce-sesame-sichuan.jpg',time:10,cuisine:'Sauce',serves:3,side:true,src:SRC,
  desc:'Crémeuse, pimentée et légèrement anesthésiante : purée de sésame, sauces soja, vinaigre noir et quelques gouttes d’huile de poivre du Sichuan sur des aromates grésillés. À servir sur des nouilles froides avec concombre et cacahuètes grillées.',
  note:BY+' '+GARLIC+' Délayez bien la purée de sésame (ou le tahini) dans l’eau avant de l’ajouter, sinon la sauce fait des grumeaux. L’huile de poivre du Sichuan est très puissante : commencez par quelques gouttes et augmentez petit à petit.',
  ing:[['=huile_neutre',2],['=sesame',1],['=oignon_nouveau',1],['=ail',3],['=piment_flocons',3],['=tahini',1],['=soja',2],['=soja_foncee',1],['=vinaigre_noir',2],['=sauce_huitre_vege',1],['=sucre',3],['=huile_sichuan',0.33]],
  steps:[['Délayez la purée de sésame avec 2 à 3 c. à soupe d’eau jusqu’à ce qu’elle soit lisse.'],
   ['Dans un bol résistant à la chaleur, réunissez l’oignon nouveau et l’ail hachés finement, les flocons de piment et les graines de sésame.'],
   ['Chauffez l’huile jusqu’à ce qu’elle soit très chaude et versez-la sur les aromates : ça doit grésiller.',90],
   ['Ajoutez les deux sauces soja, le vinaigre noir, la sauce végétarienne façon huître, le sucre et la purée de sésame délayée. Mélangez.'],
   ['Finissez avec l’huile de poivre du Sichuan, goûtez et ajustez.']]},

 {id:'sauce-cumin',title:'Sauce au cumin façon barbecue du Xinjiang',photo:'img/sauce-cumin.jpg',time:10,cuisine:'Sauce',serves:3,side:true,src:SRC,
  desc:'Fumée, profonde et très savoureuse : ail, cumin et sésame torréfiés à l’huile chaude, puis soja et sauce végétarienne. Parfaite sur du tofu croustillant, du seitan, du tempeh, des champignons ou du chou-fleur, avec beaucoup de riz.',
  note:BY+' Ajoutez la sauce en fin de cuisson et à feu doux : avec le sucre et le soja, elle brûle vite. Le sucre n’est pas là pour sucrer mais pour arrondir le cumin, ne le supprimez pas. Si elle est amère, mettez moins de cumin. Astuce de Victoria : enrobez le tofu de fécule et faites-le frire bien croustillant avant de l’enrober de sauce.',
  ing:[['=ail',3],['=cumin',3],['=sesame',1],['=huile_neutre',2],['=soja',2],['=sauce_huitre_vege',1],['=sucre',1.5],['=oignon_nouveau',1],['=piment_poudre',0.5]],
  steps:[['Hachez finement l’ail (environ 1 c. à soupe) et mettez-le dans un petit bol résistant à la chaleur avec le cumin moulu et le sésame.'],
   ['Chauffez l’huile jusqu’à ce qu’elle soit très chaude et versez-la sur l’ail et le cumin.',90],
   ['Ajoutez la sauce soja, la sauce végétarienne façon huître, le sucre et 2 à 4 c. à soupe d’eau, et mélangez bien. Goûtez, et ajoutez du piment si vous aimez.'],
   ['Versez la sauce sur votre plat en toute fin de cuisson, feu baissé, et parsemez d’oignon nouveau.']]},

 {id:'sauce-braisage',title:'Sauce à braiser passe-partout',photo:'img/sauce-braisage.jpg',time:15,cuisine:'Sauce',serves:3,side:true,src:SRC,
  desc:'La sauce de la cuisine familiale chinoise : sauces soja claire et foncée, sauce végétarienne façon huître, une pointe de sucre et de poivre blanc. On saisit tofu, seitan, radis daikon, pommes de terre ou pleurotes, puis on laisse mijoter dedans jusqu’à ce qu’ils soient imprégnés.',
  note:BY+' Mijotez à feu moyen, pas fort, et assez longtemps pour que la saveur pénètre. Salez à la fin seulement : la sauce semble douce au début, mais elle se concentre en réduisant. Vous pouvez faire revenir d’abord oignon nouveau, poireau, ail, gingembre ou épices. Mesure convertie : ¾ de tasse d’eau ≈ 180 ml.',
  ing:[['=soja',2.5],['=soja_foncee',1],['=sucre',1],['=sauce_huitre_vege',1],['=huile_sesame',1],['=poivre_blanc',0.25],['=oignon_nouveau',2],['=ail',2],['=gingembre',2]],
  steps:[['Mélangez les sauces soja, le sucre, la sauce végétarienne façon huître, l’huile de sésame, le poivre blanc et 180 ml d’eau.'],
   ['Faites bien dorer votre ingrédient principal (tofu, champignons, pommes de terre…) à la poêle avec les aromates de votre choix.'],
   ['Versez la sauce et laissez mijoter à feu moyen jusqu’à ce que le plat soit bien imprégné.',540],
   ['Goûtez : pour une sauce plus corsée, montez le feu et faites réduire jusqu’au goût voulu. Servez sur du riz blanc.']]},

 {id:'sauce-dry-pot',title:'Sauce « dry pot » aux fèves fermentées',photo:'img/sauce-dry-pot.jpg',time:15,cuisine:'Sauce',serves:2,side:true,src:SRC,
  desc:'La sauce sichuanaise du « marmite sèche » : poivre du Sichuan, piments séchés, haricots noirs fermentés et doubanjiang frits jusqu’à ce que l’huile rougisse, avec une touche de sauce sucrée. Pour du seitan, du chou-fleur, des pommes de terre en lamelles ou des pleurotes du panicaut.',
  note:BY+' Prenez du doubanjiang de Pixian, et hachez-le avant (sinon il reste des morceaux de peau de piment). Faites-le frire 1 à 2 minutes, jusqu’à ce que l’huile devienne rouge : c’est le signal. Doubanjiang, douchi et tianmianjiang sont déjà salés : goûtez avant d’ajouter de la sauce soja. Vin de cuisine chinois : Shaoxing, Huadiao ou autre.',
  ing:[['=huile_neutre',2],['=poivre_sichuan',1],['=piments_seches',2],['=douchi',1],['=doubanjiang',1],['=tianmianjiang',1],['=gingembre',2],['=ail',3],['=vin_huadiao',5],['=soja',0.5],['=sucre',1]],
  steps:[['Saisissez d’abord votre ingrédient principal et réservez-le. Hachez le doubanjiang, le gingembre et l’ail ; déchirez les piments séchés.'],
   ['Chauffez l’huile à feu vif dans la poêle. Ajoutez une dizaine de grains de poivre du Sichuan et les piments, puis le douchi et le doubanjiang, et faites frire jusqu’à ce que l’huile devienne rouge et parfumée.',90],
   ['Ajoutez le tianmianjiang puis aussitôt l’ingrédient réservé, et enrobez bien.'],
   ['Ajoutez le gingembre et l’ail.',60],
   ['Versez le vin de cuisine et un peu de sauce soja selon le goût, laissez cuire encore, puis mélangez le sucre.',60]]},
];
