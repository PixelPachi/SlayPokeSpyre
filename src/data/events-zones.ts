import { eventCards } from './signatures';
// Événements mystères propres à une zone : chacun ne peut apparaître que dans sa zone,
// avec la même chance que les autres événements « Pokémon ».
import type { Run } from '../core/run';
import { cardDef } from './cards';
import { copyId } from './copies';
import { relicDef } from './relics';
import { BERRY_DEFS } from './berries';
import type { GameEvent } from './events';

const poke = (dex: number) => `sprites/pokemon/front/${dex}.png`;
const hurt = (r: Run, n: number) => { r.hp = Math.max(1, r.hp - n); };
const gainMax = (r: Run, n: number) => { r.maxHp += n; r.hp += n; };
const loseMax = (r: Run, n: number) => { r.maxHp = Math.max(1, r.maxHp - n); r.hp = Math.min(r.hp, r.maxHp); };
const pct = (r: Run, p: number) => Math.max(1, Math.round(r.maxHp * p));
const giveRelic = (r: Run): string => {
  const id = r.rollRelics(1)[0];
  if (!id) { r.money += 75; return 'aucun objet… mais 75 ₽'; }
  r.addRelic(id);
  return relicDef(id).name;
};
const giveBerry = (r: Run): string => { const id = r.rollBerry(); r.giveBerry(id); return BERRY_DEFS[id].name; };
const giveCard = (r: Run, kind: 'combat' | 'elite' | 'boss', upgraded = false): string => {
  const id = eventCards(r, kind)[0];
  r.addCard(id, upgraded);
  return `${cardDef(id).name}${upgraded ? '+' : ''}`;
};
const curse = (r: Run, id: string): string => { r.addCard(id); return cardDef(id).name; };
const upgradeRandom = (r: Run, n: number): string => {
  const pool = r.deck.filter((c) => !c.upgraded);
  const names: string[] = [];
  for (let i = 0; i < n && pool.length; i++) {
    const c = pool.splice(r.rng.int(0, pool.length - 1), 1)[0];
    r.upgradeCard(c.uid);
    names.push(cardDef(c.defId).name);
  }
  return names.length ? names.join(', ') : 'aucune carte';
};

export const ZONE_EVENTS: GameEvent[] = [
  // ——— Acte 1 ———
  {
    id: 'zone-pikachu-jade', zone: 'foret-de-jade', title: 'Le Pikachu de la Forêt de Jade', image: poke(25),
    text: 'Des étincelles crépitent dans un buisson de ronces : un Pikachu s’y est pris la queue. Il te regarde, les joues chargées d’électricité, sans savoir s’il doit avoir peur.',
    choices: [
      { label: 'Le libérer à mains nues', detail: '−6 PV, puis une carte de dominant au hasard', apply: (r) => { hurt(r, 6); return `Une décharge te traverse… mais Pikachu, reconnaissant, te montre un secret de la forêt : ${giveCard(r, 'elite')} !`; } },
      { label: 'Lui tendre une baie', detail: 'Gagne 2 baies', apply: (r) => `Il grignote ta baie et revient avec ses amis… et leurs trouvailles : ${giveBerry(r)} et ${giveBerry(r)}.` },
      { label: 'Le défier', detail: 'Duel : carte rare et ₽ si tu gagnes', apply: () => ({ fight: 'pikachu', text: 'Pikachu se libère d’un coup sec, les joues en feu : « Pika ! »', power: 1.3 }) },
    ],
  },
  {
    id: 'zone-canarticho-chenes', zone: 'bois-aux-chenes', title: 'Le Canarticho fugueur', image: poke(83),
    text: 'Un Canarticho file entre les grands chênes, son poireau sous l’aile. Au loin, un apprenti charbonnier l’appelle en vain. Le bois est si épais qu’on s’y perd en trois pas.',
    choices: [
      { label: 'Le ramener au charbonnier', detail: '−8 PV (tu te perds un peu), puis améliore 2 cartes au hasard', apply: (r) => { hurt(r, 8); return `Après une longue course, le charbonnier te remercie avec un Charbon brûlant pour forger tes techniques : ${upgradeRandom(r, 2)}.`; } },
      { label: 'Lui acheter son poireau', detail: '−50 ₽, +6 PV max', available: (r) => r.money >= 50, apply: (r) => { r.money -= 50; gainMax(r, 6); return 'Le poireau est étonnamment nourrissant. +6 PV max.'; } },
      { label: 'Le laisser filer', detail: 'Rien ne se passe', apply: () => 'Canarticho disparaît entre les arbres en cancanant.' },
    ],
  },
  {
    id: 'zone-balignon-clematis', zone: 'bois-clematis', title: 'Le cercle de Balignon', image: poke(285),
    text: 'Au cœur du Bois Clématis, des Balignon dorment en cercle parfait. Des spores dorées flottent au-dessus d’eux, et une odeur sucrée te monte à la tête.',
    choices: [
      { label: 'Respirer les spores', detail: '50 % : récupère 40 % de tes PV — sinon une Torpeur rejoint ton deck', apply: (r) => (r.rng.next() < 0.5 ? `Une douce chaleur t’envahit. +${r.heal(pct(r, 0.4))} PV.` : `Tes paupières deviennent lourdes… ${curse(r, 'torpeur')} rejoint ton deck.`) },
      { label: 'Cueillir des champignons', detail: 'Gagne 60 ₽', apply: (r) => { r.money += 60; return 'Un marchand de Mérouville en paierait bien 60 ₽. Tu les empoches.'; } },
      { label: 'Repartir sur la pointe des pieds', detail: 'Retire une carte de ton deck', apply: () => ({ pick: 'retirer', text: 'Dans le silence de la forêt, tu fais le tri. Quelle carte laisser derrière toi ?' }) },
    ],
  },
  {
    id: 'zone-chateau-vestigion', zone: 'foret-de-vestigion', title: 'Le Vieux Château', image: poke(479),
    text: 'À la lisière de la forêt se dresse un manoir abandonné. Dans une pièce poussiéreuse, une vieille télévision s’allume toute seule. Un rire électrique résonne : Motisma.',
    choices: [
      { label: 'Fouiller le manoir', detail: 'Gagne un objet tenu, mais une Mauvais Œil rejoint ton deck', apply: (r) => `Tu trouves ${giveRelic(r)} dans une armoire… et quelque chose te suit désormais : ${curse(r, 'mauvais-oeil')}.` },
      { label: 'Regarder la télévision', detail: 'Transforme une carte de ton deck en une carte améliorée', apply: () => ({ pick: 'transformer', text: 'L’écran grésille et une de tes techniques change de forme. Laquelle ?', upgraded: true }) },
      { label: 'S’enfuir', detail: 'Rien ne se passe', apply: () => 'Tu claques la porte. Le rire de Motisma te poursuit jusqu’au sentier.' },
    ],
  },
  {
    id: 'zone-manternel-empoigne', zone: 'foret-d-empoigne', title: 'Le couturier de la Forêt d’Empoigne', image: poke(542),
    text: 'Un Manternel coud des feuilles avec un fil de soie, assis sous un arbre géant. Il fabrique de petits habits pour les Larveyette de la forêt et te jauge du regard.',
    choices: [
      { label: 'Lui confier une technique', detail: 'Enchante une carte de ton deck', apply: () => ({ pick: 'enchanter', text: 'Manternel brode un motif de feuilles sur une de tes techniques. Laquelle ?' }) },
      { label: 'Commander une cape de feuilles', detail: '−40 ₽, +8 PV max', available: (r) => r.money >= 40, apply: (r) => { r.money -= 40; gainMax(r, 8); return 'La cape est chaude et légère. +8 PV max.'; } },
      { label: 'L’aider à coudre', detail: 'Récupère 15 % de tes PV et gagne une baie', apply: (r) => `Le calme de la forêt te repose. +${r.heal(pct(r, 0.15))} PV, et Manternel t’offre ${giveBerry(r)}.` },
    ],
  },
  {
    id: 'zone-fresque-ruines', zone: 'ruines-alpha', title: 'La fresque de Kabuto', image: poke(140),
    text: 'Une dalle des Ruines Alpha coulisse et révèle une fresque : un Kabuto taillé dans la pierre, en mille morceaux mélangés. Les Zarbi tournent autour en silence, comme s’ils attendaient.',
    choices: [
      { label: 'Reconstituer la fresque', detail: '−10 PV (des heures de travail), puis une carte de gardien au hasard', apply: (r) => { hurt(r, 10); return `La dernière pièce s’enclenche et un savoir antique t’est révélé : ${giveCard(r, 'boss')} !`; } },
      { label: 'Emporter un fragment', detail: 'Gagne 100 ₽, mais une Poisse rejoint ton deck', apply: (r) => { r.money += 100; return `Un collectionneur paierait 100 ₽… mais les Zarbi n’ont pas aimé : ${curse(r, 'poisse')}.`; } },
      { label: 'Méditer devant la fresque', detail: 'Améliore une carte de ton deck', apply: () => ({ pick: 'ameliorer', text: 'Les symboles anciens éclairent une de tes techniques. Laquelle ?' }) },
    ],
  },
  {
    id: 'zone-ossatueur-lavanville', zone: 'tour-lavanville', title: 'Le fantôme de la mère Ossatueur', image: poke(105),
    text: 'Au dernier étage de la Tour Pokémon, une silhouette blanche bloque l’escalier. Une voix murmure : « Pars… ». C’est l’esprit d’une mère Ossatueur, qui veille encore sur son petit.',
    choices: [
      { label: 'Prier pour elle', detail: 'Retire une malédiction ou une carte de ton deck, et récupère 15 % de tes PV', apply: (r) => { r.heal(pct(r, 0.15)); return { pick: 'retirer', text: 'L’esprit s’apaise et emporte avec lui un poids que tu portais. Quelle carte retirer ?' }; } },
      { label: 'Lui promettre de protéger son petit', detail: '+10 PV max, mais −10 PV', apply: (r) => { gainMax(r, 10); hurt(r, 10); return 'Un froid glacial te traverse, puis une force nouvelle. +10 PV max.'; } },
      { label: 'Forcer le passage', detail: 'Duel : carte rare, ₽ et objet tenu', apply: () => ({ fight: 'ossatueur', text: 'L’esprit prend forme : Ossatueur brandit son os en hurlant !', power: 1.2, relic: true }) },
    ],
  },
  {
    id: 'zone-prismillon-neuvartault', zone: 'foret-de-neuvartault', title: 'Le nuage de Prismillon', image: 'sprites/pokemon/front/666-fancy.png',
    text: 'Une clairière de Neuvartault s’illumine : des dizaines de Prismillon venus de tous les pays s’y posent, chacun avec un motif différent. Leurs ailes répandent une poudre scintillante.',
    choices: [
      { label: 'Respirer la poudre', detail: 'Récupère 25 % de tes PV', apply: (r) => `La poudre a un parfum de fleurs du monde entier. +${r.heal(pct(r, 0.25))} PV.` },
      { label: 'Suivre leurs motifs', detail: 'Améliore 2 cartes au hasard, mais −8 PV', apply: (r) => { hurt(r, 8); return `Tu cours derrière eux à travers les ronces. ${upgradeRandom(r, 2)} sont améliorées.`; } },
      { label: 'Explorer la clairière', detail: 'Duel : carte rare, ₽ et objet tenu', apply: () => ({ fight: 'pandarbare', text: 'Un Pandarbare qui gardait la clairière te barre la route !', power: 1, relic: true }) },
    ],
  },
  {
    id: 'zone-trou-taupiqueur', zone: 'grotte-taupiqueur', title: 'Le trou sans fond', image: poke(50),
    text: 'Le sol de la galerie est criblé de trous. De l’un d’eux sort une petite tête marron… puis une autre, puis une autre. Une odeur de terre fraîche monte du plus grand.',
    choices: [
      { label: 'Descendre dans le grand trou', detail: 'Gagne un objet tenu, mais −10 PV', apply: (r) => { hurt(r, 10); return `Tu glisses dans le noir et atterris sur un trésor oublié : ${giveRelic(r)}.`; } },
      { label: 'Nourrir les Taupiqueur', detail: 'Gagne une baie', apply: (r) => `Ravis, ils te rapportent une baie enterrée : ${giveBerry(r)}.` },
      { label: 'Taper sur les têtes', detail: 'Duel contre Triopikeur : carte rare, ₽ et objet tenu', apply: () => ({ fight: 'triopikeur-dominant', text: 'Trois têtes surgissent en même temps, furieuses !', power: 1, relic: true }) },
    ],
  },
  // ——— Acte 2 ———
  {
    id: 'zone-melofee-selenite', zone: 'mont-selenite', title: 'La danse des Mélofée', image: poke(35),
    text: 'Dans une grotte du Mont Sélénite, des Mélofée dansent en cercle autour d’une Pierre Lune qui luit doucement. Ils s’arrêtent net en te voyant.',
    choices: [
      { label: 'Danser avec eux', detail: 'Récupère 30 % de tes PV', apply: (r) => `Tu tournes, tu ris, tu oublies la Tour. +${r.heal(pct(r, 0.3))} PV.` },
      { label: 'Toucher la Pierre Lune', detail: '+8 PV max et améliore une carte au hasard', apply: (r) => { gainMax(r, 8); return `La pierre pulse sous ta main. +8 PV max, et ${upgradeRandom(r, 1)} est améliorée.`; } },
      { label: 'Ramasser les fossiles', detail: 'Gagne un objet tenu, mais −12 PV', apply: (r) => { hurt(r, 12); return `Un éboulement manque de t’écraser, mais tu repars avec ${giveRelic(r)}.`; } },
    ],
  },
  {
    id: 'zone-queues-ramoloss', zone: 'puits-ramoloss', title: 'Les queues coupées', image: poke(79),
    text: 'Au fond du Puits Ramoloss, des sbires en noir coupent les queues des Ramoloss endormis pour les revendre. Les Ramoloss ne semblent même pas s’en rendre compte.',
    choices: [
      { label: 'Chasser les sbires', detail: '−12 PV, puis un objet tenu', apply: (r) => { hurt(r, 12); return `Les sbires détalent en abandonnant leur butin : ${giveRelic(r)}.`; } },
      { label: 'Acheter une queue au marché noir', detail: '−60 ₽, récupère 50 % de tes PV', available: (r) => r.money >= 60, apply: (r) => { r.money -= 60; return `Délicieux… et un peu honteux. +${r.heal(pct(r, 0.5))} PV.`; } },
      { label: 'Réveiller un Ramoloss', detail: 'Duel : carte rare et ₽', apply: () => ({ fight: 'ramoloss', text: 'Ramoloss ouvre un œil… cinq minutes plus tard, il se fâche !', power: 1.3 }) },
    ],
  },
  {
    id: 'zone-sources-chimnee', zone: 'mont-chimnee', title: 'Les sources chaudes de Vermilava', image: poke(324),
    text: 'Un Chartor fume tranquillement près d’une source chaude du Mont Chimnée. L’eau bouillonne, chargée de cendres. Des gâteaux de lave cuisent sur les pierres.',
    choices: [
      { label: 'Se baigner', detail: 'Récupère 35 % de tes PV', apply: (r) => `L’eau brûlante détend tous tes muscles. +${r.heal(pct(r, 0.35))} PV.` },
      { label: 'Goûter un gâteau de lave', detail: '+5 PV max et une baie, mais −6 PV', apply: (r) => { gainMax(r, 5); hurt(r, 6); return `C’est brûlant, mais quelle énergie ! +5 PV max, et tu emportes ${giveBerry(r)}.`; } },
      { label: 'Forger dans la lave', detail: 'Améliore 2 cartes au hasard, mais une Gelure rejoint ton deck (le contrecoup du froid de la nuit)', apply: (r) => `Le magma façonne tes techniques : ${upgradeRandom(r, 2)}. La nuit, le froid te mord : ${curse(r, 'gelure')}.` },
    ],
  },
  {
    id: 'zone-colonne-couronne', zone: 'mont-couronne', title: 'L’écho de la Colonne Lance', image: poke(483),
    text: 'Au détour d’un couloir du Mont Couronné, un vent étrange souffle du sommet. Le temps et l’espace semblent se plier : l’ombre de Dialga passe sur les parois, puis disparaît.',
    choices: [
      { label: 'Suivre l’écho du temps', detail: 'Duplique une carte de ton deck', apply: () => ({ pick: 'dupliquer', text: 'Le temps se replie et une de tes techniques existe soudain en double. Laquelle ?' }) },
      { label: 'Suivre l’écho de l’espace', detail: 'Transforme 2 cartes de ton deck', apply: () => ({ pick: 'transformer', text: 'L’espace se tord autour de tes techniques. Lesquelles changent ?', count: 2 }) },
      { label: 'Rester à l’écart', detail: 'Récupère 20 % de tes PV', apply: (r) => `Tu attends que le vent tombe. +${r.heal(pct(r, 0.2))} PV.` },
    ],
  },
  {
    id: 'zone-electrolithe', zone: 'grotte-electrolithe', title: 'Les pierres flottantes', image: poke(595),
    text: 'Des pierres magnétiques flottent dans la Grotte Électrolithe, reliées par des fils de Statitik. L’air grésille. Une pierre plus grosse que les autres tourne lentement sur elle-même.',
    choices: [
      { label: 'Toucher la grosse pierre', detail: 'Gagne un objet tenu, mais −15 % de tes PV max', apply: (r) => { loseMax(r, Math.round(r.maxHp * 0.15)); return `Une décharge fulgurante ! Mais tu arraches de la pierre : ${giveRelic(r)}.`; } },
      { label: 'Recueillir les fils de Statitik', detail: 'Gagne 2 cartes au hasard', apply: (r) => `Les fils chargés t’inspirent : ${giveCard(r, 'combat')} et ${giveCard(r, 'combat')}.` },
      { label: 'Contourner les pierres', detail: 'Gagne 40 ₽', apply: (r) => { r.money += 40; return 'Prudent, tu trouves 40 ₽ oubliés par un dresseur moins chanceux.'; } },
    ],
  },
  {
    id: 'zone-artikodin-ecume', zone: 'iles-ecume', title: 'La plume glacée', image: poke(144),
    text: 'Au cœur des Îles Écume, un courant glacé t’entraîne vers une caverne. Une plume bleue gît sur la glace, et le souffle d’Artikodin fait geler la mer autour de toi.',
    choices: [
      { label: 'Prendre la plume', detail: '+12 PV max, mais une Gelure rejoint ton deck', apply: (r) => { gainMax(r, 12); return `La plume pulse d’une énergie glacée. +12 PV max… mais le froid ne te quitte plus : ${curse(r, 'gelure')}.`; } },
      { label: 'Plonger dans le courant', detail: 'Retire 2 cartes de ton deck, mais −10 PV', apply: (r) => { hurt(r, 10); return { pick: 'retirer', text: 'Le courant glacé emporte ce dont tu n’as plus besoin. Quelles cartes ?', count: 2 }; } },
      { label: 'Surfer sur un Lokhlass', detail: 'Récupère 25 % de tes PV et gagne une baie', apply: (r) => `Un Lokhlass te ramène gentiment au rivage. +${r.heal(pct(r, 0.25))} PV, et ${giveBerry(r)} flottait sur l’eau.` },
    ],
  },
  // ——— Acte 3 ———
  {
    id: 'zone-cloches-carillon', zone: 'tour-carillon', title: 'Les cloches de la Tour Carillon', image: poke(250),
    text: 'Au sommet de la Tour Carillon, les cloches se mettent à sonner toutes seules. Une plume arc-en-ciel tombe doucement à tes pieds, encore chaude.',
    choices: [
      { label: 'Garder la plume', detail: '+10 PV max', apply: (r) => { gainMax(r, 10); return 'La plume brille d’une lueur sacrée. +10 PV max.'; } },
      { label: 'Sonner la grande cloche', detail: 'Récupère tous tes PV, mais une Poisse rejoint ton deck', apply: (r) => { r.heal(r.maxHp); return `Le son te traverse et te guérit entièrement… mais réveille quelque chose : ${curse(r, 'poisse')}.`; } },
      { label: 'Prier les trois chiens', detail: 'Améliore une carte de ton deck', apply: () => ({ pick: 'ameliorer', text: 'Raikou, Entei et Suicune passent comme un souffle. Quelle carte renforcer ?' }) },
    ],
  },
  {
    id: 'zone-veteran-victoire', zone: 'route-victoire', title: 'Le Dresseur Vétéran', image: poke(68),
    text: 'Sur la Route Victoire, un vieux dresseur s’entraîne avec son Mackogneur à la lueur des flambeaux. « Tu vas vers la Tour ? Montre-moi ce que tu vaux. »',
    choices: [
      { label: 'Accepter son duel', detail: 'Duel : carte rare, ₽ et objet tenu', apply: () => ({ fight: 'mackogneur', text: 'Mackogneur fait craquer ses quatre poings. « En garde ! »', power: 1.1, relic: true }) },
      { label: 'Lui demander conseil', detail: 'Améliore une carte de ton deck', apply: () => ({ pick: 'ameliorer', text: '« Tout est dans la répétition. » Quelle technique travailler ?' }) },
      { label: 'Pousser les rochers avec lui', detail: '+8 PV max, mais −8 PV', apply: (r) => { gainMax(r, 8); hurt(r, 8); return 'Tu pousses des blocs toute la nuit. Épuisé mais plus fort : +8 PV max.'; } },
    ],
  },
  {
    id: 'zone-sommet-argente', zone: 'mont-argente', title: 'Le dresseur silencieux', image: poke(25),
    text: 'Au sommet du Mont Argenté, sous la neige, un dresseur à la casquette rouge se tient immobile, un Pikachu sur l’épaule. Il ne dit rien. Il attend.',
    choices: [
      { label: 'Le défier', detail: 'Duel très difficile : carte rare, ₽ et objet tenu', apply: () => ({ fight: 'pikachu', text: '« … » Pikachu bondit dans la neige, les joues crépitantes.', power: 2.2, relic: true }) },
      { label: 'S’asseoir à côté de lui', detail: 'Récupère 30 % de tes PV et améliore une carte au hasard', apply: (r) => `Vous regardez la tempête en silence. +${r.heal(pct(r, 0.3))} PV, et ${upgradeRandom(r, 1)} s’affûte dans le calme.` },
      { label: 'Repartir', detail: 'Rien ne se passe', apply: () => 'Quand tu te retournes, il a disparu dans le blizzard.' },
    ],
  },
  {
    id: 'zone-meteore-celeste', zone: 'pilier-celeste', title: 'Le fragment de météore', image: poke(384),
    text: 'Au-dessus des nuages, le Pilier Céleste tremble. Rayquaza passe en rugissant, et un fragment de météore vert tombe à tes pieds, encore brûlant.',
    choices: [
      { label: 'Ramasser le fragment', detail: 'Gagne un objet tenu, mais −15 PV', apply: (r) => { hurt(r, 15); return `Le fragment te brûle les mains, mais il renferme : ${giveRelic(r)}.`; } },
      { label: 'Méditer face au ciel', detail: 'Améliore 2 cartes au hasard', apply: (r) => `Le souffle du ciel affûte tes techniques : ${upgradeRandom(r, 2)}.` },
      { label: 'Suivre Rayquaza du regard', detail: 'Une carte de gardien au hasard, mais une Vœu Brisé rejoint ton deck', apply: (r) => `Tu comprends quelque chose de sa force : ${giveCard(r, 'boss')}… mais un vœu trop grand te pèse : ${curse(r, 'voeu-brise')}.` },
    ],
  },
  {
    id: 'zone-magma-abrupt', zone: 'mont-abrupt', title: 'Le cœur de magma', image: poke(485),
    text: 'Dans les profondeurs du Mont Abrupt, la lave forme un lac. Au centre, un rocher bat comme un cœur : la chaleur de Heatran. Des Magmar se réchauffent sur les berges.',
    choices: [
      { label: 'Tremper une technique dans la lave', detail: 'Améliore une carte, puis enchante une carte', apply: () => ({ pick: 'ameliorer', text: 'La lave durcit ta technique. Laquelle ?', then: 'enchanter' }) },
      { label: 'Puiser l’énergie du magma', detail: '+15 PV max, mais −20 PV', apply: (r) => { gainMax(r, 15); hurt(r, 20); return 'La chaleur te consume puis te forge. +15 PV max.'; } },
      { label: 'Récolter des pierres de lave', detail: 'Gagne 120 ₽', apply: (r) => { r.money += 120; return 'Ces pierres valent une fortune au marché : +120 ₽.'; } },
    ],
  },
  {
    id: 'zone-pierres-dragospire', zone: 'tour-dragospire', title: 'La Pierre Blanche et la Pierre Noire', image: poke(643),
    text: 'Au sommet de la Tour Dragospire, deux pierres reposent sur un autel. L’une blanche, brûlante comme un idéal. L’autre noire, crépitante comme une vérité. Tu ne peux en toucher qu’une.',
    choices: [
      { label: 'La Pierre Blanche (l’idéal)', detail: 'Améliore 3 cartes au hasard', apply: (r) => `Une flamme blanche traverse tes techniques : ${upgradeRandom(r, 3)}.` },
      { label: 'La Pierre Noire (la vérité)', detail: 'Une carte de gardien améliorée au hasard, mais −10 PV max', apply: (r) => { loseMax(r, 10); return `La foudre noire grave en toi une vérité : ${giveCard(r, 'boss', true)}. −10 PV max.`; } },
      { label: 'Ne toucher à rien', detail: 'Récupère 25 % de tes PV', apply: (r) => `Les pierres s’éteignent doucement. +${r.heal(pct(r, 0.25))} PV.` },
    ],
  },
  {
    id: 'zone-coffre-rocket', zone: 'repaire-rocket', title: 'Le coffre de la Team Rocket', image: poke(52),
    text: 'Dans un bureau du Repaire Rocket, un Miaouss garde un coffre-fort en ronronnant. Sur le mur, un plan du laboratoire. Une alarme clignote doucement au plafond.',
    choices: [
      { label: 'Forcer le coffre', detail: '50 % : 200 ₽ et un objet tenu — sinon l’alarme sonne (−15 PV)', apply: (r) => { if (r.rng.next() < 0.5) { r.money += 200; return `Clic ! 200 ₽ et ${giveRelic(r)}. Miaouss n’a rien vu.`; } hurt(r, 15); return 'L’alarme hurle ! Tu fuis sous les coups des sbires. −15 PV.'; } },
      { label: 'Libérer les Pokémon des cages', detail: 'Retire une carte de ton deck et gagne une baie', apply: (r) => { const b = giveBerry(r); return { pick: 'retirer', text: `Les Pokémon libérés t’offrent ${b}. En partant, tu laisses une carte derrière toi. Laquelle ?` }; } },
      { label: 'Voler le plan du laboratoire', detail: 'Une carte de dominant au hasard', apply: (r) => `Le plan cache une technique secrète : ${giveCard(r, 'elite')} !` },
    ],
  },
  // ——— Nouvelles zones ———
  {
    id: 'zone-porygon-glitch', zone: 'monde-glitche', title: 'Porygon, le réparateur', image: poke(137),
    text: 'Au milieu des blocs de pixels qui flottent, un Porygon tourne sur lui-même en émettant des bips. « ERREUR… FICHIER CORROMPU… RÉPARATION POSSIBLE… COPIE POSSIBLE… »',
    choices: [
      { label: 'Lancer une copie', detail: 'Duplique une carte de ton deck, mais −6 PV max (le fichier se corrompt)', apply: (r) => { loseMax(r, 6); return { pick: 'dupliquer', text: 'Porygon ouvre une fenêtre de copie. Quelle carte dupliquer ?' }; } },
      { label: 'Lancer une réparation', detail: 'Récupère 35 % de tes PV et améliore une carte au hasard', apply: (r) => `Une barre de progression se remplit. +${r.heal(pct(r, 0.35))} PV, et ${upgradeRandom(r, 1)} est optimisée !` },
      { label: 'Le glitcher à son tour', detail: 'Une carte de ton choix devient Glitchée, et gagne une baie', apply: (r) => { const b = giveBerry(r); return { pick: 'glitcher', text: `Porygon grésille et lâche ${b}. Quelle carte veux-tu corrompre ?` }; } },
    ],
  },
  {
    id: 'zone-perle-engloutie', zone: 'ville-engloutie', title: 'La perle de la Ville Engloutie', image: poke(366),
    text: 'Entre deux colonnes couvertes de corail, un Coquiperl entrouvre sa coquille : une perle bleue y brille. Autour de lui, des Carvanha tournent en rond, l’œil mauvais.',
    choices: [
      { label: 'Tendre la main vers la perle', detail: '−10 PV (les Carvanha mordent), puis un objet tenu', apply: (r) => { hurt(r, 10); return `Les Carvanha te mordent les doigts, mais la perle est à toi : ${giveRelic(r)} !`; } },
      { label: 'Nager avec le courant', detail: 'Récupère 30 % de tes PV', apply: (r) => `Le courant tiède t’emporte doucement entre les ruines. +${r.heal(pct(r, 0.3))} PV.` },
      { label: 'Provoquer un Sharpedo', detail: 'Duel : carte rare, ₽ et objet tenu', apply: () => ({ fight: 'sharpedo', text: 'Un Sharpedo surgit des ruines, mâchoires grandes ouvertes !', power: 1.1, relic: true }) },
    ],
  },
  {
    id: 'zone-taniere-sauvages', zone: 'terres-sauvages', title: 'La tanière qui rougeoie', image: poke(831),
    text: 'Une colonne de lumière rouge jaillit d’une tanière au milieu des Terres Sauvages. Un Moumouton tremble devant l’entrée : quelque chose de gigantesque respire à l’intérieur.',
    choices: [
      { label: 'Ramasser les Particules Dynamax', detail: '+8 PV max', apply: (r) => { gainMax(r, 8); return 'L’énergie rouge te traverse : tu te sens plus grand. +8 PV max.'; } },
      { label: 'Rassurer le Moumouton', detail: 'Gagne 2 baies', apply: (r) => `Moumouton te suit jusqu’à son pré et partage ses trouvailles : ${giveBerry(r)} et ${giveBerry(r)}.` },
      { label: 'Fouiller la tanière', detail: '−12 PV, puis une carte de dominant améliorée', apply: (r) => { hurt(r, 12); return `Une patte géante te repousse… mais tu ressors avec ${giveCard(r, 'elite', true)} !`; } },
    ],
  },
  {
    id: 'zone-journal-zero', zone: 'zone-zero', title: 'Le journal de l’expédition', image: poke(969),
    text: 'Au pied d’un cristal téracristal géant, un vieux carnet d’expédition dépasse de la mousse. Ses pages parlent d’un trésor, de Pokémon venus du passé… et d’autres venus du futur.',
    choices: [
      { label: 'Lire les notes sur le passé', detail: 'Améliore 2 cartes au hasard', apply: (r) => `Les croquis de Pokémon anciens t’inspirent : ${upgradeRandom(r, 2)}.` },
      { label: 'Lire les notes sur le futur', detail: 'Enchante une carte de ton deck', apply: () => ({ pick: 'enchanter', text: 'Les schémas futuristes te donnent une idée. Quelle carte améliorer ?' }) },
      { label: 'Briser un éclat de cristal', detail: 'Gagne 150 ₽, mais −8 PV', apply: (r) => { hurt(r, 8); r.money += 150; return 'L’éclat se détache en te coupant la main. Il vaut une fortune : +150 ₽.'; } },
    ],
  },
  {
    id: 'zone-faille-ultra', zone: 'ultra-breche', title: 'La faille qui murmure', image: poke(803),
    text: 'Une petite fissure lumineuse s’ouvre dans le vide. Un Vémini y passe la tête, curieux, avant de disparaître. De l’autre côté, tu devines un monde inconnu.',
    choices: [
      { label: 'Passer la main dans la faille', detail: 'Une carte de gardien au hasard, mais −10 PV max', apply: (r) => { loseMax(r, 10); return `Une énergie étrange s’accroche à toi : ${giveCard(r, 'boss')}. −10 PV max.`; } },
      { label: 'Suivre Vémini', detail: 'Un objet tenu au hasard', apply: (r) => `Vémini t’emmène vers une cachette pleine de trésors venus d’ailleurs : ${giveRelic(r)} !` },
      { label: 'Refermer la faille', detail: 'Récupère 25 % de tes PV', apply: (r) => `La lumière s’éteint, et le silence revient. +${r.heal(pct(r, 0.25))} PV.` },
    ],
  },
  // ——— Parc Safari, Bosquet Tagué, Plaine Obsidienne, Grotte Termi ———
  {
    id: 'zone-cabane-safari', zone: 'parc-safari', title: 'La cabane du gardien', image: poke(111),
    text: 'Au bord des hautes herbes, la cabane du gardien du Parc Safari est restée ouverte. Sur la table : des Safari Balls, un sac d’appâts… et un Rhinocorne qui somnole devant la porte.',
    choices: [
      { label: 'Emprunter des Safari Balls', detail: '−40 ₽, puis une carte de dominant au hasard', available: (r) => r.money >= 40, apply: (r) => { r.money -= 40; return `Tu laisses 40 ₽ sur la table. Dans les herbes, un Pokémon dominant te montre un secret : ${giveCard(r, 'elite')} !`; } },
      { label: 'Fouiller le sac d’appâts', detail: 'Gagne 2 baies', apply: (r) => `Sous les appâts, des baies bien mûres : ${giveBerry(r)} et ${giveBerry(r)}.` },
      { label: 'Réveiller Rhinocorne', detail: '−6 PV, puis améliore 2 cartes au hasard', apply: (r) => { hurt(r, 6); return `Rhinocorne grogne et te charge… puis te montre comment encaisser les coups : ${upgradeRandom(r, 2)}.`; } },
    ],
  },
  {
    id: 'zone-cristal-bosquet', zone: 'bosquet-tague', title: 'Le cristal Téra', image: poke(945),
    text: 'Au pied d’un arbre couvert de tags, un cristal Téra pousse comme un champignon. Il change de couleur à chaque battement de cœur, et ses reflets dansent sur tes cartes.',
    choices: [
      { label: 'Toucher le cristal', detail: 'Téracristallise une carte de ton deck : elle prend un type au hasard pour toute la run', apply: () => ({ pick: 'terastal', text: 'Le cristal pulse. Quelle carte approcher de sa lumière ?' }) },
      { label: 'Détacher un éclat', detail: '+1 Éclat Téra, mais −6 PV', apply: (r) => { hurt(r, 6); r.teraShards++; return `L’éclat se détache en te coupant les doigts. Éclats Téra : ${r.teraShards} / 3.`; } },
      { label: 'Laisser le cristal tranquille', detail: 'Récupère 15 % de tes PV', apply: (r) => `Tu t’assois un moment dans sa lumière. +${r.heal(pct(r, 0.15))} PV.` },
    ],
  },
  {
    id: 'zone-tags-bosquet', zone: 'bosquet-tague', title: 'L’atelier des Tag-Tag', image: poke(945), images: [poke(944), poke(945), poke(944)],
    text: 'Une bande de Gribouraigne et de Tag-Tag repeint les troncs du bosquet. En te voyant, ils lèvent leurs doigts dégoulinants de peinture et regardent ton sac avec gourmandise.',
    choices: [
      { label: 'Leur prêter une carte', detail: 'Tague une carte de ton deck deux fois (deux couleurs de bombe)', apply: () => ({ pick: 'taguer2', text: 'Quelle carte les Tag-Tag vont-ils repeindre ?' }) },
      { label: 'Poser pour un portrait', detail: 'Gagne 60 ₽', apply: (r) => { r.money += 60; return 'Ton portrait au Poison sèche sur un tronc. Un dresseur de passage te l’achète 60 ₽.'; } },
      { label: 'Filer sans être peint', detail: 'Rien ne se passe', apply: () => 'Tu files entre les arbres avant qu’ils ne te prennent pour une toile.' },
    ],
  },
  {
    id: 'zone-camp-obsidienne', zone: 'plaine-obsidienne', title: 'Le camp de la Brigade Galaxie', image: poke(899),
    text: 'Une tente de la Brigade Galaxie se dresse au milieu de la plaine. Un éclaireur prépare des Baumes pour calmer les Seigneurs ; derrière lui, un Cerbyllin broute sans se méfier.',
    choices: [
      { label: 'Aider à préparer les Baumes', detail: 'Récupère 30 % de tes PV', apply: (r) => `L’odeur des herbes t’apaise toi aussi. +${r.heal(pct(r, 0.3))} PV.` },
      { label: 'Partir en reconnaissance', detail: '−10 PV, puis un objet tenu au hasard', apply: (r) => { hurt(r, 10); return `Tu reviens couvert de poussière d’obsidienne… mais avec ${giveRelic(r)} !`; } },
      { label: 'Étudier le Cerbyllin', detail: 'Améliore une carte de ton deck', apply: () => ({ pick: 'ameliorer', text: 'Tu observes sa démarche. Quelle carte perfectionner ?' }) },
    ],
  },
  {
    id: 'zone-cellule-termi', zone: 'grotte-termi', title: 'La Cellule égarée', image: poke(718),
    text: 'Au fond d’une galerie, une petite Cellule Zygarde tremble, coincée sous un rocher. Elle émet un faible bourdonnement, comme si elle appelait les autres.',
    choices: [
      { label: 'Soulever le rocher', detail: '−8 PV, puis +1 Cellule Zygarde (+2 PV max)', apply: (r) => { hurt(r, 8); return `La Cellule se blottit contre toi. ${gainCell(r)}`; } },
      { label: 'Suivre le bourdonnement', detail: 'Gagne 2 baies', apply: (r) => `Le bourdonnement te mène à une poche de cristaux… et à ${giveBerry(r)} et ${giveBerry(r)}.` },
      { label: 'Repartir', detail: 'Rien ne se passe', apply: () => 'La Cellule se tait. Quelque part, très loin, Zygarde a entendu.' },
    ],
  },
];

/** Grotte Termi : une Cellule Zygarde en plus (comme sur la carte). */
function gainCell(r: Run): string {
  r.cellsGot++;
  gainMax(r, 2);
  if (r.cellsGot === 7) { r.addCard(copyId('zygarde', 'force-chtonienne')); return `Cellules Zygarde : 7 / 7 ! ${cardDef(copyId('zygarde', 'force-chtonienne')).name} rejoint ton deck.`; }
  return `+2 PV max. Cellules Zygarde : ${r.cellsGot} / 7.`;
}
