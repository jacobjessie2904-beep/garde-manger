// Données de départ.
// ⚠️ Les recettes ci-dessous sont des EXEMPLES pour tester l'app : elles seront remplacées
// par les recettes envoyées par Jessie (liens), restituées en fiches structurées.
const U='https://images.unsplash.com/';
const ph=id=>`${U}${id}?auto=format&fit=crop&w=800&q=70`;

// Rayon → où on l'achète. « lf » = La Fourche (sec, conserves, longue conservation), « mag » = magasin (frais).
export const AISLES={
  legumes:{n:'Fruits & légumes',shop:'mag',place:'frigo'},
  frais:{n:'Produits frais',shop:'mag',place:'frigo'},
  epicerie:{n:'Épicerie',shop:'lf',place:'placard'},
  conserves:{n:'Conserves & bocaux',shop:'lf',place:'placard'},
  condiments:{n:'Condiments & épices',shop:'lf',place:'placard'},
  surgeles:{n:'Surgelés',shop:'mag',place:'congelo'},
  maison:{n:'Maison & hygiène',shop:'lf',place:'placard'},
};
export const PLACES={frigo:'Frigo',placard:'Placard',congelo:'Congélo',restes:'Restes'};
export const SHOPS={lf:'La Fourche',mag:'Magasin'};

// Ingrédients connus : clé → nom, rayon, unité par défaut. Sert à relier recettes ↔ stock ↔ liste.
export const ING={
  tofu:['Tofu ferme','frais','g'],soba:['Nouilles soba','epicerie','g'],brocoli:['Brocoli','legumes','pc'],poivron:['Poivron rouge','legumes','pc'],
  soja:['Sauce soja','condiments','cs'],gingembre:['Gingembre frais','legumes','cm'],ail:['Ail','legumes','gousse'],sesame:['Graines de sésame','epicerie','cs'],
  pates:['Pâtes complètes','epicerie','g'],pesto_rouge:['Pesto rouge','conserves','pot'],epinards:['Pousses d’épinards','legumes','g'],parmesan:['Parmesan','frais','g'],
  oeufs:['Œufs','frais','pc'],salade:['Salade','legumes','pc'],pain:['Pain complet','frais','pc'],herbes:['Herbes fraîches','legumes','botte'],
  lentilles_corail:['Lentilles corail','epicerie','g'],lait_coco:['Lait de coco','conserves','boîte'],tomates_pelees:['Tomates pelées','conserves','boîte'],oignon:['Oignon','legumes','pc'],
  curry:['Pâte de curry','condiments','cs'],riz:['Riz basmati','epicerie','g'],coriandre:['Coriandre','legumes','botte'],citron_vert:['Citron vert','legumes','pc'],
  haricots_rouges:['Haricots rouges','conserves','boîte'],mais:['Maïs','conserves','boîte'],cumin:['Cumin','condiments','cc'],paprika:['Paprika fumé','condiments','cc'],
  feta:['Feta','frais','g'],pois_chiches:['Pois chiches','conserves','boîte'],courgette:['Courgette','legumes','pc'],huile:['Huile d’olive','condiments','cs'],
  carotte:['Carotte','legumes','pc'],concombre:['Concombre','legumes','pc'],gochujang:['Gochujang','condiments','cs'],
};

export const RECIPES=[
 {id:'wok',title:'Wok de tofu, soba & brocoli',photo:ph('photo-1619683548293-c74defe8d5d2'),time:25,cuisine:'Asiatique',serves:3,sample:true,
  desc:'Tofu croustillant, nouilles soba et brocoli sautés, sauce soja-gingembre.',
  ing:[['tofu',300],['soba',200],['brocoli',2],['poivron',1],['soja',3],['gingembre',3],['ail',2],['sesame',1]],
  steps:[{t:'Pressez le tofu dans un torchon propre, puis coupez-le en cubes.',ing:['tofu']},
   {t:'Portez une grande casserole d’eau à ébullition pour les soba.'},
   {t:'Faites dorer le tofu dans une poêle bien chaude avec un filet d’huile. Ne remuez pas les 3 premières minutes.',timer:480,ing:['tofu']},
   {t:'Plongez les soba dans l’eau bouillante, puis rincez-les à l’eau froide.',timer:240,ing:['soba']},
   {t:'Sautez le brocoli en fleurettes et le poivron en lanières à feu vif.',timer:180,ing:['brocoli','poivron']},
   {t:'Ajoutez ail et gingembre râpés, la sauce soja, le tofu et les nouilles. Mélangez 1 minute, parsemez de sésame.',ing:['ail','gingembre','soja','sesame']}]},
 {id:'pesto',title:'Pâtes au pesto rouge & épinards',photo:ph('photo-1612966893103-790e549a2ab1'),time:20,cuisine:'Italienne',serves:3,sample:true,
  desc:'Pâtes complètes, pesto de tomates séchées et pousses d’épinards.',
  ing:[['pates',300],['pesto_rouge',1],['epinards',100],['parmesan',40]],
  steps:[{t:'Faites cuire les pâtes dans une grande quantité d’eau salée.',timer:600,ing:['pates']},
   {t:'Égouttez en gardant un petit verre d’eau de cuisson.'},
   {t:'Mélangez les pâtes avec le pesto, les épinards et un peu d’eau de cuisson jusqu’à ce que les épinards tombent. Servez avec le parmesan.',ing:['pesto_rouge','epinards','parmesan']}]},
 {id:'omelette',title:'Omelette aux herbes & salade',photo:ph('photo-1668283653825-37b80f055b05'),time:15,cuisine:'Française',serves:3,sample:true,
  desc:'Omelette baveuse aux herbes, salade croquante et pain complet.',
  ing:[['oeufs',6],['herbes',1],['salade',1],['pain',1]],
  steps:[{t:'Lavez et essorez la salade. Préparez une vinaigrette simple.',ing:['salade']},
   {t:'Battez les œufs avec les herbes ciselées, salez, poivrez.',ing:['oeufs','herbes']},
   {t:'Faites cuire l’omelette à feu moyen, en ramenant les bords vers le centre. Gardez-la baveuse.',timer:240}]},
 {id:'dal',title:'Dal de lentilles corail au lait de coco',photo:ph('photo-1612257416648-ee7a6c533b4f'),time:35,cuisine:'Indienne',serves:3,sample:true,
  desc:'Lentilles corail fondantes, tomate, épices douces et lait de coco.',
  ing:[['lentilles_corail',250],['lait_coco',1],['tomates_pelees',1],['oignon',1],['ail',2],['gingembre',3],['curry',2],['riz',200],['coriandre',1]],
  steps:[{t:'Émincez l’oignon et faites-le revenir doucement dans un filet d’huile.',timer:300,ing:['oignon']},
   {t:'Ajoutez l’ail, le gingembre et la pâte de curry. Faites revenir 1 minute.',timer:60,ing:['ail','gingembre','curry']},
   {t:'Ajoutez les lentilles rincées, les tomates, le lait de coco et 40 cl d’eau. Laissez mijoter en remuant de temps en temps.',timer:1200,ing:['lentilles_corail','tomates_pelees','lait_coco']},
   {t:'Pendant ce temps, faites cuire le riz.',ing:['riz']},
   {t:'Servez parsemé de coriandre.',ing:['coriandre']}]},
 {id:'chili',title:'Chili sin carne',photo:ph('photo-1666819632298-fe15dc7d4c34'),time:45,cuisine:'Mexicaine',serves:3,sample:true,
  desc:'Haricots rouges, maïs, tomates et épices fumées. Encore meilleur le lendemain.',
  ing:[['haricots_rouges',2],['mais',1],['tomates_pelees',1],['oignon',1],['poivron',1],['cumin',2],['paprika',1],['riz',200]],
  steps:[{t:'Faites revenir l’oignon et le poivron coupés en dés.',timer:420,ing:['oignon','poivron']},
   {t:'Ajoutez cumin et paprika, mélangez 30 secondes.',ing:['cumin','paprika']},
   {t:'Ajoutez tomates, haricots et maïs égouttés. Laissez mijoter à couvert.',timer:1500,ing:['tomates_pelees','haricots_rouges','mais']},
   {t:'Servez avec le riz.',ing:['riz']}]},
 {id:'shak',title:'Shakshuka aux poivrons & feta',photo:ph('photo-1590412200988-a436970781fa'),time:25,cuisine:'Maghreb',serves:3,sample:true,
  desc:'Œufs pochés dans une sauce tomate-poivron au cumin, feta émiettée.',
  ing:[['oeufs',6],['tomates_pelees',2],['poivron',2],['oignon',1],['cumin',1],['feta',100],['pain',1]],
  steps:[{t:'Faites revenir oignon et poivrons émincés.',timer:480,ing:['oignon','poivron']},
   {t:'Ajoutez le cumin et les tomates, laissez réduire.',timer:600,ing:['cumin','tomates_pelees']},
   {t:'Creusez 6 puits, cassez-y les œufs, couvrez et laissez cuire jusqu’à ce que les blancs soient pris.',timer:420,ing:['oeufs']},
   {t:'Émiettez la feta et servez avec le pain.',ing:['feta','pain']}]},
 {id:'bibimbap',title:'Bibimbap au tofu',photo:ph('photo-1600289031464-74d374b64991'),time:35,cuisine:'Coréenne',serves:3,sample:true,
  desc:'Bol de riz, légumes sautés, tofu doré, œuf et sauce gochujang.',
  ing:[['riz',250],['tofu',200],['carotte',2],['courgette',1],['epinards',100],['oeufs',3],['gochujang',2],['sesame',1]],
  steps:[{t:'Faites cuire le riz.',timer:720,ing:['riz']},
   {t:'Sautez séparément carottes et courgette en bâtonnets, puis les épinards.',timer:420,ing:['carotte','courgette','epinards']},
   {t:'Faites dorer le tofu en tranches.',timer:360,ing:['tofu']},
   {t:'Faites cuire les œufs au plat. Composez les bols et ajoutez gochujang et sésame.',timer:180,ing:['oeufs','gochujang','sesame']}]},
 {id:'buddha',title:'Buddha bowl pois chiches rôtis',photo:ph('photo-1505576633757-0ac1084af824'),time:30,cuisine:'Méditerranéenne',serves:3,sample:true,
  desc:'Pois chiches rôtis au paprika, légumes croquants, riz et feta.',
  ing:[['pois_chiches',2],['paprika',1],['riz',200],['concombre',1],['carotte',2],['feta',100],['citron_vert',1],['huile',2]],
  steps:[{t:'Préchauffez le four à 200 °C. Égouttez et séchez les pois chiches.',ing:['pois_chiches']},
   {t:'Enrobez-les d’huile et de paprika et faites-les rôtir.',timer:1200,ing:['huile','paprika']},
   {t:'Faites cuire le riz. Taillez concombre et carottes.',ing:['riz','concombre','carotte']},
   {t:'Composez les bols, ajoutez la feta et un trait de citron vert.',ing:['feta','citron_vert']}]},
];

// Photos d'exemple supplémentaires (Unsplash, licence libre) pour les recettes ajoutées plus tard.
export const PHOTO_BANK={curry:ph('photo-1587040690786-b091531837a2'),risotto:ph('photo-1712407881629-a8ca82a3c64f'),gyoza:ph('photo-1684866907269-2248f7334a09'),ramen:ph('photo-1612927601601-6638404737ce'),nouilles:ph('photo-1679279726940-be5ce80c632c'),gratin:ph('photo-1671022312142-d2de87bc4cc7'),padsee:ph('photo-1672842035316-d21a9a5614d1'),welcome:ph('photo-1631021967410-02c235efd7fc')};

// Produits courants pour démarrer le stock (cochés à la main au premier lancement).
export const COMMON=['tofu','oeufs','pates','riz','lentilles_corail','pois_chiches','haricots_rouges','tomates_pelees','lait_coco','mais','soja','curry','cumin','paprika','huile','sesame','oignon','ail','gingembre','carotte','courgette','poivron','brocoli','epinards','salade','feta','parmesan','pain','citron_vert','herbes','coriandre','concombre','soba','pesto_rouge','gochujang'];
