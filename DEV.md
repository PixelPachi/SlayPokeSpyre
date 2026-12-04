# Carte du code

| Où | Quoi |
| --- | --- |
| `src/core/types.ts` | Les 18 types, la table des faiblesses (×1,5 / ×0,5 / ×0,25) et le bonus de même type (×1,25) |
| `src/core/model.ts` | Modèle de données : cartes, effets, statuts, personnages, ennemis |
| `src/core/combat/` | Moteur de combat sans affichage, découpé en modules (voir « Architecture du moteur de combat » plus bas). On l'importe toujours via `core/combat` |
| `src/core/rng.ts` | Hasard avec graine |
| `src/core/run.ts` | État d'une run (PV, ₽, deck) et **génération de la carte** à embranchements (15 étages, 7 colonnes) |
| `src/data/cards.ts` | Cartes communes et des autres starters (ajouter une carte = ajouter une entrée) |
| `src/data/cards-riolu.ts` | **Les 79 cartes de Riolu** (4 de départ + 75 en récompense) (une par capacité que Riolu/Lucario peut apprendre) |
| `src/data/relics.ts` | **Objets tenus** : départ, objets de chaque Pokémon, objets communs (effets appliqués dans `core/combat/`) |
| `src/data/cards-neutres.ts` | **53 cartes neutres** que tous les Pokémon peuvent apprendre (types qu'aucun personnage n'a) |
| `src/data/unlocks.ts` | **EXP et déblocage** : niveau requis pour chaque carte, EXP gagnée en fin de run |
| `src/core/save.ts` | Sauvegarde de la progression dans le navigateur |
| `src/data/characters.ts` | Les 5 personnages : PV, talent, deck de départ |
| `src/data/enemies.ts` | **Tous les ennemis** et les rencontres par zone (combats, élites, gardien) |
| `src/data/zones.ts` | **Zones** : ennemis, élite, gardien, fond de combat et couleurs de chaque zone |
| `src/data/events.ts` | **Événements mystères** (nœuds « ? ») |
| `src/ui/map-view.ts` | Écran de la carte de l'acte |
| `src/ui/node-views.ts` | Récompenses, Centre Pokémon, Marché Kecleon, événement, trésor, fin de run |
| `src/ui/card.ts`, `src/ui/run-ui.ts` | Rendu d'une carte, barre du haut, fenêtre du deck |
| `src/ui/select-view.ts` | Écran de sélection du personnage |
| `src/ui/combat-view.ts` | Écran de combat : rendu, glisser-déposer, chiffres flottants |
| `src/ui/labels.ts` | Textes des statuts, couleurs des types, texte des cartes |
| `src/ui/style.css` | Tout le style |
| `src/main.ts` | Enchaînement des écrans |
| `public/sprites/` | Sprites PokeAPI fixes, téléchargés par `npm run sprites` (le Pokémon du joueur utilise son sprite de face, retourné vers les ennemis) |
| `public/illustrations/` | Illustrations des écrans de sélection |
| `src/assets/cartes/illustrations/` | Illustrations des cartes (résolues par le nom de la carte, voir `src/ui/card-assets.ts`) : `neutres/` (sans Pokémon, cartes du joueur), `ennemis/` (sans Pokémon, ennemis seulement), `<perso>/` (avec le Pokémon), `<perso>/<skin>/` (cartes d'un skin, dossier = id du skin) |
| `src/assets/cartes/illustrations-non-utilisees/` | Illustrations mises de côté (aucune carte ne les utilise, non chargées par le jeu) |
| `public/backgrounds/` | Fonds de combat des zones (images Gemini, liste dans GEMINI.md) |
| `tests/` | Tests des règles (Vitest) |

## Architecture du moteur de combat (`src/core/combat/`)

`index.ts` réexporte exactement l'API publique de l'ancien `combat.ts` (`Combat`, `makeDeck`, `computeDamage`, `HAND_SIZE`, `MAX_HAND`, `BASE_ENERGY`, `SHINY_CHANCE` et les types) : les imports `core/combat` ne changent pas.

| Fichier | Rôle |
| --- | --- |
| `engine.ts` | La classe `Combat` : état (champs), constructeur, quelques méthodes centrales (`has`, `relicFired`, journal, `checkEnd`) et des méthodes d'une ligne qui délèguent aux modules |
| `types.ts` / `constants.ts` / `utils.ts` | Types publics, constantes (taille de main, gemmes, plaques…), petites fonctions pures (`makeDeck`, `technicien`…) |
| `damage.ts` | `computeDamage` (pur), bonus des objets, aperçus de dégâts des cartes et des intentions |
| `hp.ts` | Dégâts reçus, pertes de PV, soins, Protection, Aura |
| `cards.ts` | Coût, jouabilité, `play` / `playCard`, pioche, choix, baies, PA |
| `turns.ts` | Début / fin du tour du joueur, fin du tour ennemi, trames du Tisserand |
| `enemy-ai.ts` | Action d'un ennemi, intentions, Miroir Originel, gardiens (talents, phases, invocations) |
| `chroma.ts`, `duo.ts`, `field.ts`, `familiar.ts` | Skin chromatique, Duo Posipi/Négapi, météo et terrains, Bébé Kangourex |
| `effects/` | Effets de carte : `index.ts` = table « kind → gestionnaire » (remplace l'ancien `switch`), une famille par fichier (`attack`, `defense`, `status`, `cards-flow`, `resources`, `duo-baby`) |
| `statuses/` | Statuts : `index.ts` = moteur générique (pose, début/fin de tour, multiplicateurs de dégâts) ; `apply-rules.ts` = objets/terrains/gardiens qui modifient une pose (liste ordonnée) ; familles `dots`, `durations`, `walls`, `shields`, `skip-turn`, `stats`, `modifiers` ; fichiers dédiés `confusion`, `ligote`, `concentration` |

Règles :
- Les modules exportent des fonctions `fn(c: Combat, …)` et n'importent `Combat` qu'en `import type` : seul `engine.ts` les importe à l'exécution, donc aucun import circulaire (vérifiable avec `madge --circular` en ignorant les imports de type).
- Les membres de `Combat` marqués `@internal` sont utilisés par les modules : l'interface ne doit pas s'en servir.
- **Ajouter un effet de carte** : ajouter son `kind` dans `model.ts`, puis son gestionnaire dans la famille qui convient sous `effects/`.
- **Ajouter un statut** : l'ajouter à `StatusId`, puis brancher son comportement dans la famille qui convient (DOT dans `dots.ts`, durée dans `durations.ts`…) ou dans un fichier dédié s'il est complexe ; un objet qui modifie la pose d'un statut va dans `apply-rules.ts`.
- L'ordre des règles et des multiplicateurs compte (arrondis, tirages aléatoires) : ne pas les réordonner.

## Règles déjà en place

- Tour : Protection remise à 0, 3 PA, statuts de début de tour, pioche de 5 ; défausse de la main en fin de tour ; la défausse est mélangée quand la pioche est vide.
- Dégâts : base + Attaque → ×1,25 si même type → table des types → Paralysie / Brûlure de l'attaquant (×0,75) → Peur du défenseur (×1,5) → murs du défenseur (×0,5) → arrondi à l'inférieur. Ça vaut aussi pour les ennemis.
- Aura (Riolu) : chaque PV perdu donne 1 Aura (pas les dégâts bloqués) ; la prochaine attaque ajoute l'Aura au premier coup puis la remet à 0. Justicier : 3 Aura au début du combat.
- Ennemis : action tirée au hasard selon les poids, jamais 3 fois la même de suite ; intention affichée à l'avance ; 1 chance sur 50 d'être chromatique.
- Carte de l'acte : 6 chemins qui ne se croisent pas ; étage 1 = combats, étage 9 = trésor, étage 15 = Centre Pokémon ; pas d'élite ni de Centre avant l'étage 6 ; jamais deux Centres, Marché Kecleon ou élites à la suite ; le gardien au-dessus.
- Récompenses : ₽ (combat 10-20, élite 25-35, gardien 95-105, doublés si un ennemi était chromatique) et 1 carte parmi 3 (60 % commune, 37 % peu commune, 3 % rare qui monte à chaque récompense sans rare).
- Centre Pokémon : soigner 30 % des PV max ou améliorer une carte. Marché Kecleon : 5 cartes (une à -50 %), oublier une carte (75 ₽, +25 à chaque fois). Trésor : en attendant les objets tenus, des ₽ et une carte.
- Les cartes se jouent uniquement en les tirant : flèche de ciblage vers l'ennemi, ou glisser vers le haut pour les cartes sans cible.
- Talents (pouvoirs) : effets pour tout le combat (Plénitude : +Aura par tour ; Lire-Esprit : cartes à 0 PA si le tour commence avec 30 Aura).
- EXP de fin de run : 10 par étage, 25 par Pokémon dominant, 60 par gardien ; 10 niveaux par Pokémon, chaque niveau débloque des cartes dans les récompenses.
- Objets tenus : chaque Pokémon commence avec le sien (Riolu : Ceinture Noire), en débloque d'autres par niveau, et les objets communs sont toujours possibles. On les obtient au trésor, sur les Pokémon dominants et au Marché Kecleon.
- Zones : à chaque acte, une zone est tirée au hasard (acte 1 : Forêt de Jade, Bois aux Chênes, Bois Clématis, Forêt de Vestigion, Forêt d'Empoigne). La carte de l'acte est générée au hasard à chaque run.
- Cartes neutres : 12 % de chances par emplacement de récompense, 2 au Marché Kecleon ; Mew peut toutes les avoir.
- Déjà prévus dans le moteur : Contestation (Vipélierre), Intimidation (Caninos), Vampigraine, mots-clés Épuisée / Conservée / Éphémère / Innée / Injouable.

## Ajouter un sprite

1. Ajouter le numéro Pokédex dans `scripts/sprites.json` (front, back, shiny, artwork) ou le nom d'objet (items).
2. `npm run sprites`.
3. Uniquement des PNG fixes : jamais les dossiers `animated` ou `showdown`.
