// Déblocage des cartes avec l'EXP gagnée en fin de run (par Pokémon).
import type { CharacterId } from '../core/model';

/** EXP totale nécessaire pour atteindre chaque niveau (index 0 = niveau 1). */
/** EXP totale pour chaque niveau. Une run complète (sommet + Dialga) rapporte environ 900 EXP :
 *  on gagne 1 à 3 niveaux par run, il faut une vingtaine de runs pour atteindre le niveau 10. */
export const LEVEL_EXP = [0, 250, 600, 1050, 1600, 2250, 3000, 3850, 4800, 5850];
export const MAX_LEVEL = LEVEL_EXP.length;

/** Cartes débloquées à chaque niveau. Le niveau 1 = cartes disponibles dès la première run. */
export const UNLOCKS: Partial<Record<CharacterId, Record<number, string[]>>> = {
  riolu: {
    1: ['rio-poing-braise', 'rio-aura-ardente', 'rio-nitrocharge', 'rio-roue-de-feu', 'rio-coeur-de-magma', 'rio-coulee-de-lave', 'rio-poing-volcan', 'rio-bouclier-de-lave', 'rio-etincelle-ardente', 'rio-eruption', 'rio-flammes-jumelles', 'rio-coeur-ardent', 'rio-roche-fondue', 'rio-magma-primordial', 'rio-super-volcan', 'rio-vent-feerique', 'rio-bisou', 'rio-doux-baiser', 'rio-voile-rose', 'rio-charme-celeste', 'rio-baiser-volant', 'rio-calin-repete', 'rio-oeillade', 'rio-garde-caline', 'rio-coup-de-foudre', 'rio-pluie-de-petales', 'rio-coeur-brise', 'rio-amour-fou', 'rio-pouvoir-lunaire', 'rio-danse-charmante', 'poing-karate', 'aurasphere', 'garde-aura', 'garde-large', 'protection', 'bouclier-royal', 'mach-punch', 'vive-attaque', 'riposte', 'balayette', 'tenacite', 'forte-paume', 'pisto-poing', 'onde-vide',
      'eclate-roc', 'prevention', 'vibrobscur', 'coup-croix', 'gonflette', 'vitesse-extreme'],
    2: ['griffe-acier', 'riolu-morsure', 'grincement', 'coup-main', 'casse-brique', 'balayage', 'contre', 'close-combat', 'plenitude'],
    3: ['tomberoche', 'pietisol', 'meteores', 'facade', 'affilage', 'poing-boost', 'vampi-poing', 'lire-esprit', 'aura-terrifiante'],
    4: ['grimace', 'poing-eclair', 'poing-glace', 'represailles', 'rengorgement', 'charge-os', 'hate', 'machination'],
    5: ['vibraqua', 'aeropique', 'griffe-ombre', 'force', 'mur-de-fer', 'clonage', 'machouille', 'hurlement'],
    6: ['direct-toxik', 'poing-meteore', 'draco-choc', 'projection', 'pied-bruleur', 'vibra-soin', 'strido-son', 'megapoing'],
    7: ['queue-de-fer', 'plaquage', 'belier', 'seisme', 'lame-de-roc', 'photocopie', 'danse-lames'],
    8: ['eboulement', 'psyko', 'ball-ombre', 'luminocanon', 'metronome', 'ultimawashi', 'psykoudboul'],
    9: ['pied-voltige', 'tout-ou-rien', 'exploforce', 'mitra-poing'],
    10: ['metalaser', 'ultralaser'],
  },
  vipelierre: {
    1: ['vip-goutte-acide', 'vip-fiole-explosive', 'vip-elixir-de-garde', 'vip-precipite', 'vip-reaction-en-chaine', 'vip-corrosion', 'vip-alambic', 'vip-concentre-mortel', 'vip-grand-oeuvre', 'vip-toxine-instable', 'vip-fiole-toxique', 'vip-transmutation', 'vip-brume-acide', 'vip-distillation', 'vip-pierre-philosophale', 'vip-fil-astral', 'vip-toile-onirique', 'vip-lame-du-neant', 'vip-cocon-stellaire', 'vip-trame-du-destin', 'vip-fil-d-argent', 'vip-broderie-astrale', 'vip-navette-stellaire', 'vip-voile-etoile', 'vip-metier-a-tisser', 'vip-aiguille-du-destin', 'vip-tapisserie-celeste', 'vip-couture-tenebreuse', 'vip-constellation-tissee', 'vip-soie-eternelle', 'vampigraine', 'tempete-verte', 'vip-garde-florale', 'vip-cotogarde', 'vip-pico-defense', 'vip-peau-dure', 'vip-vege-attaque', 'vip-lame-feuille', 'vip-enroulement', 'vip-giga-sangsue', 'vip-suc-digestif', 'vip-fouet-lianes', 'vip-ligotage', 'vip-groz-yeux', 'vip-croissance', 'vip-feuille-magik', 'vip-mega-sangsue', 'vip-souplesse', 'vip-balle-graine', 'vip-aeropique'],
    2: ['vip-danse-lames', 'vip-belier', 'vip-damocles', 'vip-mur-lumiere', 'vip-plaquage', 'vip-meteores', 'vip-grimace', 'vip-facade', 'vip-coup-main'],
    3: ['vip-lance-soleil', 'vip-protection', 'vip-repos', 'vip-clonage', 'vip-colere', 'vip-gliss-herbe', 'vip-abattage', 'vip-doux-parfum'],
    4: ['vip-giga-impact', 'vip-tenacite', 'vip-provoc', 'vip-canon-graine', 'vip-draco-choc', 'vip-siffl-herbe', 'vip-poursuite', 'vip-ouragan'],
    5: ['vip-ultralaser', 'vip-eco-sphere', 'vip-noeud-herbe', 'vip-aire-d-herbe', 'vip-draco-queue', 'vip-coupe', 'vip-retour', 'vip-frustration'],
    6: ['vip-champ-herbu', 'vip-rafale-ecailles', 'vip-desherbaffe', 'vip-phytomixeur', 'vip-regard-medusant', 'vip-vengeance', 'vip-chant-canon', 'vip-ronflement'],
    7: ['vip-zenith', 'vip-tempete-florale', 'vip-regard-noir', 'vip-voile-miroir', 'vip-aromatherapie', 'vip-rune-protect', 'vip-reflet'],
    8: ['vip-synthese', 'vip-essorage', 'vip-attraction', 'vip-seduction', 'vip-vantardise', 'vip-don-naturel', 'vip-hydroqueue'],
    9: ['vip-plenitude', 'vip-puissance-cachee', 'vip-queue-de-fer', 'vip-soucigraine'],
    10: ['vip-blabla-dodo', 'vip-force'],
  },
  kangourex: {
    1: ['kan-dracosouffle', 'kan-ecaille-maternelle', 'kan-flammeche-du-petit', 'kan-nid-de-dragon', 'kan-danse-draco-maternelle', 'kan-colere-draconique', 'kan-vol-plane', 'kan-charge-draco', 'kan-draco-meteore-maternel', 'kan-lien-draconique', 'kan-eveil-du-dragon', 'kan-combo-griffe', 'kan-bulles-marines', 'kan-aqua-queue', 'kan-vague-protectrice', 'kan-deferlante', 'kan-maree-protectrice', 'kan-coup-main', 'kan-coup-double', 'kan-garde-large', 'kan-boul-armure', 'kan-protection', 'kan-mur-de-fer', 'kan-mega-evolution', 'kan-puissance', 'kan-machouille', 'kan-tenacite', 'kan-contre', 'kan-mimi-queue', 'kan-rugissement', 'kan-bluff', 'kan-morsure', 'kan-ecrasement', 'kan-coup-d-boule', 'kan-tomberoche', 'kan-aeropique', 'kan-facade'],
    2: ['kan-plongee', 'kan-bouclier-nacre', 'kan-colere', 'kan-hurlement', 'kan-queue-de-fer', 'kan-tunnel', 'kan-coupe', 'kan-eclate-roc', 'kan-pietisol', 'kan-calinerie', 'kan-vibraqua'],
    3: ['kan-cascade', 'kan-coquilame', 'kan-entrainement', 'kan-dynamo-poing', 'kan-ball-ombre', 'kan-casse-brique', 'kan-lance-flammes', 'kan-repos', 'kan-griffe-ombre', 'kan-poing-comete', 'kan-uppercut'],
    4: ['kan-vague-de-fond', 'kan-surf', 'kan-dernier-recours', 'kan-larcin', 'kan-degommage', 'kan-vampi-poing', 'kan-avalanche', 'kan-frenesie', 'kan-plaquage', 'kan-balayage'],
    5: ['kan-maree-haute', 'kan-courant-marin', 'kan-garde-parentale', 'kan-giga-impact', 'kan-eboulement', 'kan-clonage', 'kan-souvenir', 'kan-escalade', 'kan-poing-eclair', 'kan-furie', 'kan-vengeance'],
    6: ['kan-hydrocanon', 'kan-danse-pluie', 'kan-second-souffle', 'kan-projection', 'kan-riposte', 'kan-entrave', 'kan-marto-poing', 'kan-groz-yeux', 'kan-clairvoyance', 'kan-chant-canon'],
    7: ['kan-colere-maternelle', 'kan-exploforce', 'kan-mitra-poing', 'kan-eclate-griffe', 'kan-brouhaha', 'kan-poing-de-feu', 'kan-retour', 'kan-rune-protect'],
    8: ['kan-croissance', 'kan-seisme', 'kan-poing-boost', 'kan-ultimapoing', 'kan-frappe-atlas', 'kan-sacrifice', 'kan-double-baffe'],
    9: ['kan-duo-de-choc', 'kan-effort', 'kan-rengorgement', 'kan-trepignement', 'kan-lance-soleil'],
    10: ['kan-ultimawashi', 'kan-damocles'],
  },
  caninos: {
    1: ['can-feu-follet-ame', 'can-oeil-spectral', 'can-appel-des-ames', 'can-ombre-errante', 'can-voile-spectral', 'can-bucher-des-ames', 'can-rodeur-spectral', 'can-malefice-des-ames', 'can-lanterne-gardienne', 'can-flamme-fantome', 'can-cortege-des-ames', 'can-hurlement-spectral', 'can-danse-des-feux-follets', 'can-pacte-des-ames', 'can-requiem-spectral', 'can-lanterne-des-defunts', 'can-fracass-roc', 'can-ardeur-rocheuse', 'can-lance-roc-ardent', 'can-eclat-de-granite', 'can-tete-de-pierre', 'can-meteore-roc', 'can-fureur-ancestrale', 'can-eboulis', 'can-roc-boulet', 'can-carapace-roc', 'can-avalanche', 'flammeche', 'morsure', 'can-garde-large', 'can-detection', 'can-rempart-brulant', 'can-vitesse-extreme', 'can-grondement', 'can-machouille', 'can-contre', 'can-hate', 'can-rugissement', 'can-groz-yeux', 'can-flair', 'can-coup-main', 'can-roue-de-feu', 'can-crocs-feu', 'can-crocs-eclair', 'can-plaquage', 'can-meteores', 'can-vive-attaque', 'can-poursuite', 'can-braises'],
    2: ['can-hurlement', 'can-belier', 'can-lance-flammes', 'can-damocles', 'can-grimace', 'can-facade', 'can-aeropique', 'can-pietisol', 'can-nitrocharge'],
    3: ['can-boutefeu', 'can-tunnel', 'can-repos', 'can-clonage', 'can-larcin', 'can-double-pied', 'can-vengeance', 'can-retour'],
    4: ['can-surchauffe', 'can-colere', 'can-tenacite', 'can-canicule', 'can-feu-follet', 'can-frustration', 'can-reflet', 'can-ronflement'],
    5: ['can-feu-enfer', 'can-deflagration', 'can-megaphone', 'can-draco-choc', 'can-eclair-fou', 'can-tacle-feu', 'can-force-cachee', 'can-chant-canon', 'can-echo', 'can-agilite', 'can-feu-sacre'],
    6: ['can-zenith', 'can-soleil-intense', 'can-psycho-croc', 'can-sable-ardent', 'can-tera-explosion', 'can-indignition', 'can-eclate-roc', 'can-rune-protect', 'can-aboiement'],
    7: ['can-danse-flammes', 'can-giga-impact', 'can-mania', 'can-aurore', 'can-implore', 'can-calinerie', 'can-attraction'],
    8: ['can-ultralaser', 'can-close-combat', 'can-queue-de-fer', 'can-puissance-cachee', 'can-vantardise', 'can-force', 'can-eboulement'],
    9: ['can-fracass-tete', 'can-grand-courroux', 'can-lame-de-roc', 'can-blabla-dodo'],
    10: ['can-lance-soleil', 'can-malediction', 'can-vitesse-eternelle', 'can-brasier-eternel'],
  },
  quelorior: { 1: ['quel-atout'] },
  mime: {
    1: ['mime-brise-glace', 'mime-bise-glaciale', 'mime-lyophilisation', 'mime-rideau-de-neige', 'mime-triple-axel-givre', 'mime-pluie-de-stalactites', 'mime-froid-mordant', 'mime-reflet-givre', 'mime-tempete-de-neige', 'mime-palais-de-glace', 'mime-ere-glaciaire', 'mime-choc-mental', 'mime-bluff', 'mime-bouclier', 'mime-brise-mur', 'mime-eclats-verre', 'mime-vibra-soin', 'mime-rune-protect', 'mime-choc-psy', 'mime-mimique', 'mime-gifle-verre', 'mime-paroi-psy', 'mime-barricade', 'mime-coup-de-coude', 'mime-ecras-face', 'mime-pas-de-cote', 'mime-charme'],
    2: ['mime-encore', 'mime-copie', 'mime-rafale-psy', 'mime-poing-de-feu', 'mime-poing-glace', 'mime-poing-eclair', 'mime-geste-invisible', 'mime-eclat-miroir', 'mime-renfort', 'mime-coup-epaule', 'mime-mastic'],
    3: ['mime-voile-miroir', 'mime-reflet-magik', 'mime-vampibaiser', 'mime-rayon-charge', 'mime-tour-de-magie', 'mime-rideau-scene', 'mime-balayette', 'mime-feuille-magik', 'mime-danse-folle', 'mime-double-baffe'],
    4: ['mime-psyko', 'mime-vague-psy', 'mime-feu-ensorcele', 'mime-ball-ombre', 'mime-bris-glace', 'mime-effet-rebond', 'mime-mortier', 'mime-echo-vitre', 'mime-brise-ecran'],
    5: ['mime-grand-mur', 'mime-eco-sphere', 'mime-machination', 'mime-plenitude', 'mime-miroir-brise', 'mime-poussee-murale', 'mime-garde-large', 'mime-prevention', 'mime-prisme-eclate'],
    6: ['mime-pantomime', 'mime-clonage', 'mime-exploforce', 'mime-briseur-garde', 'mime-onde-vitree', 'mime-eclat-magique', 'mime-permuforce', 'mime-maconnerie'],
    7: ['mime-zone-magique', 'mime-force-ajoutee', 'mime-champ-psychique', 'mime-permugarde', 'mime-recyclage', 'mime-vitrail', 'mime-scene-ouverte'],
    8: ['mime-reconstruction', 'mime-effondrement', 'mime-forteresse', 'mime-rappel'],
    9: ['mime-double-vitrage', 'mime-mur-invisible'],
    10: ['mime-rideau-final'],
  },
  evoli: {
    1: ['evo-charge-duveteuse', 'evo-double-queue', 'evo-bond-vif', 'evo-morsure-espiegle', 'evo-patte-agile', 'evo-roulade-duvet', 'evo-boule-de-poils', 'evo-regard-curieux', 'evo-reniflage', 'evo-cache-cache', 'evo-mimi-queue', 'evo-pas-de-cote', 'evo-thalasso', 'evo-dynamo', 'evo-flambo', 'evo-psycho', 'evo-tenebro', 'evo-ecolo', 'evo-congelo', 'evo-fabulo', 'evo-chardasso', 'evo-aqu-hydroqueue', 'evo-aqu-deferlante', 'evo-aqu-siphon', 'evo-aqu-acidarmure', 'evo-aqu-chant-de-pluie', 'evo-aqu-brume-apaisante', 'evo-aqu-coeur-ocean', 'evo-pyr-crocs-ardents', 'evo-pyr-boutefeu', 'evo-pyr-combustion', 'evo-pyr-rugissement-ardent', 'evo-pyr-voile-ardent', 'evo-pyr-ardeur', 'evo-pyr-brasier-interieur', 'evo-vol-foudre-fatale', 'evo-vol-eclair-vif', 'evo-vol-aiguillon-volt', 'evo-vol-cage-electrique', 'evo-vol-hate-eclair', 'evo-vol-charge-statique', 'evo-vol-electrisation', 'evo-men-force-ajoutee', 'evo-men-onde-psy', 'evo-men-premonition', 'evo-men-meditation', 'evo-men-regard-hypnotique', 'evo-men-reflet-psy', 'evo-men-troisieme-oeil', 'evo-noc-croc-lunaire', 'evo-noc-eclipse', 'evo-noc-riposte-nocturne', 'evo-noc-garde-lunaire', 'evo-noc-clair-de-lune', 'evo-noc-regard-noir', 'evo-noc-corps-lunaire', 'evo-phy-lame-sylvestre', 'evo-phy-tempete-florale', 'evo-phy-seve-vorace', 'evo-phy-bain-de-soleil', 'evo-phy-pluie-de-graines', 'evo-phy-feuillage', 'evo-phy-floraison', 'evo-giv-poudreuse', 'evo-giv-laser-givre', 'evo-giv-crocs-givre', 'evo-giv-chute-de-grele', 'evo-giv-voile-givre', 'evo-giv-souffle-givre', 'evo-giv-hiver-eternel', 'evo-nym-eclat-feerique', 'evo-nym-calinerie', 'evo-nym-ruban-charmeur', 'evo-nym-oeillade', 'evo-nym-voile-brumeux', 'evo-nym-bisou-soignant', 'evo-nym-rubans-feeriques', 'evo-aqu-jet-ecume', 'evo-aqu-hydro-rempart', 'evo-pyr-danse-flammes', 'evo-pyr-flamme-rancuniere', 'evo-vol-pic-volt', 'evo-vol-electrochoc', 'evo-men-concentration', 'evo-men-puissance-mentale', 'evo-noc-voile-sombre', 'evo-noc-chatiment-lunaire', 'evo-phy-graine-eveil', 'evo-phy-racines-voraces', 'evo-giv-flocon-dansant', 'evo-giv-avalanche-givree', 'evo-nym-clin-doeil', 'evo-nym-baiser-charmeur', 'evo-petit-mais-costaud', 'evo-fourrure-eternelle'],
    2: ['evo-retour', 'evo-joie-de-vivre'],
    3: ['evo-rugissement-mignon', 'evo-mimique', 'evo-lien-eternel'],
    4: ['evo-coup-du-sort', 'evo-queue-de-fer'],
    5: ['evo-eclat-polychrome', 'evo-polyvalence'],
    6: ['evo-pierre-evolutive'],
    7: ['evo-prisme-evolutif', 'evo-dernier-recours', 'evo-megaphone', 'evo-potentiel-cache'],
    8: ['evo-heritage', 'evo-coeur-adaptable', 'evo-forme-eternelle'],
    10: ['evo-evolution-ultime'],
  },
  munja: {
    1: ['mun-coupe', 'mun-piqure', 'mun-vive-attaque', 'mun-griffe-ombre', 'mun-vole-vie', 'mun-ombre-rampante', 'mun-vantardise', 'mun-reflet', 'mun-hantise', 'mun-chatiment-spectral', 'mun-hurlement-outre-tombe', 'mun-mauvais-reve', 'mun-brume-spectrale', 'mun-coquille-vide', 'mun-durcissement', 'mun-ombre-nocturne', 'mun-poing-ombre', 'mun-griffe-spectrale', 'mun-charge', 'mun-tunnel', 'mun-pas-fantome', 'mun-mue-express', 'mun-rayon-signal', 'mun-taillade', 'mun-morsure', 'mun-tour-de-magie', 'mun-exuviation', 'mun-feu-follet', 'mun-rancune', 'mun-danse-lames', 'mun-brise-ame', 'mun-tenacite'],
    2: ['mun-sort-maudit', 'mun-esprit-errant', 'mun-cri-maudit', 'mun-coquille-hantee', 'mun-carapace-fantome', 'mun-resonance-spectrale', 'mun-feinte', 'mun-regard-vide'],
    3: ['mun-vent-argente', 'mun-grimace', 'mun-rugissement', 'mun-hate', 'mun-ombre-furtive', 'mun-recolte-ames', 'mun-jet-de-sable', 'mun-croix-fantome'],
    4: ['mun-ball-ombre', 'mun-onde-trouble', 'mun-levikinesie', 'mun-malediction', 'mun-seconde-peau', 'mun-mue-brillante', 'mun-bouclier-ames'],
    5: ['mun-lame-maudite', 'mun-possede', 'mun-rituel-maudit', 'mun-pacte-spectral', 'mun-malefice', 'mun-sceau-maudit', 'mun-funerailles'],
    6: ['mun-carapace-vide', 'mun-echo-spectral', 'mun-danse-macabre', 'mun-nuee-esprits', 'mun-fleau', 'mun-sombre-presage'],
    7: ['mun-exorcisme', 'mun-possession', 'mun-disparition', 'mun-garde-spectrale', 'mun-miroir-spectral', 'mun-tri-spectral', 'mun-sursaut-ame', 'mun-neant-avide', 'mun-faux-fantome'],
    8: ['mun-voile-nocturne', 'mun-larcin', 'mun-esprit-frappeur', 'mun-abri', 'mun-mue-ultime', 'mun-exil'],
    9: ['mun-hantise-giratina', 'mun-lien-du-destin', 'mun-ombre-eternelle', 'mun-pacte-outre-tombe', 'mun-linceul-spectral', 'mun-rayon-spectre', 'mun-banquet-ames'],
    10: ['mun-roi-maledictions', 'mun-ningale-eternel'],
  },
  zorua: {
    1: ['zor-imitation', 'zor-faux-semblant', 'zor-machination', 'zor-groz-yeux', 'zor-poursuite', 'zor-feinte', 'zor-coup-fourbe', 'zor-role', 'zor-griffe', 'zor-morsure', 'zor-ecran-fumee', 'zor-esquive', 'zor-vive-attaque', 'zor-machouille', 'zor-grondement', 'zor-lame-nocturne', 'zor-cri-ruse', 'zor-garde-illusoire', 'zor-griffe-sombre', 'zor-pas-furtif', 'zor-reflet-trompeur', 'zor-contrefacon', 'zor-double-jeu', 'zor-recherche-masque', 'zor-vol-furtif', 'zor-provoc', 'zor-mimetisme', 'zor-coup-emprunte', 'zor-ombre-trompeuse', 'zor-oeil-trouble', 'zor-mirage'],
    2: ['zor-leurre', 'zor-copie-conforme', 'zor-fausse-retraite', 'zor-charme-trompeur', 'zor-flatterie', 'zor-torpeur'],
    3: ['zor-larcin-sournois', 'zor-metamorphe', 'zor-fanfaronnade', 'zor-represailles', 'zor-repertoire', 'zor-brouillard-noir', 'zor-doublure'],
    4: ['zor-vibrobscur', 'zor-mauvais-sort', 'zor-doublure-scene', 'zor-hallucination', 'zor-peur-panique', 'zor-riposte-sournoise', 'zor-kaleidoscope'],
    5: ['zor-multi-masques', 'zor-retour-de-baton', 'zor-usurpation', 'zor-mascarade', 'zor-plagiat', 'zor-diversion', 'zor-contre-feinte'],
    6: ['zor-fausse-identite', 'zor-abus-pouvoir', 'zor-poing-fourbe', 'zor-souvenir-vole', 'zor-echange-standard', 'zor-supercherie', 'zor-persecution', 'zor-second-visage'],
    7: ['zor-tricherie-totale', 'zor-permutation', 'zor-masque-use', 'zor-grand-final', 'zor-danse-trompeuse', 'zor-rire-moqueur', 'zor-racket', 'zor-faussaire'],
    8: ['zor-illusion-parfaite', 'zor-comedien', 'zor-typage', 'zor-brume-illusoire', 'zor-echo-trompeur', 'zor-malice', 'zor-carnaval', 'zor-illusion-grandeur'],
    9: ['zor-grand-imposteur', 'zor-escroquerie', 'zor-retournement', 'zor-role-principal', 'zor-changement-costume', 'zor-labyrinthe', 'zor-nuit-noire', 'zor-illusion-ultime'],
    10: ['zor-mille-visages', 'zor-cauchemar-illusoire'],
  },

  duo: {
    1: ['duo-etincelle-plus', 'duo-polarite-plus', 'duo-vague-positive', 'duo-coup-polarise', 'duo-etincelle-moins', 'duo-polarite-moins', 'duo-bouclier-ionique', 'duo-vague-negative', 'duo-decharge-x', 'duo-rempart-x', 'duo-orage-x', 'duo-surtension-x', 'duo-champ-magnetique-x', 'duo-pole-x', 'duo-coup-main', 'duo-etincelle', 'duo-etincelle-relais', 'duo-vive-attaque', 'duo-cage-magnetique', 'duo-ecran-lumiere', 'duo-inversion-poles', 'duo-relais', 'duo-feinte', 'duo-entrave'],
    2: ['duo-court-circuit', 'duo-contre-courant', 'duo-arc-voltaique', 'duo-rayon-signal', 'duo-torgnoles', 'duo-chargeur', 'duo-machoire-electrique', 'duo-tonnerre', 'duo-mur-lumiere'],
    3: ['duo-ionisation', 'duo-mise-a-la-terre', 'duo-toile-elek', 'duo-charme', 'duo-onde-folie', 'duo-armure', 'duo-charge-foudre', 'duo-coup-double'],
    4: ['duo-decharge-positive', 'duo-pole-negatif', 'duo-cage-eclair', 'duo-eclat-magique', 'duo-gyroballe', 'duo-recharge', 'duo-synchrobruit'],
    5: ['duo-machination', 'duo-electrocution', 'duo-electacle', 'duo-soin'],
    6: ['duo-foudre-bipolaire', 'duo-moins-absolu', 'duo-fatal-foudre', 'duo-forteresse', 'duo-champ-synchro'],
    7: ['duo-luminocanon', 'duo-recuperation'],
    8: ['duo-surcharge-polaire', 'duo-champ-plus', 'duo-reaction-en-chaine', 'duo-plus-synchro', 'duo-moins-synchro'],
    10: ['duo-ouragan'],
  },
  brindibou: {
    1: ['brin-feuillage', 'brin-tranch-herbe', 'brin-tir-precis', 'brin-flechette', 'brin-mise-en-joue', 'brin-regard-fixe', 'brin-observation', 'brin-clairvoyance', 'brin-vol-de-nuit', 'brin-coup-de-serre', 'brin-rappel', 'brin-arrache-plume', 'brin-plume-fantome', 'brin-vol-spectral', 'brin-duvet', 'brin-feuilles-abri', 'brin-picore', 'brin-triple-feuille', 'brin-bec-rapace', 'brin-esquive', 'brin-hululement', 'brin-pluie-de-graines', 'brin-visee-nocturne', 'brin-bouclier-plume', 'brin-chasse-de-nuit', 'brin-envol', 'brin-rafale-de-plumes', 'brin-brindille', 'brin-plumes-douces', 'brin-contre-vent', 'brin-tir-courbe', 'brin-tir-feuille', 'brin-plongeon', 'brin-aile-d-ombre', 'brin-coup-d-aile', 'brin-plume-cachee', 'brin-feuille-cachee', 'brin-tir-plume', 'brin-oeil-percant'],
    2: ['brin-tir-percant', 'brin-salve', 'brin-clouage', 'brin-feuille-tranchante', 'brin-vue-percante', 'brin-plumes-coupantes'],
    3: ['brin-vision-nocturne', 'brin-carquois', 'brin-patience', 'brin-feinte-ailee', 'brin-oeil-de-nuit', 'brin-embuscade'],
    4: ['brin-longue-portee', 'brin-arc-tendu', 'brin-nuee-de-plumes', 'brin-vol-silencieux', 'brin-serres-d-ombre', 'brin-ombre-furtive'],
    5: ['brin-vol-plane', 'brin-retour-de-fleche', 'brin-bourrasque', 'brin-rapace-plongeant', 'brin-voile-d-ombre', 'brin-plume-boomerang'],
    6: ['brin-feuilles-soignantes', 'brin-ombre-chasseuse', 'brin-vigilance', 'brin-envol-spectral', 'brin-sentinelle', 'brin-tisse-ombre'],
    7: ['brin-tempete-de-plumes', 'brin-cri-spectral', 'brin-perchoir', 'brin-ombre-tisseuse', 'brin-fleche-fatale'],
    8: ['brin-plumage-spectral', 'brin-plumes-aiguisees', 'brin-pluie-de-fleches', 'brin-oeil-du-rapace'],
    9: ['brin-grand-envol', 'brin-ombre-percante', 'brin-retour-des-fleches'],
    10: ['brin-tir-de-l-aube', 'brin-chasse-royale'],
  },
  cremy: {
    1: ['crem-etoile-filante', 'crem-glacage', 'crem-mur-de-creme', 'crem-doux-baiser', 'crem-charme-sucre', 'crem-graine-sucree', 'crem-fleur-de-sucre', 'crem-voeu', 'crem-eclat-sucre', 'crem-tempete-sucree', 'crem-repasse-en-cuisine', 'crem-bisou', 'crem-croc-sucre', 'crem-cuilleree', 'crem-pirouette', 'crem-gaufrette', 'crem-chantilly', 'crem-vive-attaque', 'crem-poussiere-etoile', 'crem-sorbet', 'crem-etoile-sucre', 'crem-degustation', 'crem-enfourner', 'crem-pate-feuilletee', 'crem-coup-de-rouleau'],
    2: ['crem-creme-fouettee', 'crem-calinerie', 'crem-noeud-ruban', 'crem-creme-glacee', 'crem-coeur-fondant', 'crem-fournee-express', 'crem-prechauffage'],
    3: ['crem-arome-doux', 'crem-bouclier-patissier', 'crem-aromatherapie', 'crem-regard-doux', 'crem-fraise-glacee', 'crem-mie-doree', 'crem-minuteur'],
    4: ['crem-parfum-gourmand', 'crem-trefle-porte-bonheur', 'crem-danse-fleurs', 'crem-voile-aroma', 'crem-gourmand', 'crem-vampibaiser', 'crem-four-a-bois', 'crem-tarte-tatin'],
    5: ['crem-vitrine', 'crem-boucle-sucree', 'crem-ruban-feerique', 'crem-tourbillon-creme', 'crem-meteores', 'crem-croute-doree', 'crem-pain-perdu'],
    6: ['crem-recette-maison', 'crem-gateau-etage', 'crem-fondant', 'crem-chef-patissier'],
    7: ['crem-gourmandise', 'crem-constellation', 'crem-arc-en-ciel', 'crem-fournee-royale'],
    8: ['crem-creme-montee', 'crem-piece-montee', 'crem-aura-sucree', 'crem-grand-four'],
    9: ['crem-double-creme', 'crem-explosion-saveurs', 'crem-piece-de-resistance'],
    10: ['crem-final-gourmand', 'crem-trefle-quatre-feuilles'],
  },
  zeraora: {
    1: ['zer-allumage', 'zer-eclair', 'zer-vif-eclair', 'zer-double-pied', 'zer-pied-voltige', 'zer-crocs-eclair', 'zer-toile-elek', 'zer-garde-large', 'zer-hate', 'zer-rayon-signal', 'zer-ombre-portee', 'zer-feinte', 'zer-griffe', 'zer-mach-punch', 'zer-recharge', 'zer-plaie-croix', 'zer-electrocution', 'zer-groz-yeux', 'zer-regard-noir', 'zer-coup-bas', 'zer-pisto-poing', 'zer-dynamo-poing', 'zer-poing-eclair', 'zer-cage-eclair', 'zer-demi-tour', 'zer-aiguisage', 'zer-garde-statique', 'zer-rideau-electrik', 'zer-sprint-statique', 'zer-vive-attaque', 'zer-chargeur', 'zer-machoire-electrique', 'zer-eclair-fou', 'zer-decharge', 'zer-courant-continu', 'zer-foudroiement', 'zer-reperage', 'zer-charge-foudre', 'zer-vitesse-extreme'],
    2: ['zer-electacle', 'zer-lame-de-minuit', 'zer-ombre-traquante', 'zer-influx', 'zer-reflexe-volt', 'zer-reacteur-plasma'],
    3: ['zer-tranche-nuit', 'zer-mauvais-oeil', 'zer-uppercut', 'zer-pas-eclair', 'zer-traque', 'zer-fatal-foudre', 'zer-appel-plasma'],
    4: ['zer-regard-medusant', 'zer-close-combat', 'zer-onde-de-choc', 'zer-bouclier-plasma', 'zer-electro-toile', 'zer-champ-magnetique'],
    5: ['zer-puissance', 'zer-danse-lames', 'zer-surcharge', 'zer-arc-electrique', 'zer-coup-de-grace', 'zer-tonnerre'],
    6: ['zer-turbo-charge', 'zer-hallali', 'zer-morsure-plasma', 'zer-contre-courant', 'zer-instinct-traqueur'],
    7: ['zer-danse-plasma', 'zer-tempete-plasma', 'zer-proie', 'zer-coup-fulgurant'],
    8: ['zer-surtension', 'zer-sentence', 'zer-survoltage'],
    9: ['zer-foudre-latente', 'zer-predateur'],
    10: ['zer-foudre-celeste'],
  },
  mew: {
    1: ['mew-corruption', 'mew-pixel-mort', 'mew-ctrl-z', 'mew-songe', 'mew-reve-eveille', 'mew-poussiere-de-lune', 'mew-nuage-duveteux', 'mew-creativite', 'mew-morphing', 'mew-choc-mental', 'mew-metronome', 'mew-psyko', 'mew-ultimapoing', 'mew-moi-d-abord', 'mew-mur-lumiere', 'mew-copietype', 'mew-relais', 'mew-bouclier', 'mew-amnesie', 'mew-protection', 'mew-meteores', 'mew-choc-psy', 'mew-vibraqua', 'mew-rayon-charge'],
    2: ['mew-copier-coller', 'mew-fuite-memoire', 'mew-sauvegarde-corrompue', 'mew-ecran-bleu', 'mew-berceuse-lunaire', 'mew-songe-prophetique', 'mew-hate', 'mew-repos', 'mew-clonage', 'mew-ball-ombre', 'mew-boule-elek', 'mew-feu-ensorcele', 'mew-poing-de-feu', 'mew-poing-eclair', 'mew-poing-glace'],
    3: ['mew-marchand-de-sable', 'mew-sommeil-profond', 'mew-tour-de-magie', 'mew-eco-sphere', 'mew-lance-flammes', 'mew-vibrobscur', 'mew-draco-choc', 'mew-plaquage', 'mew-facade', 'mew-coup-main'],
    4: ['mew-missingno-sauvage', 'mew-code-source', 'mew-debordement', 'mew-reve-lucide', 'mew-telekinesie', 'mew-luminocanon', 'mew-feu-follet', 'mew-danse-lames', 'mew-gonflette', 'mew-provoc', 'mew-encore', 'mew-interversion'],
    5: ['mew-missing-number', 'mew-monde-des-reves', 'mew-aurasphere', 'mew-mur-de-fer', 'mew-change-eclair', 'mew-ebullition', 'mew-canicule', 'mew-possessif', 'mew-tenacite', 'mew-vol'],
    6: ['mew-prescience', 'mew-vampi-poing', 'mew-direct-toxik', 'mew-eboulement', 'mew-lame-de-roc', 'mew-psykoudboul', 'mew-casse-brique', 'mew-pietisol'],
    7: ['mew-machination', 'mew-champ-psychique', 'mew-tunnel', 'mew-aboiement', 'mew-echange', 'mew-mimique', 'mew-degommage'],
    8: ['mew-distorsion', 'mew-ultralaser', 'mew-ultimawashi', 'mew-damocles', 'mew-tera-explosion', 'mew-force-ajoutee', 'mew-vaste-pouvoir'],
    9: ['mew-giga-impact', 'mew-exploforce', 'mew-plenitude', 'mew-deflagration'],
    10: ['mew-lance-soleil', 'mew-seisme'],
  },
};

/** Objets tenus débloqués à chaque niveau (les objets communs sont toujours disponibles). */
export const RELIC_UNLOCKS: Partial<Record<CharacterId, Record<number, string[]>>> = {
  riolu: { 2: ['plaque-poing'], 3: ['griffe-rasoir'], 4: ['gant-punch'], 6: ['bandeau'], 7: ['plaque-fer'], 9: ['lucarite'] },
  kangourex: { 2: ['poing-chance'], 4: ['masse-os'], 6: ['kangourexite'], 8: ['balle-fer'] },
  vipelierre: { 2: ['graine-herbe'], 4: ['herbe-miroir'], 7: ['piquants'] },
  caninos: { 2: ['roche-chaude'], 4: ['pierrallegee'], 7: ['croc-rasoir'] },
  mew: { 2: ['graine-psy'], 4: ['lentille-zoom'], 7: ['rosee-ame'] },
  quelorior: { 2: ['poudre-metal'], 4: ['encens-veine'], 7: ['poudre-vite'] },
  mime: { 2: ['poudre-claire'], 4: ['herbe-mental'], 7: ['room-service'] },
  duo: { 2: ['aimant'], 4: ['graine-electrik'], 7: ['balle-lumiere'] },
  evoli: { 3: ['pierre-stase'] },
  zorua: { 2: ['joyau-tenebres'], 5: ['herbe-illusion'], 8: ['masque-rechange'] },
  munja: { 2: ['tissu-fauche'], 4: ['rune-purifiante'], 6: ['poudre-argentee'], 8: ['pierre-nuit'] },
  zeraora: { 2: ['marque-chasseur'] },
  brindibou: { 3: ['carquois'], 6: ['lentille-visee'] },
  cremy: { 3: ['vitrine-sucree'], 6: ['fouet-patissier'] },
  porygon: { 2: ['cable-link'], 5: ['oeuf-corrompu'], 8: ['kit-developpeur'] },
};

export function unlockedRelics(character: CharacterId, level: number): string[] {
  const table = RELIC_UNLOCKS[character] ?? {};
  return Object.entries(table).filter(([l]) => Number(l) <= level).flatMap(([, ids]) => ids);
}

export function levelFor(exp: number): number {
  let lvl = 1;
  for (let i = 0; i < LEVEL_EXP.length; i++) if (exp >= LEVEL_EXP[i]) lvl = i + 1;
  return lvl;
}

export function unlockedCards(character: CharacterId, level: number): string[] {
  const table = UNLOCKS[character] ?? {};
  return Object.entries(table).filter(([l]) => Number(l) <= level).flatMap(([, ids]) => ids);
}

/** Barème de l'EXP gagnée pendant une run. */
export const EXP_TABLE = { etage: 10, combat: 5, dominant: 25, duel: 25, gardien: 60, dialga: 150, evenement: 5, shiny: 20, victoire: 200 };

export interface ExpLine { label: string; count?: number; each?: number; amount: number }

/** Détail ligne par ligne de l'EXP d'une run (affiché à l'écran de fin). */
export function expBreakdown(r: {
  floor: number; combatsWon: number; elitesDefeated: number; duelsWon: number; bossNames: string[];
  eventsSeen: number; shiniesMet: number; relics: string[];
}, victory: boolean): { lines: ExpLine[]; total: number } {
  const T = EXP_TABLE;
  const lines: ExpLine[] = [];
  const add = (label: string, count: number, each: number) => { if (count > 0) lines.push({ label, count, each, amount: count * each }); };
  add('Étages montés', r.floor, T.etage);
  add('Combats gagnés', r.combatsWon, T.combat);
  add('Pokémon dominants vaincus', r.elitesDefeated, T.dominant);
  add('Duels gagnés', r.duelsWon, T.duel);
  for (const n of r.bossNames) lines.push({ label: `Gardien vaincu : ${n}`, amount: /dialga/i.test(n) ? T.dialga : T.gardien });
  add('Événements explorés', r.eventsSeen, T.evenement);
  add('Pokémon chromatiques croisés', r.shiniesMet, T.shiny);
  if (victory) lines.push({ label: 'Tour du Temps conquise !', amount: T.victoire });
  let total = lines.reduce((s, l) => s + l.amount, 0);
  if (r.relics.includes('oeuf-chance') && total > 0) {
    const bonus = Math.floor(total * 0.5);
    lines.push({ label: 'Œuf Chance (+50 %)', amount: bonus });
    total += bonus;
  }
  return { lines, total };
}
