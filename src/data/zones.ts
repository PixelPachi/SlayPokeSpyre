// Zones de la Tour du Temps (section 3 et 7 du GDD). À chaque acte, une zone est tirée au hasard.
import type { PokeType } from '../core/types';

export interface ZoneDef {
  id: string;
  name: string;
  region: string;
  act: number;
  /** Combats normaux possibles (ids d'ennemis). */
  encounters: string[][];
  elites: string[][];
  boss: string;
  /** Autres gardiens possibles (tirés au hasard pour chaque run) ; « a+b » = gardiens en duo. */
  altBosses?: string[];
  /** Fond de combat (public/backgrounds) ; tant que l'image n'existe pas, le dégradé de secours s'affiche. */
  background: string;
  /** Couleurs du fond de secours : ciel, sol, ombres. */
  palette: [string, string, string];
  /** Type dominant, pour l'ambiance de la carte. */
  mood: PokeType;
  /** Saison ou ambiance du décor, pour que les zones ne se ressemblent pas. */
  season: string;
  /** Particules animées par-dessus le fond. */
  /** Règle propre à la zone (météo tirée à chaque combat, règle Ultra…). */
  rule?: 'meteo-sauvage' | 'ultra' | 'glitch' | 'safari' | 'tera' | 'zygarde';
  /** Nom des combats de dominants dans cette zone (Tanière Dynamax). */
  eliteLabel?: string;
  /** La Nuit Noire : rencontres et dominants de la seconde moitié (après Zacian ou Zamazenta). */
  late?: { encounters: string[][]; elites: string[][] };
  /** Carte à l'envers (Monde Distorsion) : on part du haut et on descend. */
  inverted?: boolean;
  weather: 'pollen' | 'petales' | 'feuilles-rouges' | 'feuilles-or' | 'neige'
    | 'cristaux' | 'gouttes' | 'cendres' | 'poussiere' | 'etincelles'
    | 'braises' | 'blizzard' | 'vent' | 'orage' | 'temps' | 'feux-follets';
}

export const ZONES: ZoneDef[] = [
  {
    id: 'foret-de-jade', name: 'Forêt de Jade', region: 'Kanto', act: 1,
    encounters: [['chenipan', 'aspicot'], ['roucool'], ['rattata', 'rattata'], ['chenipan', 'rattata'], ['aspicot', 'aspicot'], ['kabuto'], ['minidraco'], ['pikachu'], ['mystherbe'], ['taupiqueur'], ['rondoudou'], ['kabuto', 'pikachu'], ['minidraco', 'mystherbe'], ['nidoran-m'], ['nidoran-f'], ['nidoran-m', 'nidoran-f'], ['nidoran-f', 'rattata']],
    elites: [['rattatac'], ['papilusion']], boss: 'dardargnan',
    background: 'backgrounds/foret-de-jade.jpg', palette: ['#bfe6a3', '#4f8a2c', '#163322'], mood: 'insecte',
    season: 'Été lumineux', weather: 'pollen',
  },
  {
    id: 'bois-aux-chenes', name: 'Bois aux Chênes', region: 'Johto', act: 1,
    encounters: [['hoothoot'], ['coxy', 'mimigal'], ['hoothoot', 'coxy'], ['mimigal', 'mimigal'], ['coxy', 'coxy'], ['marcacrin'], ['hericendre'], ['marill'], ['malosse'], ['natu'], ['marcacrin', 'marill'], ['hericendre', 'malosse'], ['mimitoss'], ['pomdepik'], ['mimitoss', 'pomdepik'], ['pomdepik', 'hoothoot']],
    elites: [['migalos'], ['coxyclaque']], boss: 'scarhino',
    background: 'backgrounds/bois-aux-chenes.jpg', palette: ['#e0a96a', '#7a5528', '#2a1a10'], mood: 'insecte',
    season: 'Automne au crépuscule', weather: 'feuilles-or',
  },
  {
    id: 'bois-clematis', name: 'Bois Clématis', region: 'Hoenn', act: 1,
    encounters: [['zigzaton'], ['chenipotte', 'balignon'], ['zigzaton', 'chenipotte'], ['balignon', 'balignon'], ['chenipotte', 'chenipotte', 'zigzaton'], ['tarinor'], ['medhyena'], ['tarsal'], ['makuhita'], ['gobou'], ['tarinor', 'tarsal'], ['medhyena', 'makuhita'], ['parecool'], ['nirondelle'], ['nirondelle', 'nirondelle'], ['parecool', 'zigzaton']],
    elites: [['chapignon'], ['pifeuil']], boss: 'charmillon', altBosses: ['muciole+lumivole'],
    background: 'backgrounds/bois-clematis.jpg', palette: ['#ffd6e8', '#6fa63c', '#2c4a22'], mood: 'plante',
    season: 'Printemps en fleurs', weather: 'petales',
  },
  {
    id: 'foret-de-vestigion', name: 'Forêt de Vestigion', region: 'Sinnoh', act: 1,
    encounters: [['cheniti', 'apitrini'], ['ceribou'], ['apitrini', 'apitrini'], ['cheniti', 'ceribou'], ['cheniti', 'cheniti', 'apitrini'], ['archeomire'], ['lixy'], ['keunotor'], ['baudrive'], ['tiplouf'], ['archeomire', 'keunotor'], ['lixy', 'baudrive'], ['pachirisu'], ['laporeille'], ['pachirisu', 'laporeille'], ['laporeille', 'cheniti']],
    elites: [['cerifleur'], ['cheniselle']], boss: 'apireine',
    background: 'backgrounds/foret-de-vestigion.jpg', palette: ['#dfeaf2', '#b9c9d4', '#1d2a36'], mood: 'plante',
    season: 'Hiver enneigé', weather: 'neige',
  },
  {
    id: 'foret-d-empoigne', name: "Forêt d'Empoigne", region: 'Unys', act: 1,
    encounters: [['larveyette', 'venipatte'], ['chlorobule'], ['venipatte', 'venipatte'], ['larveyette', 'chlorobule'], ['larveyette', 'larveyette', 'venipatte'], ['tic'], ['ponchiot'], ['scrutella'], ['mascaiman'], ['kungfouine'], ['tic', 'scrutella'], ['ponchiot', 'mascaiman'], ['doudouvet'], ['ratentif'], ['doudouvet', 'ratentif'], ['ratentif', 'ratentif']],
    elites: [['couverdure'], ['manternel']], boss: 'brutapode',
    background: 'backgrounds/foret-d-empoigne.jpg', palette: ['#ff9a5a', '#a1471f', '#3a1508'], mood: 'insecte',
    season: 'Automne flamboyant', weather: 'feuilles-rouges',
  },

  {
    id: 'ruines-alpha', name: 'Ruines Alpha', region: 'Johto', act: 1,
    encounters: [['natu'], ['natu', 'natu'], ['zarbi-a', 'zarbi-l'], ['zarbi-p', 'zarbi-h'], ['zarbi-z', 'zarbi-r'], ['zarbi-o', 'zarbi-k'], ['natu', 'zarbi-question'], ['natu', 'zarbi-exclamation'], ['zarbi-b', 'zarbi-i'], ['zarbi-u', 'zarbi-n'], ['zarbi-e', 'zarbi-s'], ['zarbi-j', 'zarbi-m'], ['zarbi-c', 'zarbi-y'], ['zarbi-t', 'zarbi-v'], ['zarbi-d', 'zarbi-g'], ['zarbi-f', 'zarbi-q'], ['zarbi-w', 'zarbi-x'], ['zarbi-h', 'zarbi-i'], ['natu', 'zarbi-a']],
    elites: [['xatu'], ['mentali']], boss: 'girafarig',
    background: 'backgrounds/ruines-alpha.jpg', palette: ['#c9b48a', '#7a6a4a', '#2a2216'], mood: 'psy',
    season: 'Inscriptions anciennes', weather: 'poussiere',
  },

  {
    id: 'foret-de-neuvartault', name: 'Forêt de Neuvartault', region: 'Kalos', act: 1,
    encounters: [['lepidonille', 'lepidonille'], ['passerouge'], ['lepidonille', 'peregrain'], ['sapereau', 'lepidonille'], ['flabebe'], ['dedenne'], ['pandespiegle'], ['psystigri'], ['helionceau'], ['feuillajou', 'flamajou', 'flotajou'], ['flabebe', 'dedenne'], ['pandespiegle', 'psystigri'], ['peregrain', 'peregrain', 'lepidonille'], ['couafarel'], ['grenousse'], ['couafarel', 'grenousse'], ['grenousse', 'flabebe']],
    elites: [['floette'], ['pandarbare']], boss: 'prismillon',
    background: 'backgrounds/foret-de-neuvartault.jpg', palette: ['#cfeec0', '#5f9e46', '#1c3a1e'], mood: 'insecte',
    season: 'Fin de printemps, papillons dans la lumière', weather: 'pollen',
  },
  {
    id: 'grotte-taupiqueur', name: 'Grotte Taupiqueur', region: 'Kanto', act: 1,
    encounters: [['taupiqueur', 'taupiqueur'], ['taupiqueur', 'taupiqueur', 'taupiqueur'], ['taupiqueur-alola', 'taupiqueur'], ['taupiqueur-alola', 'taupiqueur-alola'], ['taupiqueur', 'taupiqueur-alola', 'taupiqueur'], ['taupiqueur-alola', 'taupiqueur-alola', 'taupiqueur-alola'], ['taupiqueur', 'taupiqueur', 'taupiqueur-alola']], // Triopikeur (normal et d'Alola) : seulement en Pokémon dominants
    elites: [['triopikeur-dominant'], ['triopikeur-alola-dominant']], boss: 'taupiqueur-gardien',
    background: 'backgrounds/grotte-taupiqueur.jpg', palette: ['#b48a5a', '#5a3f26', '#1a110a'], mood: 'sol',
    season: 'Galeries creusées dans la terre', weather: 'poussiere',
  },
  {
    // Parc Safari : un Appât et un Caillou en main à chaque combat
    id: 'parc-safari', name: 'Parc Safari', region: 'Kanto', act: 1, rule: 'safari',
    encounters: [['noeunoeuf'], ['doduo'], ['leveinard'], ['ptitard-safari', 'ptitard-safari'], ['saquedeneu'], ['paras-safari', 'noeunoeuf'], ['nidoran-f', 'nidoran-m'], ['doduo', 'nidoran-m'], ['minidraco'], ['psykokwak', 'ptitard-safari'], ['saquedeneu', 'paras-safari'], ['leveinard', 'doduo'], ['noeunoeuf', 'noeunoeuf']],
    elites: [['insecateur'], ['scarabrute']], boss: 'tauros',
    background: 'backgrounds/parc-safari.jpg', palette: ['#cfe6a0', '#8aa851', '#22341a'], mood: 'normal',
    season: 'Fin d’été dans les hautes herbes', weather: 'pollen',
  },
  {
    // Bosquet Tagué : à chaque combat, un ennemi se Téracristallise
    id: 'bosquet-tague', name: 'Bosquet Tagué', region: 'Paldea', act: 1, rule: 'tera',
    encounters: [['tissenboule'], ['terracool'], ['charbambin'], ['olivini', 'olivini'], ['mimantis'], ['gribouraigne'], ['ampibidou'], ['rongrigou'], ['tissenboule', 'tissenboule'], ['gribouraigne', 'mimantis'], ['charbambin', 'olivini'], ['terracool', 'ampibidou'], ['rongrigou', 'gribouraigne']],
    elites: [['filentrappe'], ['terracruel']], boss: 'tag-tag',
    background: 'backgrounds/bosquet-tague.jpg', palette: ['#f2c6e8', '#6aa36a', '#1f2a2a'], mood: 'poison',
    season: 'Arbres couverts de tags colorés', weather: 'feuilles-or',
  },
  // ——— Acte 2 : le cœur de la tour (grottes et montagnes) ———
  {
    id: 'tour-lavanville', name: 'Tour Pokémon de Lavanville', region: 'Kanto', act: 1,
    encounters: [['fantominus'], ['osselait', 'fantominus'], ['fantominus', 'fantominus'], ['osselait', 'osselait'], ['nosferapti'], ['abo'], ['abra'], ['miaouss'], ['psykokwak'], ['abo', 'miaouss'], ['abra', 'psykokwak'], ['polichombr'], ['soporifik'], ['polichombr', 'fantominus'], ['soporifik', 'abra']],
    elites: [['spectrum'], ['ectoplasma']], boss: 'ossatueur-gardien',
    background: 'backgrounds/tour-lavanville.jpg', palette: ['#6b5a8f', '#2e2440', '#120c1d'], mood: 'spectre',
    season: 'Nuit de brume et de feux follets', weather: 'feux-follets',
  },
  {
    id: 'mont-selenite', name: 'Mont Sélénite', region: 'Kanto', act: 2,
    encounters: [['nosferapti', 'nosferapti'], ['racaillou', 'paras'], ['melofee'], ['nosferapti', 'racaillou'], ['paras', 'paras', 'nosferapti'], ['magneti'], ['kokiyas'], ['sabelette'], ['kadabra'], ['magneti', 'sabelette'], ['kokiyas', 'kadabra'], ['nidorino'], ['nidorina'], ['nidorino', 'nidorina']],
    elites: [['nosferalto'], ['parasect']], boss: 'melodelfe',
    background: 'backgrounds/mont-selenite.jpg', palette: ['#3b3570', '#6b6a8a', '#120f26'], mood: 'fee',
    season: 'Nuit de pleine lune', weather: 'cristaux',
  },
  {
    id: 'puits-ramoloss', name: 'Puits Ramoloss', region: 'Johto', act: 2,
    encounters: [['ramoloss'], ['ptitard', 'smogo'], ['ptitard', 'ptitard'], ['smogo', 'ramoloss'], ['ptitard', 'smogo', 'ptitard'], ['maraiste'], ['qwilfish'], ['teddiursa'], ['corayon'], ['maraiste', 'teddiursa'], ['qwilfish', 'corayon'], ['tentacool'], ['tetarte'], ['tentacool', 'ptitard']],
    elites: [['flagadoss'], ['tentacruel']], boss: 'roigada',
    background: 'backgrounds/puits-ramoloss.jpg', palette: ['#5d7f86', '#3d5157', '#11201f'], mood: 'eau',
    season: 'Saison des pluies', weather: 'gouttes',
  },
  {
    id: 'mont-chimnee', name: 'Mont Chimnée', region: 'Hoenn', act: 2,
    encounters: [['chamallot'], ['spoink', 'spinda'], ['chamallot', 'spoink'], ['spinda', 'spinda'], ['spoink', 'spoink', 'chamallot'], ['tylton'], ['mysdibule'], ['skelenox'], ['galekid'], ['tylton', 'skelenox'], ['mysdibule', 'galekid'], ['ponyta'], ['meditikka'], ['ponyta', 'chamallot']],
    elites: [['chartor'], ['galegon']], boss: 'camerupt',
    background: 'backgrounds/mont-chimnee.jpg', palette: ['#ff8a4a', '#4a2a22', '#1a0805'], mood: 'feu',
    season: 'Été caniculaire', weather: 'cendres',
  },
  {
    id: 'mont-couronne', name: 'Mont Couronné', region: 'Sinnoh', act: 2,
    encounters: [['machoc', 'moufouette'], ['kranidos'], ['dinoclier', 'machoc'], ['moufouette', 'kranidos'], ['machoc', 'machoc', 'moufouette'], ['kirlia'], ['griknot'], ['blizzi'], ['rozbouton'], ['kirlia', 'blizzi'], ['griknot', 'rozbouton'], ['hippopotas'], ['cadoizo'], ['cadoizo', 'blizzi']],
    elites: [['bastiodon'], ['tarinorme']], boss: 'charkos',
    background: 'backgrounds/mont-couronne.jpg', palette: ['#9fb0c4', '#5c6675', '#1a2029'], mood: 'roche',
    season: "Brume d'altitude", weather: 'poussiere',
  },
  {
    id: 'grotte-electrolithe', name: 'Grotte Électrolithe', region: 'Unys', act: 2,
    encounters: [['statitik', 'statitik'], ['anchwatt', 'grindur'], ['rototaupe'], ['statitik', 'anchwatt'], ['statitik', 'statitik', 'anchwatt'], ['tutafeh'], ['coupenotte'], ['cryptero'], ['solochi'], ['tutafeh', 'cryptero'], ['coupenotte', 'solochi'], ['nodulithe'], ['elektek'], ['elektek', 'statitik']],
    elites: [['mygavolt'], ['lamperoie']], boss: 'ohmassacre',
    background: 'backgrounds/grotte-electrolithe.jpg', palette: ['#2a3a6a', '#2b2b3d', '#0b0d1a'], mood: 'electrik',
    season: "Nuit d'orage", weather: 'etincelles',
  },

  {
    id: 'iles-ecume', name: 'Îles Écume', region: 'Kanto', act: 2,
    encounters: [['otaria'], ['krabby', 'krabby'], ['akwakwak'], ['poissirene', 'krabby'], ['lippouti'], ['crustabri'], ['kokiyas', 'otaria'], ['lippouti', 'poissirene'], ['crustabri', 'kokiyas'], ['otaria', 'lippouti'], ['akwakwak', 'poissirene', 'krabby'], ['stari'], ['hypotrempe', 'hypotrempe'], ['stari', 'krabby']],
    elites: [['lamantine'], ['lippoutou']], boss: 'artikodin',
    background: 'backgrounds/iles-ecume.jpg', palette: ['#bfe3f2', '#5d8fb0', '#0e2233'], mood: 'glace',
    season: 'Grottes gelées battues par la mer', weather: 'neige',
  },

  {
    id: 'ville-engloutie', name: 'Ville Engloutie', region: 'Hoenn', act: 2,
    encounters: [['loupio'], ['carvanha', 'carvanha'], ['ecrapince'], ['coquiperl', 'lovdisc'], ['wailmer'], ['obalie', 'obalie'], ['relicanth'], ['loupio', 'carvanha'], ['ecrapince', 'coquiperl'], ['lovdisc', 'lovdisc', 'carvanha'], ['relicanth', 'loupio'], ['wailmer', 'lovdisc'], ['remoraid'], ['babimanta'], ['remoraid', 'remoraid']],
    elites: [['sharpedo'], ['serpang', 'rosabyss']], boss: 'kyogre',
    background: 'backgrounds/ville-engloutie.jpg', palette: ['#2a6a9a', '#1d4a6a', '#06182a'], mood: 'eau',
    season: 'Les profondeurs de l’océan', weather: 'gouttes',
  },
  {
    id: 'terres-sauvages', name: 'Terres Sauvages', region: 'Galar', act: 2, rule: 'meteo-sauvage', eliteLabel: 'Tanière Dynamax',
    encounters: [['moumouton'], ['minisange', 'minisange'], ['voltoutou'], ['rongourmand', 'goupilou'], ['khelocrok'], ['charbi'], ['tournicoton', 'moumouton'], ['goupilou', 'goupilou'], ['voltoutou', 'minisange'], ['charbi', 'khelocrok'], ['rongourmand', 'tournicoton'], ['toxizap'], ['grillepattes'], ['toxizap', 'voltoutou']],
    elites: [['corvaillus-dynamax'], ['torgamord-dynamax'], ['monthracite-dynamax']], boss: 'zacian', altBosses: ['zamazenta'],
    background: 'backgrounds/terres-sauvages.jpg', palette: ['#9cc07a', '#5a7a3a', '#1a2a14'], mood: 'normal',
    season: 'Le temps change à chaque combat', weather: 'vent',
  },

  {
    // Plaine Obsidienne : le Seigneur Hachécateur, frénétique, qu'il faut apaiser avec des Baumes
    id: 'plaine-obsidienne', name: 'Plaine Obsidienne', region: 'Hisui', act: 2,
    encounters: [['etourvol'], ['voltorbe-hisui'], ['qwilfish-hisui'], ['farfuret-hisui'], ['cerfrousse'], ['mustebouee'], ['melokrik'], ['colimucus-hisui'], ['etourvol', 'etourvol'], ['voltorbe-hisui', 'melokrik'], ['farfuret-hisui', 'qwilfish-hisui'], ['cerfrousse', 'mustebouee'], ['colimucus-hisui', 'etourvol']],
    elites: [['cerbyllin'], ['ursaking']], boss: 'hachecateur',
    background: 'backgrounds/plaine-obsidienne.jpg', palette: ['#f0c98a', '#6a5a3a', '#1e1810'], mood: 'roche',
    season: 'Plaine d’obsidienne sous un ciel d’orage doré', weather: 'poussiere',
  },
  // ——— Acte 3 : les hauteurs (sommets et lieux légendaires) ———
  {
    // Monde Glitché : des Pokémon de partout, aux attaques glitchées ; MissingNo. y rôde
    id: 'monde-glitche', name: 'Monde Glitché', region: 'la cartouche de MissingNo.', act: 2, rule: 'glitch',
    encounters: [], elites: [], boss: 'mewtwo-corrompu',
    background: 'backgrounds/monde-glitche.jpg', palette: ['#2b0f4a', '#0b6b5a', '#05020c'], mood: 'psy',
    season: 'Erreur de lecture', weather: 'etincelles',
  },
  {
    id: 'route-victoire', name: 'Route Victoire', region: 'Kanto', act: 3,
    encounters: [['onix'], ['machopeur', 'ossatueur'], ['gravalanch', 'gravalanch'], ['machopeur', 'gravalanch'], ['ossatueur', 'onix'], ['aeromite'], ['electrode'], ['persian'], ['staross'], ['aeromite', 'persian'], ['electrode', 'staross']],
    elites: [['mackogneur'], ['kicklee']], boss: 'dracolosse',
    background: 'backgrounds/route-victoire.jpg', palette: ['#a8743a', '#5a4030', '#1c120c'], mood: 'combat',
    season: 'Nuit aux flambeaux', weather: 'braises',
  },
  {
    id: 'mont-argente', name: 'Mont Argenté', region: 'Johto', act: 3,
    encounters: [['donphan'], ['farfuret', 'feuforeve'], ['ursaring'], ['farfuret', 'farfuret'], ['feuforeve', 'donphan'], ['granbull'], ['steelix'], ['lokhlass'], ['hypnomade'], ['noarfang'], ['granbull', 'lokhlass'], ['steelix', 'hypnomade'], ['tygnon'], ['mammochon'], ['tygnon', 'farfuret']],
    elites: [['ymphect'], ['cizayox']], boss: 'tyranocif',
    background: 'backgrounds/mont-argente.jpg', palette: ['#e8eef4', '#aab6c2', '#2a3340'], mood: 'glace',
    season: 'Hiver éternel', weather: 'blizzard',
  },
  {
    id: 'pilier-celeste', name: 'Pilier Céleste', region: 'Hoenn', act: 3,
    encounters: [['kaorine'], ['altaria', 'draby'], ['branette', 'branette'], ['kaorine', 'branette'], ['draby', 'draby', 'altaria'], ['solaroc'], ['tengalice'], ['tropius'], ['metang'], ['solaroc', 'tropius'], ['tengalice', 'metang'], ['seleroc'], ['ninjask'], ['seleroc', 'solaroc']],
    elites: [['drattak'], ['metalosse']], boss: 'rayquaza',
    background: 'backgrounds/pilier-celeste.jpg', palette: ['#ffd9a8', '#8a8f9a', '#26304a'], mood: 'dragon',
    season: 'Aube au-dessus des nuages', weather: 'vent',
  },
  {
    id: 'mont-abrupt', name: 'Mont Abrupt', region: 'Sinnoh', act: 3,
    encounters: [['magmar'], ['grolem'], ['rhinocorne', 'smogogo'], ['magmar', 'smogogo'], ['rhinocorne', 'magmar'], ['carmache'], ['tritosor'], ['scorvol'], ['demolosse'], ['carmache', 'scorvol'], ['tritosor', 'demolosse'], ['coatox'], ['libegon'], ['coatox', 'smogogo']],
    elites: [['maganon'], ['dimoret']], boss: 'heatran',
    background: 'backgrounds/mont-abrupt.jpg', palette: ['#c2412a', '#4a2620', '#160806'], mood: 'feu',
    season: 'Crépuscule de magma', weather: 'cendres',
  },
  {
    id: 'tour-dragospire', name: 'Tour Dragospire', region: 'Unys', act: 3,
    encounters: [['gringolem'], ['drakkarmin'], ['incisache', 'polarhume'], ['polarhume', 'polarhume'], ['gringolem', 'incisache'], ['zeblitz'], ['shaofouine'], ['mastouffe'], ['lakmecygne'], ['zeblitz', 'mastouffe'], ['shaofouine', 'lakmecygne'], ['crocorible'], ['darumacho'], ['crocorible', 'draby']],
    elites: [['tranchodon'], ['trioxhydre']], boss: 'zekrom', altBosses: ['reshiram'],
    background: 'backgrounds/tour-dragospire.jpg', palette: ['#5a6a8a', '#7d8494', '#141a28'], mood: 'dragon',
    season: "Tempête de neige et d'éclairs", weather: 'orage',
  },

  {
    id: 'repaire-rocket', name: 'Repaire Rocket', region: 'Kanto et de Johto', act: 3,
    encounters: [['arbok'], ['grotadmorv'], ['nostenfer', 'cornebre'], ['nidoking'], ['nidoqueen', 'nidoking'], ['cornebre', 'cornebre'], ['smogogo', 'arbok'], ['demolosse'], ['grotadmorv', 'nostenfer'], ['demolosse', 'cornebre'], ['nidoqueen'], ['rapasdepic'], ['magneton'], ['magneton', 'arbok']],
    elites: [['rhinoferos'], ['persian-rocket']], boss: 'mewtwo',
    background: 'backgrounds/repaire-rocket.jpg', palette: ['#5a2a4a', '#2a2030', '#0c0810'], mood: 'poison',
    season: 'Laboratoire secret', weather: 'etincelles',
  },

  {
    id: 'tour-carillon', name: 'Tour Carillon', region: 'Johto', act: 3,
    encounters: [['galopa'], ['feunard'], ['typhlosion'], ['aligatueur'], ['meganium'], ['airmure'], ['noctali', 'cornebre'], ['pyroli', 'aquali'], ['voltali', 'noctali'], ['galopa', 'feunard'], ['magmar', 'galopa'], ['airmure', 'cornebre'], ['givrali'], ['phyllali'], ['givrali', 'phyllali']],
    elites: [['raikou'], ['entei'], ['suicune']], boss: 'ho-oh',
    background: 'backgrounds/tour-carillon.jpg', palette: ['#f2a25a', '#8a3a22', '#2a0e08'], mood: 'feu',
    season: 'Automne doré, cloches au vent', weather: 'feuilles-rouges',
  },
  {
    id: 'zone-zero', name: 'Zone Zéro', region: 'Paldea', act: 3,
    encounters: [['germeclat'], ['brutalibre'], ['lougaroc'], ['flambusard', 'germeclat'], ['altaria', 'farfuret'], ['donphan'], ['carmache', 'tenefix'], ['chevroum'], ['corboss'], ['tenefix', 'germeclat'], ['flambusard'], ['brutalibre', 'farfuret'], ['scorplane'], ['scovilain'], ['scorplane', 'farfuret']],
    elites: [['fort-ivoire'], ['flotte-meche'], ['hotte-de-fer'], ['tetes-de-fer'], ['rugit-lune'], ['garde-de-fer']], boss: 'koraidon', altBosses: ['miraidon'],
    background: 'backgrounds/zone-zero.jpg', palette: ['#8ad0c8', '#4a6a5a', '#101e22'], mood: 'dragon',
    season: 'Le fond du cratère, entre passé et futur', weather: 'cristaux',
  },
  {
    id: 'ultra-breche', name: 'Ultra-Brèche', region: 'Alola', act: 3, rule: 'ultra',
    encounters: [['bombydou'], ['boumata'], ['mimiqui'], ['dodoala'], ['ecaid'], ['rocabot', 'rocabot'], ['bombydou', 'mimiqui'], ['boumata', 'rocabot'], ['ecaid', 'bombydou'], ['dodoala', 'rocabot'], ['mimiqui', 'ecaid'], ['froussardine'], ['lucanon'], ['lucanon', 'bombydou']],
    elites: [['zeroid'], ['mouscoto'], ['cablifere'], ['katagami'], ['engloutyran']], boss: 'necrozma-couchant', altBosses: ['necrozma-aurore'],
    background: 'backgrounds/ultra-breche.jpg', palette: ['#6a4ab0', '#2a2050', '#08061a'], mood: 'psy',
    season: 'Une dimension hors du monde', weather: 'etincelles',
  },

  {
    // Grotte Termi : des Cellules Zygarde sur la carte (+2 PV max ; 7 = la carte signature de Zygarde)
    id: 'grotte-termi', name: 'Grotte Termi', region: 'Kalos', act: 3, rule: 'zygarde',
    encounters: [['sablaireau'], ['fermite'], ['sonistrelle'], ['ariados'], ['cradopaud'], ['gravalanch'], ['grolem'], ['nostenfer'], ['magneton'], ['fermite', 'fermite'], ['sonistrelle', 'nostenfer'], ['sablaireau', 'gravalanch'], ['ariados', 'cradopaud'], ['magneton', 'fermite']],
    elites: [['bruyverne'], ['galeking']], boss: 'zygarde',
    background: 'backgrounds/grotte-termi.jpg', palette: ['#5fae7a', '#3a4a3e', '#0c140f'], mood: 'dragon',
    season: 'Galeries vertes où grouillent les Cellules', weather: 'cristaux',
  },

  // ——— Sommet : le combat final ———
  {
    id: 'sommet-tour-du-temps', name: 'Sommet de la Tour du Temps', region: 'Tour du Temps', act: 4,
    encounters: [['noctunoir'], ['archeodong'], ['rhinastoc']], elites: [['noctunoir'], ['massko']], boss: 'dialga-primal',
    background: 'backgrounds/sommet-tour-du-temps.jpg', palette: ['#4a3a8a', '#4a4560', '#0a0618'], mood: 'dragon',
    season: 'Le temps se désagrège', weather: 'temps',
  },

  // ——— Acte secret : la Salle Originelle (Rouage du Temps + Rouage de l'Espace) ———
  {
    id: 'salle-originelle', name: 'Salle Originelle', region: 'Au-delà du temps et de l’espace', act: 5,
    encounters: [['maganon'], ['elekable'], ['momartik'], ['bouldeneu'], ['maganon', 'momartik'], ['elekable', 'bouldeneu'], ['togekiss'], ['magnezone'], ['togekiss', 'momartik']],
    elites: [['gallame-mega'], ['gardevoir-mega']], boss: 'arceus',
    background: 'backgrounds/salle-originelle.jpg', palette: ['#c9a85a', '#e8e0c8', '#2a1f3a'], mood: 'normal',
    season: 'L’escalier vers le ciel', weather: 'vent',
  },
  // ——— Acte secret bis : le Monde Distorsion (Chaînes Rouges + les deux Rouages) ———
  {
    id: 'monde-distorsion', name: 'Monde Distorsion', region: 'L’envers du monde', act: 5, inverted: true,
    encounters: [['magireve'], ['grodrive'], ['noctunoir'], ['momartik'], ['magireve', 'noctunoir'], ['grodrive', 'momartik'], ['banshitrouye'], ['moyade'], ['moyade', 'magireve']],
    elites: [['darkrai'], ['cresselia']], boss: 'giratina-originel',
    background: 'backgrounds/monde-distorsion.jpg', palette: ['#5a4a6a', '#3a3040', '#0a0610'], mood: 'spectre',
    season: 'La gravité est inversée', weather: 'feux-follets',
  },
];

/** Boss Rush : les Colonnes Lances, une seule grande carte (hors des zones de la Tour du Temps). */
export const RUSH_ZONE: ZoneDef = {
  id: 'colonnes-lances', name: 'Colonnes Lances', region: 'Sinnoh', act: 0,
  encounters: [['rattata']], elites: [], boss: 'palkia-rush',
  background: 'backgrounds/colonnes-lances.jpg', palette: ['#c9a6ff', '#5b4a8a', '#140c2a'], mood: 'dragon',
  season: 'L’espace se déchire', weather: 'cristaux',
};

/** Tournoi des Champions : l'Arène des Champions. */
export const TOURNOI_ZONE: ZoneDef = {
  id: 'arene-champions', name: 'Arène des Champions', region: 'Tournoi', act: 0,
  encounters: [['rattata']], elites: [], boss: 'champ-riolu',
  background: 'backgrounds/arene-combat.webp', palette: ['#ffd76a', '#b5552a', '#2a0e08'], mood: 'combat',
  season: 'Le public retient son souffle', weather: 'etincelles',
};

export function zonesOfAct(act: number): ZoneDef[] {
  return ZONES.filter((z) => z.act === act);
}


// Monde Glitché : ses combats piochent parmi tous les Pokémon des actes 1 à 3
{
  const glitch = ZONES.find((z) => z.id === 'monde-glitche')!;
  const others = ZONES.filter((z) => z.act >= 1 && z.act <= 3 && z !== glitch);
  glitch.encounters = others.flatMap((z) => z.encounters);
  glitch.elites = others.flatMap((z) => z.elites);
}

/** Mode La Nuit Noire (Galar) : une grande carte, Zacian ou Zamazenta au milieu, Éthernatos au bout. */
export const NUIT_ZONE: ZoneDef = {
  id: 'nuit-noire', name: 'La Nuit Noire', region: 'Galar', act: 0,
  encounters: [['moumouton-jeune'], ['minisange-jeune', 'minisange-jeune'], ['voltoutou-jeune'], ['rongourmand-jeune'], ['goupilou-jeune'], ['khelocrok-jeune'], ['charbi-jeune'], ['tournicoton-jeune'], ['ouistempo'], ['flambino'], ['larmeleon'],
    ['moumouton-jeune', 'rongourmand-jeune'], ['goupilou-jeune', 'minisange-jeune'], ['voltoutou-jeune', 'charbi-jeune'], ['ouistempo', 'flambino'], ['larmeleon', 'khelocrok-jeune']],
  elites: [['papilusion-gigamax'], ['miaouss-gigamax'], ['pomdrapi-gigamax'], ['dratatin-gigamax']],
  late: {
    encounters: [['moumouton'], ['minisange', 'minisange'], ['voltoutou'], ['rongourmand', 'goupilou'], ['khelocrok'], ['charbi'], ['tournicoton', 'moumouton'], ['goupilou', 'goupilou'], ['voltoutou', 'minisange'], ['charbi', 'khelocrok'], ['toxizap'], ['grillepattes'], ['toxizap', 'voltoutou'], ['grillepattes', 'charbi']],
    elites: [['dracaufeu-gigamax'], ['ronflex-gigamax'], ['ectoplasma-gigamax'], ['lokhlass-gigamax']],
  },
  boss: 'ethernatos',
  background: 'backgrounds/nuit-noire.jpg', palette: ['#5a1030', '#2a0a1a', '#0a0208'], mood: 'dragon',
  season: 'Le ciel de Galar rougeoie d’énergie Dynamax', weather: 'etincelles',
};
