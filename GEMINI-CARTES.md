# Cartes — images à générer avec Gemini

Les cartes reprennent la disposition des cartes de Slay the Spire : **coût en haut à gauche, nom de la capacité dans un bandeau en haut, illustration au milieu, catégorie (Attaque / Technique / Talent) sur une plaque à la pointe de l'illustration, description en dessous.**
Le jeu écrit lui-même le coût, le nom, la catégorie, le type et la description : les images ne doivent contenir **aucun texte ni chiffre**.

Dépose les images dans le dépôt, dans les dossiers indiqués (ou envoie-les dans la conversation) : le jeu les utilise automatiquement. Tant qu'une image manque, la carte garde son cadre dessiné et l'icône de sa catégorie.

## 1. Les cadres (6 images)

Dossier : `src/assets/cartes/cadres/`, format portrait **750 × 1050** (5:7), PNG.

Prompt commun :

> Cadre de carte à jouer vide pour un jeu vidéo deckbuilder, vue de face, format portrait 5:7, style peint à la main, bords légèrement biseautés. Aucun texte, aucun chiffre, aucun personnage. Disposition exacte : une bordure épaisse de la couleur indiquée tout autour ; en haut, un large bandeau-parchemin gris argenté horizontal qui dépasse un peu des deux côtés de la carte, avec deux petites pointes recourbées vers le bas à ses extrémités (le bandeau occupe la hauteur entre 4 % et 17 % de la carte) ; en haut à gauche, un médaillon rond vide qui chevauche le coin de la carte (environ 22 % de la largeur) ; au centre, une fenêtre d'illustration vide et unie gris foncé, encadrée d'argent, qui va de 15 % à 58 % de la hauteur et de 9 % à 91 % de la largeur, dont le bas forme une pointe vers le centre ; à la pointe, une petite plaque argentée vide horizontale ; sous la fenêtre, jusqu'en bas, un grand panneau uni brun-violet très foncé pour le texte. Fond blanc uni autour de la carte.

Puis préciser la couleur :

| Fichier | Cartes | Couleur à ajouter au prompt | Fait |
| --- | --- | --- | --- |
| `riolu.png` | Riolu | Bordure **bleu roi** profond, petits motifs de flamme d'aura bleue gravés dans la bordure, médaillon bleu et noir. | ☑ |
| `vipelierre.png` | Vipélierre | Bordure **vert feuille**, motifs de lianes et de feuilles gravés dans la bordure, médaillon vert et or. | ☑ |
| `kangourex.png` | Kangourex | Bordure **brun chaud** façon cuir, motifs de petites empreintes gravés dans la bordure, médaillon brun et crème. | ☑ |
| `caninos.png` | Caninos | Bordure **rouge vif**, motifs de flammes gravés dans la bordure, médaillon rouge et orange. | ☑ |
| `mew.png` | Mew | Bordure **rose pastel**, motifs de bulles et d'hélices d'ADN gravés dans la bordure, médaillon rose et violet. | ☑ |
| `neutre.png` | Cartes neutres | Bordure **gris acier**, motifs géométriques sobres gravés dans la bordure, médaillon gris et argent. | ☑ |

Quand les cadres seront faits, envoie-les-moi : j'ajusterai la position du nom, du coût et de la description pour qu'ils tombent pile dans les zones du cadre.

## 2. Les illustrations des capacités (1568 images)

Dossier : `src/assets/cartes/illustrations/`, format paysage **800 × 600** (4:3). Où déposer l'image : `neutres/<slug>.webp` pour une version sans Pokémon utilisée par des cartes du joueur (elle sert à tous les Pokémon qui apprennent la capacité, par exemple Façade), `ennemis/<slug>.webp` pour une version sans Pokémon réservée aux ennemis, `<perso>/<slug>.webp` pour une version dessinée avec le Pokémon du personnage, et `<perso>/<skin>/<slug>.webp` pour une carte propre à un skin (id du skin dans `src/data/skins.ts`).

Prompt commun :

> Illustration pour une carte de jeu vidéo, format paysage 4:3, style illustration anime peinte façon artwork officiel Pokémon, couleurs vives, cadrage serré et dynamique. Aucun texte, aucun logo. Fond sombre et flou qui fait ressortir l'action.

Puis, selon la colonne « Pokémon dans l'image » :

- **Capacité exclusive (1256 images)** — un seul personnage l'apprend, il apparaît dans l'image : *« Le Pokémon <nom> lance la capacité <capacité> : <ambiance visuelle>. Le Pokémon est fidèle à son apparence officielle, en pleine action, l'effet de la capacité occupe une grande partie de l'image. »*
- **Capacité partagée (312 images)** — plusieurs Pokémon l'apprennent, l'image sert pour tous : *« Capacité <capacité> : <ambiance visuelle>. Aucun Pokémon ni personnage : on montre la capacité elle-même (énergie, élément, impact, geste). »*

Mew utilise les cartes de tous les personnages : une capacité que seuls Riolu et Mew apprennent (comme Aurasphère) montre Riolu, et Mew n'apparaît que sur ses propres capacités (Morphing, Métronome…).

| Fichier | Capacité | Type · catégorie | Utilisée par | Pokémon dans l'image | Ambiance visuelle | Fait |
| --- | --- | --- | --- | --- | --- | --- |
| `abattage.png` | Abattage | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `abime.png` | Abîme | Sol · Attaque | Neutre | Aucun (capacité seule) | terre, sable, roches qui jaillissent du sol | ☐ |
| `aboiement.png` | Aboiement | Ténèbres · Attaque | Caninos, Mew | **Caninos** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `abri.png` | Abri | Normal · Technique | Neutre, Munja | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `abri-de-soie.png` | Abri de Soie | Psy · Technique | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `abus-de-pouvoir.png` | Abus de Pouvoir | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `acceleration.png` | Accélération | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `acidarmure.png` | Acidarmure | Poison · Technique | Neutre | Aucun (capacité seule) | liquide et fumée violets, bulles toxiques | ☐ |
| `acide.png` | Acide | Poison · Attaque | Neutre | Aucun (capacité seule) | liquide et fumée violets, bulles toxiques | ☐ |
| `adaptation.png` | Adaptation | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `adaptation-des-gardiens.png` | Adaptation des Gardiens | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `aeromax-plume.png` | Aéromax Plume | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `aeropique.png` | Aéropique | Vol · Attaque | Riolu, Vipélierre, Kangourex, Caninos | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `affilage.png` | Affilage | Normal · Technique | Riolu | **Riolu** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `agilite.png` | Agilité | Psy · Technique | Caninos, Munja | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `aiguille-du-destin.png` | Aiguille du Destin | Psy · Attaque | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `aiguillon-volt.png` | Aiguillon Volt | Électrik · Attaque | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `aiguisage.png` | Aiguisage | Ténèbres · Talent | Neutre | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `aile-d-acier.png` | Aile d'Acier | Acier · Attaque | Neutre, Munja | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `aile-d-ombre.png` | Aile d'Ombre | Spectre · Attaque | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ailes-bourdonnantes.png` | Ailes Bourdonnantes | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `aire-d-herbe.png` | Aire d'Herbe | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `alambic.png` | Alambic | Poison · Talent | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `allumage.png` | Allumage | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `ame.png` | Âme | Spectre · Technique | Caninos, Munja | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `ame-ardente.png` | Âme Ardente | Spectre · Attaque | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ame-gardienne.png` | Âme Gardienne | Spectre · Technique | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ame-maudite.png` | Âme Maudite | Spectre · Technique | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ame-tourmentee.png` | Âme Tourmentée | Spectre · Statut | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `amnesie.png` | Amnésie | Psy · Statut | Neutre, Mew | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `amour-fou.png` | Amour Fou | Fée · Talent | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `anneau-hydro.png` | Anneau Hydro | Eau · Talent | Neutre | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `anneaux-d-argent.png` | Anneaux d’Argent | Ténèbres · Talent | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `anneaux-lunaires.png` | Anneaux Lunaires | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `anti-soin.png` | Anti-Soin | Psy · Technique | Neutre | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `apocalypsis-luminis.png` | Apocalypsis Luminis | Psy · Attaque | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `appat.png` | Appât | Normal · Technique | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `appel-des-ames.png` | Appel des Âmes | Spectre · Technique | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `appel-du-plasma.png` | Appel du Plasma | Électrik · Talent | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `apres-vous.png` | Après Vous | Normal · Technique | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `aqua-garde.png` | Aqua-Garde | Eau · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `aqua-jet.png` | Aqua-Jet | Eau · Attaque | Neutre | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `aqua-queue.png` | Aqua-Queue | Eau · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `arc-electrique.png` | Arc Électrique | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `arc-tendu.png` | Arc Tendu | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `arc-volt.png` | Arc Volt | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `arc-voltaique.png` | Arc Voltaïque | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `arc-en-ciel-sucre.png` | Arc-en-Ciel Sucré | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `ardeur.png` | Ardeur | Feu · Technique | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `ardeur-rocheuse.png` | Ardeur Rocheuse | Roche · Attaque | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `armure.png` | Armure | Normal · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `armure-liquide.png` | Armure Liquide | Eau · Technique | Évoli | **Évoli** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `armure-magma.png` | Armure Magma | Feu · Technique | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `aromabrume.png` | Aromabrume | Fée · Technique | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `aromate-assure.png` | Aromate Assuré | Eau · Technique | Vipélierre | **Vipélierre** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `aromate-calme.png` | Aromate Calme | Fée · Technique | Vipélierre | **Vipélierre** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `aromate-jovial.png` | Aromate Jovial | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `aromate-modeste.png` | Aromate Modeste | Glace · Technique | Vipélierre | **Vipélierre** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `aromate-rigide.png` | Aromate Rigide | Feu · Attaque | Vipélierre | **Vipélierre** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `aromate-serieux.png` | Aromate Sérieux | Normal · Technique | Vipélierre | **Vipélierre** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `aromatherapie.png` | Aromathérapie | Plante · Technique | Vipélierre, Posipi & Négapi, Crèmy | Aucun (capacité seule) | lianes, feuilles, graines et lumière verte | ☐ |
| `arome-doux.png` | Arôme Doux | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `arome-du-tournoi.png` | Arôme du Tournoi | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `arrachage.png` | Arrachage | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `arrache-plume.png` | Arrache-Plume | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `arret-du-temps.png` | Arrêt du Temps | Acier · Technique | Neutre | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `assaut-du-petit.png` | Assaut du Petit | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `assistance.png` | Assistance | Normal · Technique | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `assortiment-de-wagashi.png` | Assortiment de Wagashi | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `atelier-des-lutins.png` | Atelier des Lutins | Normal · Talent | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `atout.png` | Atout | Normal · Technique | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `atout-evolutif.png` | Atout Évolutif | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `attaque-combinee.png` | Attaque Combinée | Combat · Attaque | Neutre | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `atterrissage.png` | Atterrissage | Vol · Technique | Neutre | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `attraction.png` | Attraction | Normal · Technique | Vipélierre, Caninos | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `aube-ardente.png` | Aube Ardente | Fée · Attaque | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `aura-ardente.png` | Aura Ardente | Feu · Technique | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `aura-de-midi.png` | Aura de Midi | Psy · Technique | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `aura-ecarlate.png` | Aura Écarlate | Combat · Technique | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `aura-sucree.png` | Aura Sucrée | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `aura-terrifiante.png` | Aura Terrifiante | Ténèbres · Talent | Riolu | **Riolu** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `aurasphere.png` | Aurasphère | Combat · Attaque | Riolu, Mew | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `aurasphere-spatiale.png` | Aurasphère Spatiale | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `aurore.png` | Aurore | Normal · Technique | Caninos | **Caninos** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `aurore-vive.png` | Aurore Vive | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `avalanche.png` | Avalanche | Glace · Attaque | Kangourex, Caninos | Aucun (capacité seule) | cristaux de glace, givre, brume froide bleutée | ☐ |
| `avalanche-givree.png` | Avalanche Givrée | Glace · Attaque | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `babil.png` | Babil | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `baguettes-agiles.png` | Baguettes Agiles | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `baillement.png` | Bâillement | Normal · Technique | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `bain-de-soleil.png` | Bain de Soleil | Plante · Technique | Évoli | **Évoli** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `baiser-charmeur.png` | Baiser Charmeur | Fée · Attaque | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `baiser-volant.png` | Baiser Volant | Fée · Attaque | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `balayage.png` | Balayage | Combat · Attaque | Riolu, Kangourex | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `balayette.png` | Balayette | Combat · Attaque | Riolu, M. Mime | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `ball-glace.png` | Ball’Glace | Glace · Attaque | Munja | **Munja** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `ball-meteo.png` | Ball’Météo | Normal · Attaque | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ball-ombre.png` | Ball'Ombre | Spectre · Attaque | Riolu, Kangourex, Mew, M. Mime, Munja | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `balle-graine.png` | Balle Graine | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `banco.png` | Banco ! | Normal · Attaque | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `banquet-d-ames.png` | Banquet d’Âmes | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `barricade.png` | Barricade | Normal · Technique | M. Mime | **M. Mime** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `barriere-spatiale.png` | Barrière Spatiale | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `baume.png` | Baume | Plante · Technique | Neutre | Aucun (capacité seule) | lianes, feuilles, graines et lumière verte | ☐ |
| `bec-rapace.png` | Bec Rapace | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `belier.png` | Bélier | Normal · Attaque | Riolu, Vipélierre, Caninos | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `berceuse.png` | Berceuse | Normal · Technique | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `berceuse-du-champion.png` | Berceuse du Champion | Normal · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `berceuse-lunaire.png` | Berceuse Lunaire | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `betise.png` | Bêtise | Ténèbres · Attaque | Munja | **Munja** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `bise-glaciale.png` | Bise Glaciale | Glace · Attaque | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `bisou.png` | Bisou | Fée · Technique | Riolu, Crèmy | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `bisou-soignant.png` | Bisou Soignant | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `blabla-dodo.png` | Blabla Dodo | Normal · Technique | Vipélierre, Caninos | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `blizzard.png` | Blizzard | Glace · Attaque | Neutre | Aucun (capacité seule) | cristaux de glace, givre, brume froide bleutée | ☐ |
| `blizzard-eternel.png` | Blizzard Éternel | Glace · Attaque | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `bluff.png` | Bluff | Normal · Attaque | Kangourex, M. Mime | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `boite-de-chocolats.png` | Boîte de Chocolats | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `bomb-beurk.png` | Bomb-Beurk | Poison · Attaque | Neutre | Aucun (capacité seule) | liquide et fumée violets, bulles toxiques | ☐ |
| `bonbon-coeur.png` | Bonbon Cœur | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `bond-vif.png` | Bond Vif | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `bouchee-delicate.png` | Bouchée Délicate | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `boucle-sucree.png` | Boucle Sucrée | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `bouclier.png` | Bouclier | Psy · Technique | Mew, Posipi & Négapi, M. Mime | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `bouclier-d-ames.png` | Bouclier d’Âmes | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `bouclier-de-lave.png` | Bouclier de Lave | Feu · Technique | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `bouclier-de-nacre.png` | Bouclier de Nacre | Eau · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `bouclier-ionique.png` | Bouclier Ionique | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `bouclier-maternel.png` | Bouclier Maternel | Normal · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `bouclier-negatif.png` | Bouclier Négatif | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `bouclier-patissier.png` | Bouclier Pâtissier | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `bouclier-plasma.png` | Bouclier Plasma | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `bouclier-plume.png` | Bouclier Plume | Vol · Technique | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `bouclier-royal.png` | Bouclier Royal | Acier · Technique | Riolu | **Riolu** lance la capacité | métal brillant, reflets argentés, étincelles | ☐ |
| `boul-armure.png` | Boul'Armure | Normal · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `boule-de-poils.png` | Boule de Poils | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `boule-elek.png` | Boule Élek | Électrik · Attaque | Mew | **Mew** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `boule-scintillante.png` | Boule Scintillante | Glace · Technique | Munja | **Munja** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `bourdon.png` | Bourdon | Insecte · Attaque | Neutre | Aucun (capacité seule) | élytres, fils de soie, nuée verte | ☐ |
| `bourrasque.png` | Bourrasque | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `boutefeu.png` | Boutefeu | Feu · Attaque | Caninos, Évoli | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `braise-maudite.png` | Braise Maudite | Feu · Statut | Neutre | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `braises-vives.png` | Braises Vives | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `brasier-des-gardiens.png` | Brasier des Gardiens | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `brasier-eternel.png` | Brasier Éternel | Feu · Talent | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `brasier-interieur.png` | Brasier Intérieur | Feu · Talent | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `brindille.png` | Brindille | Plante · Attaque | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `bris-de-glace.png` | Bris de Glace | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `brise-ame.png` | Brise-Âme | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `brise-ecran.png` | Brise-Écran | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `brise-glace.png` | Brise-Glace | Glace · Attaque | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `briseur-de-garde.png` | Briseur de Garde | Combat · Attaque | M. Mime | **M. Mime** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `brisures-de-chocolat.png` | Brisures de Chocolat | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `brochette-de-dango.png` | Brochette de Dango | Plante · Technique | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `broderie-astrale.png` | Broderie Astrale | Psy · Technique | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `brouhaha.png` | Brouhaha | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `brouillard.png` | Brouillard | Spectre · Technique | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `brouillard-noir.png` | Brouillard Noir | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `brume-acide.png` | Brume Acide | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `brume-apaisante.png` | Brume Apaisante | Eau · Technique | Évoli | **Évoli** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `brume-illusoire.png` | Brume Illusoire | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `brume-spectrale.png` | Brume Spectrale | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `bucher-des-ames.png` | Bûcher des Âmes | Spectre · Talent | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `buffet-du-champion.png` | Buffet du Champion | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `bug-d-affichage.png` | Bug d’Affichage | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `bulle-psychique.png` | Bulle Psychique | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `bulle-spatiale.png` | Bulle Spatiale | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `bulles-d-o.png` | Bulles d'O | Eau · Attaque | Neutre | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `bulles-marines.png` | Bulles Marines | Eau · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `cacao-amer.png` | Cacao Amer | Plante · Attaque | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `cache-cache.png` | Cache-Cache | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `cadeau.png` | Cadeau | Normal · Attaque | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `cadeau-surprise.png` | Cadeau Surprise | Normal · Technique | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `cage-electrique.png` | Cage Électrique | Électrik · Technique | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `cage-magnetique.png` | Cage Magnétique | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `cage-plasma.png` | Cage Plasma | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `cage-eclair.png` | Cage-Éclair | Électrik · Technique | Neutre | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `caillou.png` | Caillou | Normal · Attaque | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `calin-evolutif.png` | Câlin Évolutif | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `calin-gigamax.png` | Câlin Gigamax | Normal · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `calin-protecteur.png` | Câlin Protecteur | Normal · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `calin-repete.png` | Câlin Répété | Fée · Attaque | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `calinerie.png` | Câlinerie | Fée · Attaque | Kangourex, Caninos, Crèmy, Évoli | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `canicule.png` | Canicule | Feu · Attaque | Caninos, Mew | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `canon-graine.png` | Canon Graine | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `canopee.png` | Canopée | Plante · Technique | Évoli | **Évoli** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `carapace-de-roc.png` | Carapace de Roc | Roche · Technique | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `carapace-fantome.png` | Carapace Fantôme | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `carapace-spatiale.png` | Carapace Spatiale | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `carapace-vide.png` | Carapace Vide | Insecte · Talent | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `carnaval.png` | Carnaval | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `carquois.png` | Carquois | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `cascade.png` | Cascade | Eau · Attaque | Neutre | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `casse-brique.png` | Casse-Brique | Combat · Attaque | Riolu, Kangourex, Mew, M. Mime | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `catalyse.png` | Catalyse | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `cauchemar.png` | Cauchemar | Spectre · Statut | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `cauchemar-illusoire.png` | Cauchemar Illusoire | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `cendres.png` | Cendres | Feu · Statut | Neutre | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `cerise-confite.png` | Cerise Confite | Plante · Technique | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `chaine-maudite.png` | Chaîne Maudite | Acier · Statut | Neutre | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `chaleur-solaire.png` | Chaleur Solaire | Feu · Technique | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `champ-brumeux.png` | Champ Brumeux | Fée · Technique | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `champ-de-la-nuit.png` | Champ de la Nuit | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `champ-electrifie.png` | Champ Électrifié | Électrik · Technique | Neutre | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `champ-herbu.png` | Champ Herbu | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `champ-magnetique.png` | Champ Magnétique | Électrik · Talent | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `champ-magnetique-x.png` | Champ Magnétique X | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `champ-plus.png` | Champ Plus | Électrik · Talent | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `champ-psychique.png` | Champ Psychique | Psy · Talent | Mew, M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `champ-synchro.png` | Champ Synchro | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `chance-chromatique.png` | Chance Chromatique | Normal · Technique | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `change-eclair.png` | Change Éclair | Électrik · Attaque | Mew | **Mew** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `changement-de-costume.png` | Changement de Costume | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `chant-canon.png` | Chant Canon | Normal · Attaque | Vipélierre, Kangourex, Caninos, Zorua | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `chant-de-noel.png` | Chant de Noël | Fée · Technique | Munja | **Munja** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `chant-de-pluie.png` | Chant de Pluie | Eau · Technique | Évoli | **Évoli** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `chantilly.png` | Chantilly | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `charbon.png` | Charbon | Feu · Statut | Neutre | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `charbon-ardent.png` | Charbon Ardent | Feu · Attaque | Munja | **Munja** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `charge.png` | Charge | Normal · Attaque | Vipélierre, Munja, Crèmy | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `charge-draco.png` | Charge Draco | Dragon · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `charge-du-marathon.png` | Charge du Marathon | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `charge-duveteuse.png` | Charge Duveteuse | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `charge-dynamax.png` | Charge Dynamax | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `charge-foudre.png` | Charge Foudre | Électrik · Attaque | Posipi & Négapi, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `charge-os.png` | Charge Os | Sol · Attaque | Riolu | **Riolu** lance la capacité | terre, sable, roches qui jaillissent du sol | ☐ |
| `charge-prometteuse.png` | Charge Prometteuse | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `charge-rocheuse.png` | Charge Rocheuse | Roche · Attaque | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `charge-statique.png` | Charge Statique | Électrik · Technique | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `chargeur.png` | Chargeur | Électrik · Technique | Posipi & Négapi, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `charme.png` | Charme | Fée · Technique | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `charme-calin.png` | Charme Câlin | Fée · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `charme-celeste.png` | Charme Céleste | Fée · Talent | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `charme-sucre.png` | Charme Sucré | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `charme-trompeur.png` | Charme Trompeur | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `chasse-de-nuit.png` | Chasse de Nuit | Ténèbres · Attaque | Brindibou | **Brindibou** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `chasse-royale.png` | Chasse Royale | Ténèbres · Attaque | Brindibou | **Brindibou** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `chatiment.png` | Châtiment | Spectre · Attaque | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `chatiment-lunaire.png` | Châtiment Lunaire | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `chatiment-spectral.png` | Châtiment Spectral | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `chef-patissier.png` | Chef Pâtissier | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `chef-d-oeuvre.png` | Chef-d’Œuvre | Normal · Attaque | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `chef-d-oeuvre-infini.png` | Chef-d’Œuvre Infini | Normal · Attaque | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `cheminee.png` | Cheminée | Feu · Talent | Munja | **Munja** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `choc-mental.png` | Choc Mental | Psy · Attaque | Mew, M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `choc-psy.png` | Choc Psy | Psy · Attaque | Mew, M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `choc-psychique.png` | Choc Psychique | Psy · Attaque | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `choc-venin.png` | Choc Venin | Poison · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `chocolat-chaud.png` | Chocolat Chaud | Feu · Technique | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `chute-d-eau.png` | Chute d’Eau | Eau · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `chute-de-grele.png` | Chute de Grêle | Glace · Technique | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `chute-de-neige.png` | Chute de Neige | Glace · Attaque | Munja | **Munja** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `clair-de-lune.png` | Clair de Lune | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `clairvoyance.png` | Clairvoyance | Normal · Technique | Kangourex, Brindibou, Évoli | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `clairvoyance-doree.png` | Clairvoyance Dorée | Psy · Technique | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `clin-d-oeil-feerique.png` | Clin d’Œil Féerique | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `clonage.png` | Clonage | Normal · Technique | Riolu, Vipélierre, Kangourex, Caninos, Mew, M. Mime | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `close-combat.png` | Close Combat | Combat · Attaque | Riolu, Caninos, Zeraora | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `clouage.png` | Clouage | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `cocon-stellaire.png` | Cocon Stellaire | Psy · Technique | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `code-source.png` | Code Source | Psy · Talent | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `coeur-a-coeur.png` | Cœur à Cœur | Fée · Attaque | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `coeur-adaptable.png` | Cœur Adaptable | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coeur-ardent.png` | Cœur Ardent | Feu · Technique | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `coeur-brise.png` | Cœur Brisé | Fée · Attaque | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `coeur-d-aura.png` | Cœur d’Aura | Combat · Talent | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `coeur-d-ocean.png` | Cœur d’Océan | Eau · Talent | Évoli | **Évoli** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `coeur-de-magma.png` | Cœur de Magma | Feu · Talent | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `coeur-du-temps.png` | Cœur du Temps | Dragon · Talent | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `coeur-fondant.png` | Cœur Fondant | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `coeur-modele.png` | Cœur Modelé | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `coeur-praline.png` | Cœur Praliné | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `coffret-garni.png` | Coffret Garni | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `colere.png` | Colère | Dragon · Attaque | Vipélierre, Kangourex, Caninos | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `colere-de-la-portee.png` | Colère de la Portée | Normal · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `colere-draconique.png` | Colère Draconique | Dragon · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `colere-du-leviator.png` | Colère du Léviator | Eau · Attaque | Neutre | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `colere-maternelle.png` | Colère Maternelle | Normal · Talent | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `combo-griffe.png` | Combo Griffe | Normal · Attaque | Kangourex, Munja | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `combustion.png` | Combustion | Feu · Attaque | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `comedien.png` | Comédien | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `concentration.png` | Concentration | Psy · Technique | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `concentre-mortel.png` | Concentré Mortel | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `constellation.png` | Constellation | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `constellation-tissee.png` | Constellation Tissée | Psy · Attaque | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `contre.png` | Contre | Combat · Attaque | Riolu, Kangourex, Caninos | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `contre-courant.png` | Contre-Courant | Électrik · Technique | Posipi & Négapi, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `contre-feinte.png` | Contre-Feinte | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `contre-vent.png` | Contre-Vent | Vol · Technique | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `contrefacon.png` | Contrefaçon | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `copie.png` | Copie | Normal · Technique | M. Mime | **M. Mime** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `copie-conforme.png` | Copie Conforme | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `copie-des-gardiens.png` | Copie des Gardiens | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `copier-coller.png` | Copier-Coller | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `copietype.png` | Copietype | Normal · Technique | Mew | **Mew** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coquilame.png` | Coquilame | Eau · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `coquillage-natal.png` | Coquillage Natal | Eau · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `coquille-hantee.png` | Coquille Hantée | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `coquille-vide.png` | Coquille Vide | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `corps-lunaire.png` | Corps Lunaire | Ténèbres · Talent | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `corrosion.png` | Corrosion | Poison · Attaque | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `corruption.png` | Corruption | Normal · Attaque | Mew | **Mew** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `cortege-des-ames.png` | Cortège des Âmes | Spectre · Technique | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `cotogarde.png` | Cotogarde | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `coud-boue.png` | Coud'Boue | Sol · Attaque | Neutre, Munja | Aucun (capacité seule) | terre, sable, roches qui jaillissent du sol | ☐ |
| `coulee-de-lave.png` | Coulée de Lave | Feu · Attaque | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `coup-bas.png` | Coup Bas | Ténèbres · Attaque | Neutre | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `coup-croix.png` | Coup Croix | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `coup-d-aile.png` | Coup d'Aile | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `coup-d-boule.png` | Coup d'Boule | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coup-d-epaule.png` | Coup d’Épaule | Combat · Attaque | M. Mime | **M. Mime** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `coup-d-eventail.png` | Coup d’Éventail | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coup-d-main.png` | Coup d'Main | Normal · Technique | Riolu, Vipélierre, Kangourex, Caninos, Mew, Neutre, Posipi & Négapi | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coup-de-boule-ancestral.png` | Coup de Boule Ancestral | Roche · Attaque | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `coup-de-coude.png` | Coup de Coude | Combat · Attaque | M. Mime | **M. Mime** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `coup-de-foudre.png` | Coup de Foudre | Fée · Attaque | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `coup-de-grace.png` | Coup de Grâce | Spectre · Attaque | Zorua, Zeraora | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `coup-de-rouleau.png` | Coup de Rouleau | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coup-de-serre.png` | Coup de Serre | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `coup-de-spatule.png` | Coup de Spatule | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coup-double.png` | Coup Double | Normal · Attaque | Kangourex, Posipi & Négapi | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coup-double-maternel.png` | Coup Double Maternel | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coup-du-sort.png` | Coup du Sort | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coup-emprunte.png` | Coup Emprunté | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `coup-fourbe.png` | Coup Fourbe | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `coup-fulgurant.png` | Coup Fulgurant | Combat · Attaque | Zeraora | **Zeraora** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `coup-polarise.png` | Coup Polarisé | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `coup-sournois.png` | Coup Sournois | Ténèbres · Attaque | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `coup-spatial.png` | Coup Spatial | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `coup-victoire.png` | Coup Victoire | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `coupe.png` | Coupe | Normal · Attaque | Vipélierre, Kangourex, Munja | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `courant-continu.png` | Courant Continu | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `courant-infini.png` | Courant Infini | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `courant-marin.png` | Courant Marin | Eau · Talent | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `couronne-de-plumes.png` | Couronne de Plumes | Plante · Technique | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `couronne-solaire.png` | Couronne Solaire | Feu · Attaque | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `course-ardente.png` | Course Ardente | Feu · Technique | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `course-folle.png` | Course Folle | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `court-circuit.png` | Court-Circuit | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `court-circuit-spatial.png` | Court-Circuit Spatial | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `couture-tenebreuse.png` | Couture Ténébreuse | Ténèbres · Attaque | Vipélierre | **Vipélierre** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `couvaison.png` | Couvaison | Dragon · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `couvee-corrompue.png` | Couvée Corrompue | Normal · Technique | Porygon | **Porygon** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `creativite.png` | Créativité | Psy · Talent | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `creme-de-la-victoire.png` | Crème de la Victoire | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `creme-du-marathon.png` | Crème du Marathon | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `creme-fouettee.png` | Crème Fouettée | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `creme-glacee.png` | Crème Glacée | Glace · Attaque | Crèmy | **Crèmy** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `creme-montee.png` | Crème Montée | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `crepuscule.png` | Crépuscule | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `cri-maudit.png` | Cri Maudit | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `cri-ruse.png` | Cri Rusé | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `cri-spectral.png` | Cri Spectral | Spectre · Attaque | Zorua, Brindibou | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `cristal-adamant.png` | Cristal Adamant | Acier · Talent | Neutre | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `croc-de-minuit.png` | Croc de Minuit | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `croc-lunaire.png` | Croc Lunaire | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `croc-sucre.png` | Croc Sucré | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `crocs-ardents.png` | Crocs Ardents | Feu · Attaque | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `crocs-de-la-nuit.png` | Crocs de la Nuit | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `crocs-du-podium.png` | Crocs du Podium | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `crocs-eclair.png` | Crocs Éclair | Électrik · Attaque | Caninos, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `crocs-feu.png` | Crocs Feu | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `crocs-givres.png` | Crocs Givrés | Glace · Attaque | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `croissance.png` | Croissance | Normal · Technique | Vipélierre, Kangourex | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `croissant-lunaire.png` | Croissant Lunaire | Fée · Attaque | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `croix-fantome.png` | Croix Fantôme | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `croquis-du-marathon.png` | Croquis du Marathon | Normal · Attaque | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `croquis-express.png` | Croquis Express | Normal · Technique | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `croute-doree.png` | Croûte Dorée | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `cru-ailes.png` | Cru-Ailes | Vol · Attaque | Neutre | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `ctrl-z.png` | Ctrl+Z | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `cuilleree.png` | Cuillerée | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `curiosite-insatiable.png` | Curiosité Insatiable | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `damocles.png` | Damoclès | Normal · Attaque | Vipélierre, Kangourex, Caninos, Mew | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `danse-charmante.png` | Danse Charmante | Fée · Technique | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `danse-de-la-pluie.png` | Danse de la Pluie | Eau · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `danse-des-feux-follets.png` | Danse des Feux Follets | Spectre · Technique | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `danse-des-masques.png` | Danse des Masques | Spectre · Technique | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `danse-draco.png` | Danse Draco | Dragon · Technique | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `danse-draco-maternelle.png` | Danse Draco Maternelle | Dragon · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `danse-flammes.png` | Danse Flammes | Feu · Talent | Caninos, Évoli | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `danse-fleurs.png` | Danse Fleurs | Plante · Attaque | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `danse-lames.png` | Danse Lames | Normal · Technique | Riolu, Vipélierre, Mew, Munja, Zeraora | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `danse-macabre.png` | Danse Macabre | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `danse-plasma.png` | Danse Plasma | Électrik · Talent | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `danse-pluie.png` | Danse Pluie | Eau · Technique | Neutre | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `danse-trompeuse.png` | Danse Trompeuse | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `danse-folle.png` | Danse-Folle | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `dard-chimique.png` | Dard Chimique | Poison · Attaque | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `dard-de-soie.png` | Dard de Soie | Psy · Attaque | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `dard-venimeux.png` | Dard Venimeux | Poison · Statut | Neutre | Aucun (capacité seule) | liquide et fumée violets, bulles toxiques | ☐ |
| `dard-venin.png` | Dard Venin | Poison · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `dard-nuee.png` | Dard-Nuée | Insecte · Attaque | Neutre | Aucun (capacité seule) | élytres, fils de soie, nuée verte | ☐ |
| `debordement-de-pile.png` | Débordement de Pile | Normal · Attaque | Mew | **Mew** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `decharge.png` | Décharge | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `decharge-infinie.png` | Décharge Infinie | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `decharge-positive.png` | Décharge Positive | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `decharge-relais.png` | Décharge Relais | Poison · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `decharge-synchro.png` | Décharge Synchro | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `decharge-x.png` | Décharge X | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `deferlante.png` | Déferlante | Eau · Attaque | Kangourex, Évoli | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `deferlement-d-ames.png` | Déferlement d’Âmes | Spectre · Attaque | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `deflagration.png` | Déflagration | Feu · Attaque | Caninos, Mew | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `degommage.png` | Dégommage | Ténèbres · Attaque | Kangourex, Mew | **Kangourex** (avec son Bébé dans la poche) lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `degustation.png` | Dégustation | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `degustation-de-pralines.png` | Dégustation de Pralinés | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `degustation-du-the.png` | Dégustation du Thé | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `degustation-nocturne.png` | Dégustation Nocturne | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `delestage.png` | Délestage | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `deluge.png` | Déluge | Eau · Technique | Neutre | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `demi-tour.png` | Demi-Tour | Insecte · Attaque | Neutre | Aucun (capacité seule) | élytres, fils de soie, nuée verte | ☐ |
| `depit.png` | Dépit | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `depit-de-mere-noel.png` | Dépit de Mère Noël | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `dernier-recours.png` | Dernier Recours | Normal · Attaque | Kangourex, Évoli | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `desherbaffe.png` | Désherbaffe | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `detection.png` | Détection | Combat · Technique | Riolu, Caninos, Zeraora | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `detonation-arcanine.png` | Détonation Arcanine | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `detonation-energetique.png` | Détonation Énergétique | Feu · Attaque | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `detonation-spatiale.png` | Détonation Spatiale | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `detritus.png` | Détritus | Poison · Attaque | Neutre | Aucun (capacité seule) | liquide et fumée violets, bulles toxiques | ☐ |
| `dette.png` | Dette | Normal · Statut | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `devoreve.png` | Dévorêve | Psy · Attaque | Neutre | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `diademe-solaire.png` | Diadème Solaire | Psy · Talent | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `direct-du-champion.png` | Direct du Champion | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `direct-toxik.png` | Direct Toxik | Poison · Attaque | Riolu, Mew | **Riolu** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `disparition.png` | Disparition | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `distillation.png` | Distillation | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `distorsion.png` | Distorsion | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `distorsion-ancestrale.png` | Distorsion Ancestrale | Psy · Attaque | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `distribution.png` | Distribution | Glace · Attaque | Munja | **Munja** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `diversion.png` | Diversion | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `don-ancestral.png` | Don Ancestral | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `don-naturel.png` | Don Naturel | Normal · Technique | Vipélierre | **Vipélierre** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `double-astre.png` | Double Astre | Psy · Attaque | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `double-baffe.png` | Double Baffe | Normal · Attaque | Kangourex, M. Mime | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `double-creme.png` | Double Crème | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `double-eclosion.png` | Double Éclosion | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `double-ennuis.png` | Double Ennuis | Ténèbres · Attaque | Neutre | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `double-jeu.png` | Double Jeu | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `double-pied.png` | Double Pied | Combat · Attaque | Caninos, Brindibou, Zeraora | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `double-queue.png` | Double Queue | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `double-vitrage.png` | Double Vitrage | Psy · Talent | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `doublure.png` | Doublure | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `doublure-de-scene.png` | Doublure de Scène | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `douceur-gigamax.png` | Douceur Gigamax | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `doux-baiser.png` | Doux Baiser | Fée · Attaque | Riolu, Crèmy | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `doux-charme.png` | Doux Charme | Fée · Technique | M. Mime | **M. Mime** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `doux-parfum.png` | Doux Parfum | Normal · Technique | Vipélierre, Posipi & Négapi | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `draco-charge.png` | Draco-Charge | Dragon · Attaque | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `draco-choc.png` | Draco-Choc | Dragon · Attaque | Riolu, Vipélierre, Caninos, Mew | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `draco-meteore.png` | Draco-Météore | Dragon · Attaque | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `draco-queue.png` | Draco-Queue | Dragon · Attaque | Vipélierre | **Vipélierre** lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `draco-rage.png` | Draco-Rage | Dragon · Attaque | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `dracogriffe.png` | Dracogriffe | Dragon · Attaque | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `dracosouffle.png` | Dracosouffle | Dragon · Attaque | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `duo-de-choc.png` | Duo de Choc | Combat · Talent | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `duo-mere-bebe.png` | Duo Mère-Bébé | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `durcissement.png` | Durcissement | Normal · Technique | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `duvet.png` | Duvet | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `dynamo-poing.png` | Dynamo-Poing | Combat · Attaque | Kangourex, Zeraora | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `eboulement.png` | Éboulement | Roche · Attaque | Riolu, Kangourex, Caninos, Mew | Aucun (capacité seule) | blocs de pierre, éclats de roche, poussière | ☐ |
| `eboulis.png` | Éboulis | Roche · Attaque | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `ebullition.png` | Ébullition | Eau · Attaque | Mew | **Mew** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `ecaille-maternelle.png` | Écaille Maternelle | Dragon · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `ecaille-poudreuse.png` | Écaille Poudreuse | Insecte · Statut | Neutre | Aucun (capacité seule) | élytres, fils de soie, nuée verte | ☐ |
| `ecailles-muees.png` | Écailles Muées | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `echange.png` | Échange | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `echange-standard.png` | Échange Standard | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `echo.png` | Écho | Normal · Attaque | Caninos | **Caninos** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `echo-spectral.png` | Écho Spectral | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `echo-trompeur.png` | Écho Trompeur | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `echo-vitre.png` | Écho Vitré | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `eclair.png` | Éclair | Électrik · Attaque | Neutre | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `eclair-des-gardiens.png` | Éclair des Gardiens | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `eclair-fou.png` | Éclair Fou | Électrik · Attaque | Caninos, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `eclair-olympique.png` | Éclair Olympique | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `eclair-plus.png` | Éclair Plus | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `eclair-pole-x.png` | Éclair Pôle X | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `eclair-vif.png` | Éclair Vif | Électrik · Attaque | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `eclat-absolu.png` | Éclat Absolu | Fée · Talent | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `eclat-chromatique.png` | Éclat Chromatique | Normal · Attaque | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `eclat-de-cacao.png` | Éclat de Cacao | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `eclat-de-glace.png` | Éclat de Glace | Glace · Attaque | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `eclat-de-granite.png` | Éclat de Granite | Roche · Attaque | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `eclat-de-miroir.png` | Éclat de Miroir | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `eclat-dore.png` | Éclat Doré | Normal · Attaque | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `eclat-du-matin.png` | Éclat du Matin | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `eclat-eternel.png` | Éclat Éternel | Fée · Talent | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `eclat-feerique.png` | Éclat Féerique | Fée · Attaque | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `eclat-magique.png` | Éclat Magique | Fée · Attaque | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `eclat-petillant.png` | Éclat Pétillant | Fée · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `eclat-polychrome.png` | Éclat Polychrome | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `eclat-sucre.png` | Éclat Sucré | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `eclate-griffe.png` | Éclate Griffe | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `eclate-roc.png` | Éclate-Roc | Combat · Attaque | Riolu, Kangourex, Caninos | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `eclats-de-verre.png` | Éclats de Verre | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `eclats-givres.png` | Éclats Givrés | Glace · Attaque | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `eclipse.png` | Éclipse | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `eclipse-totale.png` | Éclipse Totale | Ténèbres · Technique | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `eclosion-fantome.png` | Éclosion Fantôme | Spectre · Talent | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `eclosion-ninjask.png` | Éclosion Ninjask | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `eco-sphere.png` | Éco-Sphère | Plante · Attaque | Vipélierre, Mew, M. Mime | Aucun (capacité seule) | lianes, feuilles, graines et lumière verte | ☐ |
| `ecran-bleu.png` | Écran Bleu | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `ecran-de-feuilles.png` | Écran de Feuilles | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `ecran-de-fumee.png` | Écran de Fumée | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ecran-lumiere.png` | Écran Lumière | Psy · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `ecras-face.png` | Écras'Face | Normal · Attaque | Kangourex, Mew, M. Mime | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ecrasement.png` | Écrasement | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `effet-rebond.png` | Effet Rebond | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `effondrement.png` | Effondrement | Combat · Attaque | M. Mime | **M. Mime** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `effort.png` | Effort | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `electacle.png` | Électacle | Électrik · Attaque | Posipi & Négapi, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `electrisation.png` | Électrisation | Électrik · Talent | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `electro-toile.png` | Électro-Toile | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `electrochoc.png` | Électrochoc | Électrik · Attaque | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `electrocution.png` | Électrocution | Électrik · Statut | Neutre, Posipi & Négapi, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `elixir-de-garde.png` | Élixir de Garde | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `emballage.png` | Emballage | Normal · Technique | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `embrasement-familial.png` | Embrasement Familial | Feu · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `embuscade.png` | Embuscade | Ténèbres · Attaque | Brindibou | **Brindibou** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `emotion-de-crefollet.png` | Émotion de Créfollet | Psy · Technique | Neutre | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `enchantomax-sucre.png` | Enchantomax Sucré | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `encore.png` | Encore | Normal · Technique | Mew, M. Mime | **M. Mime** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `enfourner.png` | Enfourner | Feu · Technique | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `enroulement.png` | Enroulement | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `entaille.png` | Entaille | Normal · Attaque | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `entaille-croisee.png` | Entaille Croisée | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `entrainement-intensif.png` | Entraînement Intensif | Combat · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `entrave.png` | Entrave | Normal · Statut | Neutre, Kangourex, Posipi & Négapi | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `envol.png` | Envol | Vol · Technique | Munja, Brindibou | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `envol-spectral.png` | Envol Spectral | Spectre · Technique | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `equinoxe.png` | Équinoxe | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ere-glaciaire.png` | Ère Glaciaire | Glace · Talent | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `erreur-404.png` | Erreur 404 | Normal · Attaque | Mew | **Mew** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `erreur-fatale.png` | Erreur Fatale | Normal · Talent | Mew | **Mew** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `eruption.png` | Éruption | Feu · Attaque | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `eruption-solaire.png` | Éruption Solaire | Feu · Attaque | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `eruption-triomphale.png` | Éruption Triomphale | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `escalade.png` | Escalade | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `escroquerie.png` | Escroquerie | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `esprit-errant.png` | Esprit Errant | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `esprit-frappeur.png` | Esprit Frappeur | Spectre · Talent | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `esprit-vengeur.png` | Esprit Vengeur | Spectre · Attaque | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `esquisse-spatiale.png` | Esquisse Spatiale | Normal · Technique | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `esquive.png` | Esquive | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `esquive-ailee.png` | Esquive Ailée | Vol · Technique | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `esquive-spatiale.png` | Esquive Spatiale | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `essorage.png` | Essorage | Normal · Technique | Vipélierre | **Vipélierre** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `etincelle.png` | Étincelle | Électrik · Attaque | Posipi & Négapi, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `etincelle-ardente.png` | Étincelle Ardente | Feu · Technique | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `etincelle-champion.png` | Étincelle Champion | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `etincelle-du-marathon.png` | Étincelle du Marathon | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `etincelle-moins.png` | Étincelle Moins | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `etincelle-plus.png` | Étincelle Plus | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `etincelle-relais.png` | Étincelle Relais | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `etincelle-vive.png` | Étincelle Vive | Électrik · Attaque | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `etoile-doree.png` | Étoile Dorée | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `etoile-du-berger.png` | Étoile du Berger | Fée · Technique | Munja | **Munja** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `etoile-en-sucre.png` | Étoile en Sucre | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `etoile-filante.png` | Étoile Filante | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `etreinte-feerique.png` | Étreinte Féerique | Fée · Attaque | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `etreinte-spatiale.png` | Étreinte Spatiale | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `eveil-ancestral.png` | Éveil Ancestral | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `eveil-de-la-nuit.png` | Éveil de la Nuit | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `eveil-du-dragon.png` | Éveil du Dragon | Feu · Talent | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `eveil-multiple.png` | Éveil Multiple | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `eventail-de-papier.png` | Éventail de Papier | Vol · Technique | Crèmy | **Crèmy** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `evo-chardasso.png` | Évo-Chardasso | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `evo-congelo.png` | Évo-Congelo | Glace · Attaque | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `evo-dynamo.png` | Évo-Dynamo | Électrik · Attaque | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `evo-ecolo.png` | Évo-Écolo | Plante · Attaque | Évoli | **Évoli** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `evo-fabulo.png` | Évo-Fabulo | Fée · Attaque | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `evo-flambo.png` | Évo-Flambo | Feu · Attaque | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `evo-psycho.png` | Évo-Psycho | Psy · Attaque | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `evo-tenebro.png` | Évo-Ténébro | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `evo-thalasso.png` | Évo-Thalasso | Eau · Attaque | Évoli | **Évoli** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `evolution-infinimax.png` | Évolution Infinimax | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `evolution-ultime.png` | Évolution Ultime | Normal · Talent | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `exil.png` | Exil | Psy · Technique | Munja | **Munja** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `exorcisme.png` | Exorcisme | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `exploforce.png` | Exploforce | Combat · Attaque | Riolu, Kangourex, Mew, M. Mime | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `explosion.png` | Explosion | Normal · Attaque | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `explosion-de-saveurs.png` | Explosion de Saveurs | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `exsanguination.png` | Exsanguination | Combat · Technique | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `exuviation.png` | Exuviation | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `exuvie-doree.png` | Exuvie Dorée | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `facade.png` | Façade | Normal · Attaque | Riolu, Vipélierre, Kangourex, Caninos, Mew | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `faille-temporelle.png` | Faille Temporelle | Dragon · Technique | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `fanfaronnade.png` | Fanfaronnade | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `fardeau-de-l-ascension.png` | Fardeau de l’Ascension | Spectre · Statut | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `fatal-foudre.png` | Fatal-Foudre | Électrik · Attaque | Neutre | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `faussaire.png` | Faussaire | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `fausse-identite.png` | Fausse Identité | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `fausse-retraite.png` | Fausse Retraite | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `faux-fantome.png` | Faux Fantôme | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `faux-chage.png` | Faux-Chage | Normal · Attaque | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `faux-chage-de-noel.png` | Faux-Chage de Noël | Glace · Attaque | Munja | **Munja** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `faux-semblant.png` | Faux-Semblant | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `feinte.png` | Feinte | Normal · Attaque | Posipi & Négapi, Munja, Zorua, Zeraora | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `feinte-ailee.png` | Feinte Ailée | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `feinte-du-marathon.png` | Feinte du Marathon | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `feinte-royale.png` | Feinte Royale | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `felure-temporelle.png` | Fêlure Temporelle | Dragon · Statut | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `festin-des-gardiens.png` | Festin des Gardiens | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `festin-royal.png` | Festin Royal | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `feu-d-enfer.png` | Feu d’Enfer | Feu · Talent | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `feu-de-charbon.png` | Feu de Charbon | Feu · Talent | Munja | **Munja** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `feu-ensorcele.png` | Feu Ensorcelé | Feu · Attaque | Mew, M. Mime | **M. Mime** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `feu-follet.png` | Feu Follet | Feu · Technique | Caninos, Mew, Munja | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `feu-follet-ardent.png` | Feu Follet Ardent | Spectre · Attaque | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `feu-sacre.png` | Feu Sacré | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `feuillage.png` | Feuillage | Plante · Attaque | Brindibou, Évoli | Aucun (capacité seule) | lianes, feuilles, graines et lumière verte | ☐ |
| `feuille-aceree.png` | Feuille Acérée | Plante · Attaque | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `feuille-cachee.png` | Feuille Cachée | Plante · Technique | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `feuille-d-or.png` | Feuille d’Or | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `feuille-de-cerisier.png` | Feuille de Cerisier | Plante · Attaque | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `feuille-magik.png` | Feuille Magik | Plante · Attaque | Vipélierre, M. Mime, Évoli | Aucun (capacité seule) | lianes, feuilles, graines et lumière verte | ☐ |
| `feuille-tranchante.png` | Feuille Tranchante | Plante · Attaque | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `feuilles-abri.png` | Feuilles Abri | Plante · Technique | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `feuilles-soignantes.png` | Feuilles Soignantes | Plante · Technique | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `fil-astral.png` | Fil Astral | Psy · Technique | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `fil-d-argent.png` | Fil d’Argent | Psy · Attaque | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `fil-de-caramel.png` | Fil de Caramel | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `final-gourmand.png` | Final Gourmand | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `fiole-explosive.png` | Fiole Explosive | Poison · Attaque | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `fiole-toxique.png` | Fiole Toxique | Poison · Attaque | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `flair.png` | Flair | Normal · Technique | Caninos | **Caninos** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `flair-infaillible.png` | Flair Infaillible | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `flamme-fantome.png` | Flamme Fantôme | Spectre · Attaque | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `flamme-gigamax.png` | Flamme Gigamax | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `flamme-maudite.png` | Flamme Maudite | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `flamme-olympique.png` | Flamme Olympique | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `flamme-rancuniere.png` | Flamme Rancunière | Feu · Attaque | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `flammeche.png` | Flammèche | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `flammeche-du-petit.png` | Flammèche du Petit | Feu · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `flammeche-vive.png` | Flammèche Vive | Feu · Attaque | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `flammes-jumelles.png` | Flammes Jumelles | Feu · Attaque | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `flatterie.png` | Flatterie | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `fleau.png` | Fléau | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `fleche-barbelee.png` | Flèche Barbelée | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `fleche-de-l-arene.png` | Flèche de l’Arène | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `fleche-fatale.png` | Flèche Fatale | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `fleche-infinimax.png` | Flèche Infinimax | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `fleche-lunaire.png` | Flèche Lunaire | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `fleche-spatiale.png` | Flèche Spatiale | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `flechette.png` | Fléchette | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `fleur-de-cacao.png` | Fleur de Cacao | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `fleur-de-sucre.png` | Fleur de Sucre | Plante · Technique | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `flocon-dansant.png` | Flocon Dansant | Glace · Attaque | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `floraison.png` | Floraison | Plante · Talent | Évoli | **Évoli** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `floraison-royale.png` | Floraison Royale | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `fondant.png` | Fondant | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `fondant-noir.png` | Fondant Noir | Ténèbres · Attaque | Crèmy | **Crèmy** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `fondue.png` | Fondue | Feu · Attaque | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `fontaine-de-chocolat.png` | Fontaine de Chocolat | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `force.png` | Force | Normal · Attaque | Riolu, Vipélierre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `force-ajoutee.png` | Force Ajoutée | Psy · Attaque | Mew, M. Mime, Évoli | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `force-cachee.png` | Force Cachée | Normal · Attaque | Caninos | **Caninos** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `forme-eternelle.png` | Forme Éternelle | Normal · Talent | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `forte-paume.png` | Forte-Paume | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `forteresse.png` | Forteresse | Acier · Technique | Posipi & Négapi, M. Mime | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `foudre-bipolaire.png` | Foudre Bipolaire | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `foudre-celeste.png` | Foudre Céleste | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `foudre-fatale.png` | Foudre Fatale | Électrik · Attaque | Zeraora, Évoli | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `foudre-latente.png` | Foudre Latente | Électrik · Talent | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `foudre-synchro.png` | Foudre Synchro | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `foudroiement.png` | Foudroiement | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `fouet-a-the.png` | Fouet à Thé | Normal · Technique | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `fouet-du-marathon.png` | Fouet du Marathon | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `fouet-lianes.png` | Fouet Lianes | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `four-a-bois.png` | Four à Bois | Feu · Talent | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `fournaise.png` | Fournaise | Feu · Attaque | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `fournaise-cramoisie.png` | Fournaise Cramoisie | Feu · Attaque | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `fournee-express.png` | Fournée Express | Feu · Attaque | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `fournee-royale.png` | Fournée Royale | Feu · Attaque | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `fourrure-eternelle.png` | Fourrure Éternelle | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `fracass-roc.png` | Fracass’Roc | Roche · Attaque | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `fracass-tete.png` | Fracass'Tête | Roche · Attaque | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `fraise-glacee.png` | Fraise Glacée | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `frappe-atlas.png` | Frappe Atlas | Combat · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `frappe-caline.png` | Frappe Câline | Fée · Attaque | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `frenesie.png` | Frénésie | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `fresque-ecarlate.png` | Fresque Écarlate | Normal · Technique | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `fresque-murale.png` | Fresque Murale | Normal · Technique | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `froid-mordant.png` | Froid Mordant | Glace · Attaque | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `frotte-frimousse.png` | Frotte-Frimousse | Électrik · Talent | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `frustration.png` | Frustration | Normal · Attaque | Vipélierre, Caninos | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `fuite-memoire.png` | Fuite Mémoire | Psy · Attaque | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `fulguromax-moins.png` | Fulguromax Moins | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `fulguromax-plasma.png` | Fulguromax Plasma | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `fulguromax-plus.png` | Fulguromax Plus | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `fulmigraine.png` | Fulmigraine | Plante · Attaque | Neutre | Aucun (capacité seule) | lianes, feuilles, graines et lumière verte | ☐ |
| `funerailles.png` | Funérailles | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `fureur-ancestrale.png` | Fureur Ancestrale | Feu · Talent | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `fureur-de-palkia.png` | Fureur de Palkia | Dragon · Technique | Riolu | **Riolu** lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `furie.png` | Furie | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ganache.png` | Ganache | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `garde-aura.png` | Garde Aura | Combat · Technique | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `garde-brulante.png` | Garde Brûlante | Feu · Technique | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `garde-cacao.png` | Garde Cacao | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `garde-caline.png` | Garde Câline | Fée · Technique | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `garde-d-hisui.png` | Garde d’Hisui | Plante · Technique | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `garde-de-granite.png` | Garde de Granite | Roche · Technique | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `garde-du-grief.png` | Garde du Grief | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `garde-du-marathon.png` | Garde du Marathon | Normal · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `garde-du-salon.png` | Garde du Salon | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `garde-du-vainqueur.png` | Garde du Vainqueur | Combat · Technique | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `garde-feerique.png` | Garde Féerique | Fée · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `garde-florale.png` | Garde Florale | Fée · Technique | Vipélierre | **Vipélierre** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `garde-givree.png` | Garde Givrée | Glace · Technique | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `garde-illusoire.png` | Garde Illusoire | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `garde-large.png` | Garde Large | Normal · Technique | Riolu, Kangourex, Caninos, Neutre, M. Mime, Zeraora | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `garde-lunaire.png` | Garde Lunaire | Ténèbres · Technique | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `garde-maternelle.png` | Garde Maternelle | Normal · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `garde-nocturne.png` | Garde Nocturne | Ténèbres · Technique | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `garde-parentale.png` | Garde Parentale | Normal · Talent | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `garde-plasma-spatiale.png` | Garde Plasma Spatiale | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `garde-spatiale.png` | Garde Spatiale | Combat · Technique | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `garde-spectrale.png` | Garde Spectrale | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `garde-statique.png` | Garde Statique | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `garde-sucree.png` | Garde Sucrée | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `garde-terreuse.png` | Garde Terreuse | Sol · Technique | Munja | **Munja** lance la capacité | terre, sable, roches qui jaillissent du sol | ☐ |
| `gateau-du-podium.png` | Gâteau du Podium | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `gateau-etage.png` | Gâteau Étagé | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `gateau-gigamax.png` | Gâteau Gigamax | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `gaufrette.png` | Gaufrette | Normal · Technique | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `gelure.png` | Gelure | Glace · Statut | Neutre | Aucun (capacité seule) | cristaux de glace, givre, brume froide bleutée | ☐ |
| `genome-gigamax.png` | Génome Gigamax | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `genome-parfait.png` | Génome Parfait | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `geste-invisible.png` | Geste Invisible | Normal · Technique | M. Mime | **M. Mime** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `gifle-de-verre.png` | Gifle de Verre | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `gifle-du-marathon.png` | Gifle du Marathon | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `giga-impact.png` | Giga Impact | Normal · Attaque | Vipélierre, Caninos, Mew | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `giga-sangsue.png` | Giga-Sangsue | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `glacage.png` | Glaçage | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `glacage-spatial.png` | Glaçage Spatial | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `gliss-herbe.png` | Gliss'Herbe | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `gonflette.png` | Gonflette | Combat · Technique | Riolu, Mew | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `gourmand.png` | Gourmand | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `gourmandise.png` | Gourmandise | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `goutte-acide.png` | Goutte Acide | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `graine-d-eveil.png` | Graine d’Éveil | Plante · Technique | Évoli | **Évoli** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `graine-sucree.png` | Graine Sucrée | Plante · Attaque | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `graine-tenace.png` | Graine Tenace | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `grand-courroux.png` | Grand Courroux | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `grand-cru.png` | Grand Cru | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `grand-elixir.png` | Grand Élixir | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `grand-envol.png` | Grand Envol | Vol · Technique | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `grand-final.png` | Grand Final | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `grand-final-des-gardiens.png` | Grand Final des Gardiens | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `grand-four.png` | Grand Four | Feu · Talent | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `grand-gala-de-glace.png` | Grand Gala de Glace | Glace · Technique | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `grand-imposteur.png` | Grand Imposteur | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `grand-mur.png` | Grand Mur | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `grand-numero.png` | Grand Numéro | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `grand-oeuvre.png` | Grand Œuvre | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `grande-eclipse.png` | Grande Éclipse | Psy · Technique | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `grande-vague.png` | Grande Vague | Eau · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `grele.png` | Grêle | Glace · Technique | Neutre | Aucun (capacité seule) | cristaux de glace, givre, brume froide bleutée | ☐ |
| `gribouille.png` | Gribouille | Normal · Technique | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `gribouille-des-gardiens.png` | Gribouille des Gardiens | Normal · Technique | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `gribouille-taggue.png` | Gribouille Taggué | Normal · Technique | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `grief-absolu.png` | Grief Absolu | Spectre · Talent | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `grief-redouble.png` | Grief Redoublé | Spectre · Technique | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `griffe.png` | Griffe | Normal · Attaque | Caninos, Munja, Zorua, Zeraora | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `griffe-acier.png` | Griffe Acier | Acier · Attaque | Riolu | **Riolu** lance la capacité | métal brillant, reflets argentés, étincelles | ☐ |
| `griffe-crepuscule.png` | Griffe Crépuscule | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `griffe-d-outre-monde.png` | Griffe d’Outre-Monde | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `griffe-de-mere-dragon.png` | Griffe de Mère Dragon | Dragon · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `griffe-du-marathon.png` | Griffe du Marathon | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `griffe-nocturne.png` | Griffe Nocturne | Ténèbres · Attaque | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `griffe-ombre.png` | Griffe Ombre | Spectre · Attaque | Riolu, Kangourex, Munja | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `griffe-onirique.png` | Griffe Onirique | Fée · Attaque | Mew | **Mew** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `griffe-rancuniere.png` | Griffe Rancunière | Spectre · Attaque | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `griffe-sombre.png` | Griffe Sombre | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `griffe-spectrale.png` | Griffe Spectrale | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `griffes-aiguisees.png` | Griffes Aiguisées | Normal · Technique | Zeraora | **Zeraora** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `griffes-croisees.png` | Griffes Croisées | Vol · Attaque | Brindibou, Zeraora | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `grimace.png` | Grimace | Normal · Technique | Riolu, Vipélierre, Caninos, Munja | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `grincement.png` | Grincement | Normal · Technique | Riolu | **Riolu** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `grondement.png` | Grondement | Normal · Technique | Caninos, Zorua | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `groz-yeux.png` | Groz'Yeux | Normal · Technique | Vipélierre, Kangourex, Caninos, Zorua, Zeraora | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `guirlande.png` | Guirlande | Glace · Technique | Munja | **Munja** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `gyro-moins.png` | Gyro-Moins | Acier · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | métal brillant, reflets argentés, étincelles | ☐ |
| `gyroballe.png` | Gyroballe | Acier · Attaque | Neutre | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `hallali.png` | Hallali | Normal · Attaque | Zeraora | **Zeraora** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `hallucination.png` | Hallucination | Psy · Technique | Zorua | **Zorua** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `halo-lunaire.png` | Halo Lunaire | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `hanami.png` | Hanami | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `hantise.png` | Hantise | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `hantise-giratina.png` | Hantise Giratina | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `harmonie-des-saveurs.png` | Harmonie des Saveurs | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `hate.png` | Hâte | Psy · Technique | Riolu, Caninos, Mew, Munja, Zeraora | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `hate-eclair.png` | Hâte Éclair | Électrik · Technique | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `hemorragie.png` | Hémorragie | Combat · Technique | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `heritage-evolutif.png` | Héritage Évolutif | Normal · Talent | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `hiver-eternel.png` | Hiver Éternel | Glace · Talent | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `hululement.png` | Hululement | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `hurle-temps.png` | Hurle-Temps | Dragon · Attaque | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `hurlement.png` | Hurlement | Normal · Technique | Riolu, Kangourex, Caninos | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `hurlement-d-outre-tombe.png` | Hurlement d’Outre-Tombe | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `hurlement-spectral.png` | Hurlement Spectral | Spectre · Attaque | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `hydro-rempart.png` | Hydro-Rempart | Eau · Attaque | Évoli | **Évoli** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `hydrocanon.png` | Hydrocanon | Eau · Attaque | Neutre | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `hydroqueue.png` | Hydroqueue | Eau · Attaque | Vipélierre, Évoli | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `hypnose-des-reves.png` | Hypnose des Rêves | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `ichigo-ichie.png` | Ichigo Ichie | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `illusion-de-grandeur.png` | Illusion de Grandeur | Psy · Technique | Zorua | **Zorua** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `illusion-gigamax.png` | Illusion Gigamax | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `illusion-parfaite.png` | Illusion Parfaite | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `illusion-sournoise.png` | Illusion Sournoise | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `illusion-ultime.png` | Illusion Ultime | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `imitation.png` | Imitation | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `implore.png` | Implore | Normal · Attaque | Caninos | **Caninos** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `indignition.png` | Indignition | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `influx.png` | Influx | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `inspiration.png` | Inspiration | Normal · Technique | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `instinct-du-chasseur.png` | Instinct du Chasseur | Combat · Talent | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `instinct-traqueur.png` | Instinct Traqueur | Ténèbres · Talent | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `interversion.png` | Interversion | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `inversion-de-poles.png` | Inversion de Pôles | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `ionisation.png` | Ionisation | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `jackpot.png` | Jackpot | Normal · Attaque | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `jardin-zen.png` | Jardin Zen | Plante · Talent | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `jet-d-ecume.png` | Jet d’Écume | Eau · Attaque | Évoli | **Évoli** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `jet-de-sable.png` | Jet de Sable | Sol · Talent | Munja | **Munja** lance la capacité | terre, sable, roches qui jaillissent du sol | ☐ |
| `jet-du-gardien.png` | Jet du Gardien | Eau · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `jet-pierres.png` | Jet-Pierres | Roche · Attaque | Neutre | Aucun (capacité seule) | blocs de pierre, éclats de roche, poussière | ☐ |
| `joie-de-vivre.png` | Joie de Vivre | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `kaleidoscope.png` | Kaléidoscope | Psy · Technique | Zorua | **Zorua** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `kintsugi.png` | Kintsugi | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `la-chocolaterie.png` | La Chocolaterie | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `labyrinthe.png` | Labyrinthe | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `lame-d-air.png` | Lame d'Air | Vol · Attaque | Neutre, Munja | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `lame-de-minuit.png` | Lame de Minuit | Ténèbres · Attaque | Neutre | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `lame-de-roc.png` | Lame de Roc | Roche · Attaque | Riolu, Caninos, Mew | Aucun (capacité seule) | blocs de pierre, éclats de roche, poussière | ☐ |
| `lame-du-neant.png` | Lame du Néant | Ténèbres · Attaque | Vipélierre | **Vipélierre** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `lame-du-prince.png` | Lame du Prince | Acier · Attaque | Riolu | **Riolu** lance la capacité | métal brillant, reflets argentés, étincelles | ☐ |
| `lame-feuille.png` | Lame Feuille | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `lame-maudite.png` | Lame Maudite | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `lame-nocturne.png` | Lame Nocturne | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `lame-sanglante.png` | Lame Sanglante | Combat · Attaque | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `lame-sylvestre.png` | Lame Sylvestre | Plante · Attaque | Évoli | **Évoli** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `lance-flammes.png` | Lance-Flammes | Feu · Attaque | Kangourex, Caninos, Mew | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `lance-roc-ardent.png` | Lance-Roc Ardent | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `lance-soleil.png` | Lance-Soleil | Plante · Attaque | Vipélierre, Kangourex, Caninos, Mew | Aucun (capacité seule) | lianes, feuilles, graines et lumière verte | ☐ |
| `lance-soleil-celeste.png` | Lance-Soleil Céleste | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `lanterne-des-defunts.png` | Lanterne des Défunts | Feu · Talent | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `lanterne-gardienne.png` | Lanterne Gardienne | Feu · Technique | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `larcin.png` | Larcin | Ténèbres · Attaque | Kangourex, Caninos, Munja | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `larcin-sournois.png` | Larcin Sournois | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `laser-givre.png` | Laser Givré | Glace · Attaque | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `laser-glace.png` | Laser Glace | Glace · Attaque | Neutre | Aucun (capacité seule) | cristaux de glace, givre, brume froide bleutée | ☐ |
| `lechouille.png` | Léchouille | Spectre · Attaque | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `lechouille-des-ames.png` | Léchouille des Âmes | Spectre · Attaque | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `lettre-au-pere-noel.png` | Lettre au Père Noël | Normal · Technique | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `leurre.png` | Leurre | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `leurre-spatial.png` | Leurre Spatial | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `lever-du-soleil.png` | Lever du Soleil | Feu · Talent | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `levikinesie.png` | Lévikinésie | Psy · Technique | Munja | **Munja** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `liane-gigamax.png` | Liane Gigamax | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `liane-triomphale.png` | Liane Triomphale | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `lien-draconique.png` | Lien Draconique | Dragon · Talent | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `lien-du-destin.png` | Lien du Destin | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `lien-eternel.png` | Lien Éternel | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `lien-feerique.png` | Lien Féerique | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `ligotage.png` | Ligotage | Normal · Technique | Vipélierre | **Vipélierre** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `linceul-spectral.png` | Linceul Spectral | Spectre · Talent | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `lire-esprit.png` | Lire-Esprit | Normal · Talent | Riolu | **Riolu** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `liste-du-pere-noel.png` | Liste du Père Noël | Normal · Technique | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `livraison-express.png` | Livraison Express | Normal · Technique | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `lueur-feerique.png` | Lueur Féerique | Fée · Attaque | M. Mime | **M. Mime** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `lumi-psy.png` | Lumi-Psy | Psy · Attaque | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `lumi-queue.png` | Lumi-Queue | Insecte · Talent | Neutre | Aucun (capacité seule) | élytres, fils de soie, nuée verte | ☐ |
| `lumiere-astrale.png` | Lumière Astrale | Psy · Attaque | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `luminocanon.png` | Luminocanon | Acier · Attaque | Riolu, Mew, Posipi & Négapi | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `lune-montante.png` | Lune Montante | Ténèbres · Talent | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `lyophilisation.png` | Lyophilisation | Glace · Attaque | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `mach-punch.png` | Mach Punch | Combat · Attaque | Riolu, Zeraora | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `machination.png` | Machination | Ténèbres · Technique | Riolu, Mew, Posipi & Négapi, M. Mime, Zorua | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `machoire-electrique.png` | Mâchoire Électrique | Électrik · Attaque | Posipi & Négapi, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `machouille.png` | Mâchouille | Ténèbres · Attaque | Riolu, Kangourex, Caninos, Zorua | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `maconnerie.png` | Maçonnerie | Normal · Talent | M. Mime | **M. Mime** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `magma-primordial.png` | Magma Primordial | Feu · Talent | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `maitre-chocolatier.png` | Maître Chocolatier | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `maitre-de-l-illusion.png` | Maître de l’Illusion | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `maitre-de-the.png` | Maître de Thé | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `malediction.png` | Malédiction | Spectre · Talent | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `malediction-d-hisui.png` | Malédiction d’Hisui | Spectre · Technique | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `malefice.png` | Maléfice | Spectre · Talent | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `malefice-des-ames.png` | Maléfice des Âmes | Spectre · Technique | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `malice.png` | Malice | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `mania.png` | Mania | Normal · Attaque | Caninos | **Caninos** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `marchand-de-sable.png` | Marchand de Sable | Psy · Attaque | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `maree-du-gardien.png` | Marée du Gardien | Eau · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `maree-haute.png` | Marée Haute | Eau · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `maree-protectrice.png` | Marée Protectrice | Eau · Talent | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `marque-du-vainqueur.png` | Marque du Vainqueur | Ténèbres · Technique | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `marque-gigamax.png` | Marque Gigamax | Ténèbres · Technique | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `marto-poing.png` | Marto-Poing | Combat · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `mascarade.png` | Mascarade | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `masque-de-kitsune.png` | Masque de Kitsune | Spectre · Technique | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `masque-de-la-rancune.png` | Masque de la Rancune | Spectre · Technique | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `masque-du-champion.png` | Masque du Champion | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `masque-ecarlate.png` | Masque Écarlate | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `masque-use.png` | Masque Usé | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `mastic.png` | Mastic | Normal · Technique | M. Mime | **M. Mime** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mauvais-oeil.png` | Mauvais Œil | Ténèbres · Statut | Neutre, Zeraora | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `mauvais-reve.png` | Mauvais Rêve | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `mauvais-sort.png` | Mauvais Sort | Spectre · Technique | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `meditation.png` | Méditation | Psy · Technique | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `mega-evolution.png` | Méga-Évolution | Normal · Talent | Kangourex, Zeraora | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mega-sangsue.png` | Méga-Sangsue | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `megaphone.png` | Mégaphone | Normal · Attaque | Caninos, Évoli | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `megapoing.png` | Mégapoing | Normal · Attaque | Riolu | **Riolu** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `melange-protecteur.png` | Mélange Protecteur | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `memento.png` | Mémento | Ténèbres · Technique | Neutre | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `mendiant.png` | Mendiant | Normal · Technique | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `metalaser.png` | Métalaser | Acier · Attaque | Riolu | **Riolu** lance la capacité | métal brillant, reflets argentés, étincelles | ☐ |
| `metamorphe.png` | Métamorphe | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `meteore-maternel.png` | Météore Maternel | Dragon · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `meteore-roc.png` | Météore Roc | Roche · Attaque | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `meteores.png` | Météores | Normal · Attaque | Riolu, Vipélierre, Caninos, Mew, Crèmy, Évoli | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `metier-a-tisser.png` | Métier à Tisser | Psy · Technique | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `metronome.png` | Métronome | Normal · Technique | Riolu, Mew, Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `midi.png` | Midi | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mie-doree.png` | Mie Dorée | Normal · Technique | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mille-visages.png` | Mille Visages | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `mime-infini.png` | Mime Infini | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `mimetisme.png` | Mimétisme | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mimi-queue.png` | Mimi-Queue | Normal · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mimi-queue-joueuse.png` | Mimi-Queue Joueuse | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mimique.png` | Mimique | Normal · Technique | Mew, M. Mime, Évoli | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `minuit.png` | Minuit | Ténèbres · Technique | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `minuteur.png` | Minuteur | Normal · Technique | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mirage.png` | Mirage | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `miroir-brise.png` | Miroir Brisé | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `miroir-de-glace.png` | Miroir de Glace | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `miroir-spectral.png` | Miroir Spectral | Psy · Talent | Munja | **Munja** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `mise-a-la-terre.png` | Mise à la Terre | Sol · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | terre, sable, roches qui jaillissent du sol | ☐ |
| `mise-en-joue.png` | Mise en Joue | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `missing-number.png` | Missing Number | Normal · Attaque | Mew | **Mew** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `missingno-sauvage.png` | MissingNo. Sauvage | Normal · Technique | Mew | **Mew** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mitra-poing.png` | Mitra-Poing | Combat · Attaque | Riolu, Kangourex | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `mochi-moelleux.png` | Mochi Moelleux | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `moi-d-abord.png` | Moi d'Abord | Normal · Attaque | Mew, Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `moins-absolu.png` | Moins Absolu | Électrik · Talent | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `moins-synchro.png` | Moins Synchro | Électrik · Talent | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `monde-des-reves.png` | Monde des Rêves | Fée · Talent | Mew | **Mew** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `morphing.png` | Morphing | Normal · Technique | Mew | **Mew** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `morsure.png` | Morsure | Ténèbres · Attaque | Caninos, Riolu, Kangourex, Munja, Zorua | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `morsure-du-marathon.png` | Morsure du Marathon | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `morsure-espiegle.png` | Morsure Espiègle | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `morsure-nocturne.png` | Morsure Nocturne | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `morsure-plasma.png` | Morsure Plasma | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `morsure-spectrale.png` | Morsure Spectrale | Spectre · Attaque | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `mortier.png` | Mortier | Normal · Technique | M. Mime | **M. Mime** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mue.png` | Mue | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `mue-brillante.png` | Mue Brillante | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `mue-de-la-nuit.png` | Mue de la Nuit | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `mue-eclatee.png` | Mue Éclatée | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `mue-express.png` | Mue Express | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `mue-ultime.png` | Mue Ultime | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `multi-masques.png` | Multi-Masques | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `mur-de-creme.png` | Mur de Crème | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `mur-de-fer.png` | Mur de Fer | Acier · Technique | Riolu, Kangourex, Mew | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `mur-de-givre.png` | Mur de Givre | Glace · Technique | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `mur-gigamax.png` | Mur Gigamax | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `mur-invisible.png` | Mur Invisible | Normal · Talent | M. Mime | **M. Mime** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `mur-lumiere.png` | Mur Lumière | Psy · Talent | Vipélierre, Mew, Posipi & Négapi, M. Mime | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `mur-triomphal.png` | Mur Triomphal | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `navette-stellaire.png` | Navette Stellaire | Psy · Attaque | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `neant-avide.png` | Néant Avide | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `neant-spatial.png` | Néant Spatial | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `nectar-venimeux.png` | Nectar Venimeux | Poison · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `neige.png` | Neige | Glace · Technique | Neutre | Aucun (capacité seule) | cristaux de glace, givre, brume froide bleutée | ☐ |
| `neige-eternelle.png` | Neige Éternelle | Glace · Attaque | Munja | **Munja** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `nid-de-dragon.png` | Nid de Dragon | Dragon · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `ningale-eternel.png` | Ningale Éternel | Insecte · Talent | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `nitrocharge.png` | Nitrocharge | Feu · Attaque | Caninos, Riolu | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `noeud-herbe.png` | Nœud Herbe | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `noeud-ruban.png` | Nœud Ruban | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `normalomax-evolutif.png` | Normalomax Évolutif | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `nuage-duveteux.png` | Nuage Duveteux | Fée · Technique | Mew | **Mew** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `nuee-d-esprits.png` | Nuée d’Esprits | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `nuee-de-plumes.png` | Nuée de Plumes | Spectre · Technique | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `nuit-de-noel.png` | Nuit de Noël | Glace · Technique | Munja | **Munja** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `nuit-lunaire.png` | Nuit Lunaire | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `nuit-noire.png` | Nuit Noire | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `nuit-sans-fin.png` | Nuit sans Fin | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `observation.png` | Observation | Psy · Technique | Brindibou | **Brindibou** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `octet-corrompu.png` | Octet Corrompu | Normal · Attaque | Mew | **Mew** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `oeil-de-nuit.png` | Œil de Nuit | Ténèbres · Technique | Brindibou | **Brindibou** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `oeil-du-rapace.png` | Œil du Rapace | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `oeil-percant.png` | Œil Perçant | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `oeil-spatial.png` | Œil Spatial | Psy · Technique | Brindibou | **Brindibou** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `oeil-spectral.png` | Œil Spectral | Spectre · Talent | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `oeil-trouble.png` | Œil Trouble | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `oeillade.png` | Œillade | Fée · Technique | Riolu, Évoli | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `oeuf-draconique.png` | Œuf Draconique | Dragon · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `ombre-chasseuse.png` | Ombre Chasseuse | Spectre · Attaque | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-errante.png` | Ombre Errante | Spectre · Attaque | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-eternelle.png` | Ombre Éternelle | Spectre · Talent | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-fulgurante.png` | Ombre Fulgurante | Spectre · Attaque | Zeraora | **Zeraora** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-furtive.png` | Ombre Furtive | Spectre · Attaque | Munja, Brindibou | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-gigamax.png` | Ombre Gigamax | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-lunaire.png` | Ombre Lunaire | Ténèbres · Technique | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `ombre-nocturne.png` | Ombre Nocturne | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-percante.png` | Ombre Perçante | Spectre · Attaque | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-portee.png` | Ombre Portée | Spectre · Attaque | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-rampante.png` | Ombre Rampante | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-rancuniere.png` | Ombre Rancunière | Spectre · Attaque | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-tisseuse.png` | Ombre Tisseuse | Spectre · Talent | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-traquante.png` | Ombre Traquante | Spectre · Statut | Neutre, Zeraora | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `ombre-trompeuse.png` | Ombre Trompeuse | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `onde-de-choc.png` | Onde de Choc | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `onde-de-ferveur.png` | Onde de Ferveur | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `onde-folie.png` | Onde Folie | Spectre · Technique | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `onde-infinimax.png` | Onde Infinimax | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `onde-moins.png` | Onde Moins | Spectre · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `onde-psy.png` | Onde Psy | Psy · Attaque | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `onde-trouble.png` | Onde Trouble | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `onde-vide.png` | Onde Vide | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `onde-vitree.png` | Onde Vitrée | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `orage-gigamax.png` | Orage Gigamax | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `orage-x.png` | Orage X | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `ouragan.png` | Ouragan | Dragon · Attaque | Vipélierre, Posipi & Négapi | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `ouvriere.png` | Ouvrière | Insecte · Attaque | Quelorior | **Quelorior** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `pacte-d-outre-tombe.png` | Pacte d’Outre-Tombe | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `pacte-des-ames.png` | Pacte des Âmes | Spectre · Technique | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `pacte-des-gardiens.png` | Pacte des Gardiens | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `pacte-funeste.png` | Pacte Funeste | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `pacte-spectral.png` | Pacte Spectral | Spectre · Talent | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `paillettes.png` | Paillettes | Fée · Technique | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `pain-perdu.png` | Pain Perdu | Normal · Technique | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `palais-de-glace.png` | Palais de Glace | Glace · Talent | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `palet-d-or.png` | Palet d’Or | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `palet-menthe.png` | Palet Menthe | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `palette-eclatante.png` | Palette Éclatante | Normal · Attaque | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `pantomime.png` | Pantomime | Fée · Talent | M. Mime | **M. Mime** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `pantomime-eclatante.png` | Pantomime Éclatante | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `papier-cadeau.png` | Papier Cadeau | Normal · Technique | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `papillote.png` | Papillote | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `paquet-piege.png` | Paquet Piégé | Ténèbres · Talent | Munja | **Munja** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `pare-feu.png` | Pare-Feu | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `paresse.png` | Paresse | Normal · Technique | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `parfum-gourmand.png` | Parfum Gourmand | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `paroi-psy.png` | Paroi Psy | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `partage-force.png` | Partage Force | Psy · Technique | Neutre | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `pas-de-cote.png` | Pas de Côté | Fée · Technique | M. Mime, Évoli | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `pas-de-geta.png` | Pas de Geta | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `pas-eclair.png` | Pas Éclair | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `pas-fantome.png` | Pas Fantôme | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `pas-furtif.png` | Pas Furtif | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `pas-lunaire.png` | Pas Lunaire | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `pate-feuilletee.png` | Pâte Feuilletée | Normal · Technique | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `patience.png` | Patience | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `patte-agile.png` | Patte Agile | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `peau-dure.png` | Peau Dure | Plante · Talent | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `peau-neuve.png` | Peau Neuve | Insecte · Talent | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `pelage-ardent.png` | Pelage Ardent | Feu · Technique | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `pelage-doux.png` | Pelage Doux | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `perchoir.png` | Perchoir | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `permucoeur.png` | Permucœur | Psy · Technique | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `permuforce.png` | Permuforce | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `permugarde.png` | Permugarde | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `permutation.png` | Permutation | Psy · Technique | Zorua | **Zorua** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `persecution.png` | Persécution | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `petit-mais-costaud.png` | Petit mais Costaud | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `petit-poing-feu.png` | Petit Poing Feu | Feu · Attaque | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `peur-panique.png` | Peur Panique | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `photocopie.png` | Photocopie | Normal · Technique | Riolu | **Riolu** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `phytomixeur.png` | Phytomixeur | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `pic-volt.png` | Pic Volt | Électrik · Attaque | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `pico-defense.png` | Pico-Défense | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `picore.png` | Picore | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `picpic.png` | Picpic | Vol · Attaque | Munja, Brindibou | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `pics-toxik.png` | Pics Toxik | Poison · Talent | Neutre | Aucun (capacité seule) | liquide et fumée violets, bulles toxiques | ☐ |
| `piece-de-resistance.png` | Pièce de Résistance | Feu · Technique | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `piece-montee.png` | Pièce Montée | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `piece-montee-spatiale.png` | Pièce Montée Spatiale | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `pied-bruleur.png` | Pied Brûleur | Feu · Attaque | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `pied-voltige.png` | Pied Voltige | Combat · Attaque | Riolu, Zeraora | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `piege-de-roc.png` | Piège de Roc | Roche · Talent | Neutre | Aucun (capacité seule) | blocs de pierre, éclats de roche, poussière | ☐ |
| `pierre-evolutive.png` | Pierre Évolutive | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `pierre-philosophale.png` | Pierre Philosophale | Poison · Talent | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `pietisol.png` | Piétisol | Sol · Attaque | Riolu, Kangourex, Caninos, Mew | Aucun (capacité seule) | terre, sable, roches qui jaillissent du sol | ☐ |
| `pile-de-cadeaux.png` | Pile de Cadeaux | Normal · Technique | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `pinceau-dore.png` | Pinceau Doré | Normal · Attaque | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `pinceau-dynamax.png` | Pinceau Dynamax | Normal · Attaque | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `pique-aerien.png` | Piqué Aérien | Vol · Attaque | Munja | **Munja** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `piqure.png` | Piqûre | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `pirouette.png` | Pirouette | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `pisto-poing.png` | Pisto-Poing | Acier · Attaque | Riolu, Zeraora | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `pistolet-a-o.png` | Pistolet à O | Eau · Attaque | Neutre | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `pixel-mort.png` | Pixel Mort | Normal · Attaque | Mew | **Mew** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `plagiat.png` | Plagiat | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `plaie-croix.png` | Plaie-Croix | Insecte · Attaque | Neutre | Aucun (capacité seule) | élytres, fils de soie, nuée verte | ☐ |
| `plaquage.png` | Plaquage | Normal · Attaque | Riolu, Vipélierre, Kangourex, Caninos, Mew | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `plasma-couronne.png` | Plasma Couronné | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `plasma-de-la-nuit.png` | Plasma de la Nuit | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `plasma-primordial.png` | Plasma Primordial | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `plateau-de-the.png` | Plateau de Thé | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `plateau-laque.png` | Plateau Laqué | Normal · Talent | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `pleine-lune.png` | Pleine Lune | Fée · Attaque | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `plenitude.png` | Plénitude | Psy · Talent | Riolu, Vipélierre, Mew, M. Mime | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `plongee.png` | Plongée | Eau · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `plongeon.png` | Plongeon | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `pluie-de-cacao.png` | Pluie de Cacao | Plante · Attaque | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `pluie-de-fleches.png` | Pluie de Flèches | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `pluie-de-graines.png` | Pluie de Graines | Plante · Attaque | Brindibou, Évoli | Aucun (capacité seule) | lianes, feuilles, graines et lumière verte | ☐ |
| `pluie-de-konpeito.png` | Pluie de Konpeitō | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `pluie-de-petales.png` | Pluie de Pétales | Fée · Attaque | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `pluie-de-stalactites.png` | Pluie de Stalactites | Glace · Attaque | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `pluie-ecarlate.png` | Pluie Écarlate | Plante · Attaque | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `pluie-olympique.png` | Pluie Olympique | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `plumage.png` | Plumage | Vol · Technique | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `plumage-spectral.png` | Plumage Spectral | Spectre · Talent | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `plume-boomerang.png` | Plume Boomerang | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `plume-cachee.png` | Plume Cachée | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `plume-ecarlate.png` | Plume Écarlate | Combat · Attaque | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `plume-fantome.png` | Plume Fantôme | Spectre · Technique | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `plume-spectrale.png` | Plume Spectrale | Spectre · Attaque | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `plumes-aiguisees.png` | Plumes Aiguisées | Spectre · Talent | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `plumes-barbelees.png` | Plumes Barbelées | Combat · Talent | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `plumes-coupantes.png` | Plumes Coupantes | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `plumes-de-la-nuit.png` | Plumes de la Nuit | Spectre · Technique | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `plumes-douces.png` | Plumes Douces | Fée · Technique | Brindibou | **Brindibou** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `plus-synchro.png` | Plus Synchro | Électrik · Talent | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `poing-boost.png` | Poing Boost | Combat · Attaque | Riolu, Kangourex | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `poing-braise.png` | Poing Braise | Feu · Attaque | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `poing-comete.png` | Poing Comète | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `poing-de-feu.png` | Poing de Feu | Feu · Attaque | Kangourex, Mew, M. Mime | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `poing-de-l-arene.png` | Poing de l’Arène | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `poing-du-marathon.png` | Poing du Marathon | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `poing-dynamax.png` | Poing Dynamax | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `poing-eclair.png` | Poing Éclair | Électrik · Attaque | Riolu, Kangourex, Mew, M. Mime, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `poing-fourbe.png` | Poing Fourbe | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `poing-glace.png` | Poing Glace | Glace · Attaque | Riolu, Mew, M. Mime | Aucun (capacité seule) | cristaux de glace, givre, brume froide bleutée | ☐ |
| `poing-meteore.png` | Poing Météore | Acier · Attaque | Riolu | **Riolu** lance la capacité | métal brillant, reflets argentés, étincelles | ☐ |
| `poing-ombre.png` | Poing Ombre | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `poing-pastel.png` | Poing Pastel | Fée · Attaque | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `poing-plasma.png` | Poing Plasma | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `poing-volcan.png` | Poing Volcan | Feu · Attaque | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `poing-karate.png` | Poing-Karaté | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `poisse.png` | Poisse | Ténèbres · Statut | Neutre | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `polarite-moins.png` | Polarité Moins | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `polarite-plus.png` | Polarité Plus | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `pole-negatif.png` | Pôle Négatif | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `pole-x.png` | Pôle X | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `polyvalence.png` | Polyvalence | Normal · Talent | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ponction.png` | Ponction | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `possede.png` | Possédé | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `possessif.png` | Possessif | Psy · Technique | Mew, Zorua | **Zorua** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `possession.png` | Possession | Spectre · Talent | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `posture-du-ronin.png` | Posture du Rōnin | Combat · Technique | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `potentiel-cache.png` | Potentiel Caché | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `potentiel-infini.png` | Potentiel Infini | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `potentiel-spatial.png` | Potentiel Spatial | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `poudre-d-etoile.png` | Poudre d’Étoile | Fée · Technique | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `poudreuse.png` | Poudreuse | Glace · Attaque | Neutre | Aucun (capacité seule) | cristaux de glace, givre, brume froide bleutée | ☐ |
| `poudreuse-glacee.png` | Poudreuse Glacée | Glace · Attaque | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `poursuite.png` | Poursuite | Ténèbres · Attaque | Vipélierre, Caninos, Zorua | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `poussee-murale.png` | Poussée Murale | Combat · Attaque | M. Mime | **M. Mime** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `poussiere-d-etoile.png` | Poussière d’Étoile | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `poussiere-de-lune.png` | Poussière de Lune | Fée · Attaque | Mew | **Mew** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `pouvoir-antique.png` | Pouvoir Antique | Roche · Attaque | Neutre | Aucun (capacité seule) | blocs de pierre, éclats de roche, poussière | ☐ |
| `pouvoir-lunaire.png` | Pouvoir Lunaire | Fée · Attaque | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `praline-cerise.png` | Praliné Cerise | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `praline-croquant.png` | Praliné Croquant | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `prechauffage.png` | Préchauffage | Feu · Technique | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `precipite.png` | Précipité | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `predateur.png` | Prédateur | Ténèbres · Attaque | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `premonition.png` | Prémonition | Psy · Attaque | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `prescience.png` | Prescience | Psy · Attaque | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `prevention.png` | Prévention | Combat · Technique | Riolu, M. Mime | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `prisme-eclate.png` | Prisme Éclaté | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `prisme-evolutif.png` | Prisme Évolutif | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `prisme-psychique.png` | Prisme Psychique | Psy · Attaque | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `prisme-solaire.png` | Prisme Solaire | Psy · Attaque | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `prison-electrique.png` | Prison Électrique | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `procession-des-ames.png` | Procession des Âmes | Spectre · Technique | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `proie.png` | Proie | Ténèbres · Technique | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `projection.png` | Projection | Combat · Attaque | Riolu, Kangourex | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `prolongation.png` | Prolongation | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `protection.png` | Protection | Normal · Technique | Riolu, Vipélierre, Kangourex, Mew, M. Mime | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `provoc.png` | Provoc | Ténèbres · Technique | Vipélierre, Mew, Zorua | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `psycho-boost.png` | Psycho Boost | Psy · Attaque | Neutre | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `psycho-croc.png` | Psycho-Croc | Psy · Attaque | Caninos | **Caninos** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `psychomax.png` | Psychomax | Psy · Attaque | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `psychomax-mime.png` | Psychomax Mimé | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `psyko.png` | Psyko | Psy · Attaque | Riolu, Mew, M. Mime | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `psyko-aube.png` | Psyko-Aube | Psy · Attaque | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `psyko-marathon.png` | Psyko-Marathon | Psy · Attaque | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `psyko-rafale.png` | Psyko-Rafale | Psy · Attaque | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `psykoud-boul.png` | Psykoud'Boul | Psy · Attaque | Riolu, Mew | **Riolu** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `puissance.png` | Puissance | Normal · Technique | Kangourex, Zeraora | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `puissance-cachee.png` | Puissance Cachée | Normal · Attaque | Vipélierre, Caninos | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `puissance-mentale.png` | Puissance Mentale | Psy · Attaque | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `puredpois.png` | Purédpois | Poison · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `pyromax-ardent.png` | Pyromax Ardent | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `queue-d-acier.png` | Queue d’Acier | Acier · Attaque | Évoli | **Évoli** lance la capacité | métal brillant, reflets argentés, étincelles | ☐ |
| `queue-de-fer.png` | Queue de Fer | Acier · Attaque | Riolu, Vipélierre, Kangourex, Caninos | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `queue-frenetique.png` | Queue Frénétique | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `racines-du-podium.png` | Racines du Podium | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `racines-voraces.png` | Racines Voraces | Plante · Attaque | Évoli | **Évoli** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `racket.png` | Racket | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `rafale-argentee.png` | Rafale Argentée | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `rafale-de-plumes.png` | Rafale de Plumes | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `rafale-ecailles.png` | Rafale Écailles | Dragon · Attaque | Vipélierre | **Vipélierre** lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `rafale-psy.png` | Rafale Psy | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `rancune.png` | Rancune | Spectre · Talent | Kangourex, Munja | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `rancune-contagieuse.png` | Rancune Contagieuse | Spectre · Technique | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `rancune-de-branette-0-5.png` | Rancune de Branette (0/5) | Spectre · Technique | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `rancune-de-branette-1-5.png` | Rancune de Branette (1/5) | Spectre · Technique | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `rancune-de-branette-2-5.png` | Rancune de Branette (2/5) | Spectre · Technique | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `rancune-de-branette-3-5.png` | Rancune de Branette (3/5) | Spectre · Technique | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `rancune-de-branette-4-5.png` | Rancune de Branette (4/5) | Spectre · Technique | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `rancune-eternelle.png` | Rancune Éternelle | Spectre · Talent | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `rapace.png` | Rapace | Vol · Attaque | Neutre | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `rapace-plongeant.png` | Rapace Plongeant | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `rappel.png` | Rappel | Psy · Technique | M. Mime, Brindibou | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `rappel-en-scene.png` | Rappel en Scène | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `rayon-charge.png` | Rayon Chargé | Électrik · Attaque | Mew, M. Mime | **M. Mime** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `rayon-d-aurore.png` | Rayon d’Aurore | Feu · Attaque | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `rayon-dore.png` | Rayon Doré | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `rayon-eternel.png` | Rayon Éternel | Psy · Attaque | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `rayon-lunaire-rose.png` | Rayon Lunaire Rose | Fée · Attaque | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `rayon-matinal.png` | Rayon Matinal | Électrik · Attaque | Neutre | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `rayon-prismatique.png` | Rayon Prismatique | Normal · Attaque | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `rayon-signal.png` | Rayon Signal | Insecte · Attaque | Posipi & Négapi, Munja, Zeraora | Aucun (capacité seule) | élytres, fils de soie, nuée verte | ☐ |
| `rayon-simple.png` | Rayon Simple | Normal · Technique | Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `rayon-spectre.png` | Rayon Spectre | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `raz-de-maree.png` | Raz-de-Marée | Eau · Attaque | Évoli | **Évoli** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `raz-de-maree-maternel.png` | Raz-de-Marée Maternel | Eau · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `reacteur-plasma.png` | Réacteur Plasma | Électrik · Talent | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `reaction-en-chaine.png` | Réaction en Chaîne | Électrik · Attaque | Posipi & Négapi, Vipélierre | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `recette-de-la-maison.png` | Recette de la Maison | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `recharge.png` | Recharge | Électrik · Technique | Posipi & Négapi, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `recherche-de-masque.png` | Recherche de Masque | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `recolte-d-ames.png` | Récolte d’Âmes | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `reconstruction.png` | Reconstruction | Psy · Talent | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `recuperation.png` | Récupération | Normal · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `recyclage.png` | Recyclage | Normal · Technique | M. Mime | **M. Mime** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `reflet.png` | Reflet | Normal · Technique | Vipélierre, Caninos, Munja | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `reflet-givre.png` | Reflet Givré | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `reflet-irise.png` | Reflet Irisé | Psy · Technique | Neutre | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `reflet-magik.png` | Reflet Magik | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `reflet-psy.png` | Reflet Psy | Psy · Technique | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `reflet-trompeur.png` | Reflet Trompeur | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `reflexe-volt.png` | Réflexe Volt | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `regard-curieux.png` | Regard Curieux | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `regard-d-eclipse.png` | Regard d’Éclipse | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `regard-de-lune.png` | Regard de Lune | Ténèbres · Technique | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `regard-doux.png` | Regard Doux | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `regard-du-vainqueur.png` | Regard du Vainqueur | Psy · Technique | Brindibou | **Brindibou** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `regard-fixe.png` | Regard Fixe | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `regard-gigamax.png` | Regard Gigamax | Psy · Technique | Brindibou | **Brindibou** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `regard-hypnotique.png` | Regard Hypnotique | Psy · Technique | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `regard-medusant.png` | Regard Médusant | Normal · Technique | Vipélierre, Zeraora | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `regard-noir.png` | Regard Noir | Spectre · Statut | Neutre, Vipélierre, Zeraora, Évoli | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `regard-touchant.png` | Regard Touchant | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `regard-vide.png` | Regard Vide | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `relais.png` | Relais | Normal · Technique | Mew, Posipi & Négapi | **Posipi & Négapi** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `relais-des-gardiens.png` | Relais des Gardiens | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `remiges-ecarlates.png` | Rémiges Écarlates | Combat · Technique | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `rempart-brulant.png` | Rempart Brûlant | Feu · Technique | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `rempart-spatial.png` | Rempart Spatial | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `rempart-x.png` | Rempart X | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `renfort.png` | Renfort | Normal · Technique | M. Mime | **M. Mime** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `rengorgement.png` | Rengorgement | Normal · Technique | Riolu, Kangourex | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `reniflage.png` | Reniflage | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `renversement.png` | Renversement | Ténèbres · Technique | Neutre | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `repasse-en-cuisine.png` | Repasse en Cuisine | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `reperage.png` | Repérage | Ténèbres · Technique | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `repertoire.png` | Répertoire | Normal · Technique | Zorua | **Zorua** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `repos.png` | Repos | Psy · Technique | Vipélierre, Kangourex, Caninos, Mew | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `repos-onirique.png` | Repos Onirique | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `represailles.png` | Représailles | Ténèbres · Attaque | Riolu, Zorua | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `requiem-du-ninja.png` | Requiem du Ninja | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `requiem-infinimax.png` | Requiem Infinimax | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `requiem-spectral.png` | Requiem Spectral | Spectre · Attaque | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `resonance-spectrale.png` | Résonance Spectrale | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `ressac.png` | Ressac | Eau · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `ressentiment.png` | Ressentiment | Spectre · Attaque | Zorua | **Zorua** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `retour.png` | Retour | Normal · Attaque | Vipélierre, Kangourex, Caninos | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `retour-affectueux.png` | Retour Affectueux | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `retour-de-baton.png` | Retour de Bâton | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `retour-de-fleche.png` | Retour de Flèche | Vol · Talent | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `retour-des-fleches.png` | Retour des Flèches | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `retournement.png` | Retournement | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `revanche-maudite.png` | Revanche Maudite | Spectre · Attaque | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `reve-eveille.png` | Rêve Éveillé | Fée · Technique | Mew | **Mew** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `reve-lourd.png` | Rêve Lourd | Fée · Statut | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `reve-lucide.png` | Rêve Lucide | Psy · Talent | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `reverence.png` | Révérence | Normal · Technique | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `rideau-de-la-nuit.png` | Rideau de la Nuit | Psy · Technique | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `rideau-de-neige.png` | Rideau de Neige | Glace · Technique | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `rideau-de-scene.png` | Rideau de Scène | Fée · Technique | M. Mime | **M. Mime** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `rideau-electrik.png` | Rideau Électrik | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `rideau-final.png` | Rideau Final | Fée · Attaque | M. Mime | **M. Mime** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `riposte.png` | Riposte | Combat · Technique | Riolu, Kangourex | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `riposte-nocturne.png` | Riposte Nocturne | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `riposte-sournoise.png` | Riposte Sournoise | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `rire-moqueur.png` | Rire Moqueur | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `rituel-maudit.png` | Rituel Maudit | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `roc-ancestral.png` | Roc Ancestral | Roche · Talent | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `roc-boulet.png` | Roc-Boulet | Roche · Attaque | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `roche-fondue.png` | Roche Fondue | Roche · Attaque | Riolu | **Riolu** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `rodeur-spectral.png` | Rôdeur Spectral | Spectre · Attaque | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `roi-des-maledictions.png` | Roi des Malédictions | Spectre · Talent | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `role.png` | Rôle | Psy · Technique | Zorua | **Zorua** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `role-principal.png` | Rôle Principal | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `ronde-des-serres.png` | Ronde des Serres | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `ronflement.png` | Ronflement | Normal · Attaque | Vipélierre, Caninos | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `roue-de-feu.png` | Roue de Feu | Feu · Attaque | Caninos, Riolu | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `roule-boule.png` | Roulé-Boulé | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ruban-caramel.png` | Ruban Caramel | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `ruban-charmeur.png` | Ruban Charmeur | Fée · Attaque | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `ruban-dore.png` | Ruban Doré | Fée · Technique | Munja | **Munja** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `ruban-feerique.png` | Ruban Féerique | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `rubans-feeriques.png` | Rubans Féeriques | Fée · Talent | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `ruee-familiale.png` | Ruée Familiale | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ruee-infinimax.png` | Ruée Infinimax | Normal · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `rugissement.png` | Rugissement | Normal · Technique | Kangourex, Caninos, Munja | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `rugissement-ardent.png` | Rugissement Ardent | Feu · Technique | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `rugissement-mignon.png` | Rugissement Mignon | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `rune-protect.png` | Rune Protect | Normal · Technique | Vipélierre, Kangourex, Caninos, M. Mime | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ruse.png` | Ruse | Normal · Attaque | Riolu | **Riolu** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `sable-ardent.png` | Sable Ardent | Sol · Attaque | Caninos | **Caninos** lance la capacité | terre, sable, roches qui jaillissent du sol | ☐ |
| `sabotage.png` | Sabotage | Ténèbres · Attaque | Neutre | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `sacrifice.png` | Sacrifice | Combat · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `sage.png` | Sage | Fée · Technique | Munja | **Munja** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `saignee.png` | Saignée | Combat · Technique | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `salve.png` | Salve | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `sang-tenace.png` | Sang Tenace | Combat · Talent | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `sapin-illumine.png` | Sapin Illuminé | Plante · Talent | Munja | **Munja** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `sauvegarde-corrompue.png` | Sauvegarde Corrompue | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `savoir-de-crehelf.png` | Savoir de Créhelf | Psy · Talent | Neutre | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `sceau-maudit.png` | Sceau Maudit | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `scene-ouverte.png` | Scène Ouverte | Fée · Talent | M. Mime | **M. Mime** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `second-souffle.png` | Second Souffle | Normal · Technique | Kangourex, Neutre | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `second-visage.png` | Second Visage | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `seconde-peau.png` | Seconde Peau | Insecte · Technique | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `seduction.png` | Séduction | Normal · Technique | Vipélierre | **Vipélierre** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `seisme.png` | Séisme | Sol · Attaque | Riolu, Kangourex, Mew | Aucun (capacité seule) | terre, sable, roches qui jaillissent du sol | ☐ |
| `sentence.png` | Sentence | Ténèbres · Technique | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `sentinelle.png` | Sentinelle | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `serres-d-acier.png` | Serres d’Acier | Acier · Attaque | Munja | **Munja** lance la capacité | métal brillant, reflets argentés, étincelles | ☐ |
| `serres-d-hisui.png` | Serres d’Hisui | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `serres-d-ombre.png` | Serres d'Ombre | Spectre · Attaque | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `serres-du-ronin.png` | Serres du Rōnin | Combat · Attaque | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `seve-vorace.png` | Sève Vorace | Plante · Attaque | Évoli | **Évoli** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `siffl-herbe.png` | Siffl'Herbe | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `siphon.png` | Siphon | Eau · Attaque | Évoli | **Évoli** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `soie-eternelle.png` | Soie Éternelle | Psy · Talent | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `soin.png` | Soin | Normal · Technique | Neutre, Posipi & Négapi | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `soleil-ecarlate.png` | Soleil Écarlate | Feu · Technique | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `soleil-intense.png` | Soleil Intense | Feu · Technique | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `sombre-presage.png` | Sombre Présage | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `sombromax.png` | Sombromax | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `sommeil-profond.png` | Sommeil Profond | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `songe.png` | Songe | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `songe-infini.png` | Songe Infini | Fée · Technique | Mew | **Mew** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `songe-prophetique.png` | Songe Prophétique | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `sorbet.png` | Sorbet | Glace · Technique | Crèmy | **Crèmy** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `sort-maudit.png` | Sort Maudit | Spectre · Technique | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `soucigraine.png` | Soucigraine | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `souffle-draconique.png` | Souffle Draconique | Dragon · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `souffle-du-petit.png` | Souffle du Petit | Dragon · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | énergie draconique bleue et violette, écailles | ☐ |
| `souffle-du-vainqueur.png` | Souffle du Vainqueur | Combat · Technique | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `souffle-givre.png` | Souffle Givré | Glace · Technique | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `souplesse.png` | Souplesse | Normal · Attaque | Vipélierre | **Vipélierre** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `souvenir.png` | Souvenir | Spectre · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `souvenir-ancestral.png` | Souvenir Ancestral | Psy · Technique | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `souvenir-vole.png` | Souvenir Volé | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `spectromax.png` | Spectromax | Spectre · Attaque | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `spirale-florale.png` | Spirale Florale | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `sprint-statique.png` | Sprint Statique | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `stalactite-de-glace.png` | Stalactite de Glace | Glace · Attaque | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `strido-son.png` | Strido-Son | Acier · Technique | Riolu | **Riolu** lance la capacité | métal brillant, reflets argentés, étincelles | ☐ |
| `suc-digestif.png` | Suc Digestif | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `sucre-d-orge.png` | Sucre d’Orge | Fée · Technique | Munja | **Munja** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `super-volcan.png` | Super-Volcan | Feu · Attaque | Riolu | **Riolu** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `supercherie.png` | Supercherie | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `surcharge.png` | Surcharge | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `surcharge-polaire.png` | Surcharge Polaire | Électrik · Talent | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `surchauffe.png` | Surchauffe | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `surf.png` | Surf | Eau · Attaque | Neutre | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `surprise.png` | Surprise ! | Normal · Attaque | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `sursaut-d-ame.png` | Sursaut d’Âme | Normal · Technique | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `surtension.png` | Surtension | Électrik · Talent | Posipi & Négapi, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `surtension-x.png` | Surtension X | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `survinsecte.png` | Survinsecte | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `survoltage.png` | Survoltage | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `synchro-victorieuse.png` | Synchro Victorieuse | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `synchrobruit.png` | Synchrobruit | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `synthese.png` | Synthèse | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `tablette.png` | Tablette | Normal · Attaque | Crèmy | **Crèmy** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `tacle-feu.png` | Tacle Feu | Feu · Attaque | Caninos | **Caninos** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `taillade.png` | Taillade | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `taiyaki-croustillant.png` | Taiyaki Croustillant | Eau · Technique | Crèmy | **Crèmy** lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `tapisserie-celeste.png` | Tapisserie Céleste | Psy · Technique | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `tarte-infinimax.png` | Tarte Infinimax | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `tarte-tatin.png` | Tarte Tatin | Feu · Attaque | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `tasse-fumante.png` | Tasse Fumante | Feu · Technique | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `telekinesie.png` | Télékinésie | Psy · Talent | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `telluriforce.png` | Telluriforce | Sol · Attaque | Neutre | Aucun (capacité seule) | terre, sable, roches qui jaillissent du sol | ☐ |
| `temperage.png` | Tempérage | Feu · Talent | Crèmy | **Crèmy** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `tempete-de-neige.png` | Tempête de Neige | Glace · Attaque | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `tempete-de-noel.png` | Tempête de Noël | Glace · Attaque | Munja | **Munja** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `tempete-de-plumes.png` | Tempête de Plumes | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `tempete-de-sable.png` | Tempête de Sable | Roche · Technique | Neutre | Aucun (capacité seule) | blocs de pierre, éclats de roche, poussière | ☐ |
| `tempete-de-sakura.png` | Tempête de Sakura | Plante · Attaque | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `tempete-de-soie.png` | Tempête de Soie | Psy · Attaque | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `tempete-florale.png` | Tempête Florale | Plante · Attaque | Vipélierre, Évoli | Aucun (capacité seule) | lianes, feuilles, graines et lumière verte | ☐ |
| `tempete-florale-max.png` | Tempête Florale Max | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `tempete-majestueuse.png` | Tempête Majestueuse | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `tempete-plasma.png` | Tempête Plasma | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `tempete-sucree.png` | Tempête Sucrée | Fée · Attaque | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `tempete-verte.png` | Tempête Verte | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `tenacite.png` | Ténacité | Normal · Technique | Riolu, Vipélierre, Kangourex, Caninos, Mew, Munja | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `tenebres-lunaires.png` | Ténèbres Lunaires | Ténèbres · Attaque | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `tera-explosion.png` | Téra Explosion | Normal · Attaque | Caninos, Mew | **Caninos** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `tete-de-fer.png` | Tête de Fer | Acier · Attaque | Neutre | Aucun (capacité seule) | métal brillant, reflets argentés, étincelles | ☐ |
| `tete-de-pierre.png` | Tête de Pierre | Roche · Talent | Caninos | **Caninos** lance la capacité | blocs de pierre, éclats de roche, poussière | ☐ |
| `the-ceremoniel.png` | Thé Cérémoniel | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `the-matcha.png` | Thé Matcha | Plante · Technique | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `tir-barbele.png` | Tir Barbelé | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `tir-courbe.png` | Tir Courbe | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `tir-de-l-aube.png` | Tir de l'Aube | Plante · Attaque | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `tir-du-marathon.png` | Tir du Marathon | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `tir-ecarlate.png` | Tir Écarlate | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `tir-feuille.png` | Tir Feuille | Plante · Attaque | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `tir-longue-portee.png` | Tir Longue Portée | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `tir-percant.png` | Tir Perçant | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `tir-plume.png` | Tir Plume | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `tir-precis.png` | Tir Précis | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `tisse-ombre.png` | Tisse Ombre | Spectre · Attaque | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `toile-elek.png` | Toile Élek | Électrik · Attaque | Posipi & Négapi, Zeraora | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `toile-gigamax.png` | Toile Gigamax | Normal · Technique | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `toile-onirique.png` | Toile Onirique | Psy · Technique | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `toile-spatiale.png` | Toile Spatiale | Normal · Attaque | Quelorior | **Quelorior** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `tombee-du-rideau.png` | Tombée du Rideau | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `tomberoche.png` | Tomberoche | Roche · Attaque | Riolu, Kangourex | Aucun (capacité seule) | blocs de pierre, éclats de roche, poussière | ☐ |
| `tonnerre.png` | Tonnerre | Électrik · Attaque | Neutre | Aucun (capacité seule) | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `tonnerre-eclair.png` | Tonnerre Éclair | Électrik · Attaque | Évoli | **Évoli** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `tonnerre-partage.png` | Tonnerre Partagé | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `tonnerre-plasma.png` | Tonnerre Plasma | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `tonnerre-plus.png` | Tonnerre Plus | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `torgnoles.png` | Torgnoles | Normal · Attaque | Neutre, Posipi & Négapi, M. Mime | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `tornade.png` | Tornade | Vol · Attaque | Neutre | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `torpeur.png` | Torpeur | Psy · Statut | Neutre, Zorua | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `tour-de-magie.png` | Tour de Magie | Psy · Talent | Mew, M. Mime, Munja | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `tourbillon-cremeux.png` | Tourbillon Crémeux | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `tourbillon-de-poils.png` | Tourbillon de Poils | Normal · Attaque | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `tourmente.png` | Tourmente | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `tout-ou-rien.png` | Tout ou Rien | Combat · Attaque | Riolu | **Riolu** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `toxik.png` | Toxik | Poison · Technique | Neutre | Aucun (capacité seule) | liquide et fumée violets, bulles toxiques | ☐ |
| `toxine.png` | Toxine | Poison · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `toxine-instable.png` | Toxine Instable | Poison · Attaque | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `trame-du-destin.png` | Trame du Destin | Psy · Talent | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `tranch-herbe.png` | Tranch'Herbe | Plante · Attaque | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `tranche.png` | Tranche | Normal · Attaque | Munja | **Munja** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `tranche-nuit.png` | Tranche-Nuit | Ténèbres · Attaque | Neutre | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `tranche-ombre.png` | Tranche-Ombre | Ténèbres · Attaque | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `transmutation.png` | Transmutation | Poison · Technique | Vipélierre | **Vipélierre** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `traque.png` | Traque | Ténèbres · Attaque | Zeraora | **Zeraora** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `trefle-a-quatre-feuilles.png` | Trèfle à Quatre Feuilles | Plante · Technique | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `trefle-porte-bonheur.png` | Trèfle Porte-Bonheur | Plante · Technique | Crèmy | **Crèmy** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `trepignement.png` | Trépignement | Sol · Attaque | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | terre, sable, roches qui jaillissent du sol | ☐ |
| `tri-spectral.png` | Tri Spectral | Psy · Technique | Munja | **Munja** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `tricherie.png` | Tricherie | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `tricherie-spatiale.png` | Tricherie Spatiale | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `tricherie-totale.png` | Tricherie Totale | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `triple-axel-givre.png` | Triple Axel Givré | Glace · Attaque | M. Mime | **M. Mime** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `triple-feuille.png` | Triple Feuille | Plante · Attaque | Brindibou | **Brindibou** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `triple-fleche.png` | Triple Flèche | Combat · Attaque | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `troisieme-oeil.png` | Troisième Œil | Psy · Talent | Évoli | **Évoli** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `trone-vole.png` | Trône Volé | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `truffe-noire.png` | Truffe Noire | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `truffes-en-cascade.png` | Truffes en Cascade | Fée · Technique | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `tunnel.png` | Tunnel | Sol · Attaque | Kangourex, Caninos, Mew, Munja | Aucun (capacité seule) | terre, sable, roches qui jaillissent du sol | ☐ |
| `turbo.png` | Turbo | Feu · Talent | Caninos, Munja | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `turbo-charge.png` | Turbo-Charge | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `turbulence.png` | Turbulence | Vol · Technique | Neutre | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `turbulent.png` | Turbulent | Ténèbres · Technique | Munja | **Munja** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `typage.png` | Typage | Ténèbres · Talent | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `ultimapoing.png` | Ultimapoing | Normal · Attaque | Kangourex, Mew | **Kangourex** (avec son Bébé dans la poche) lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ultimawashi.png` | Ultimawashi | Normal · Attaque | Riolu, Kangourex, Mew | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `ultralaser.png` | Ultralaser | Normal · Attaque | Riolu, Vipélierre, Caninos, Mew | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `uppercut.png` | Uppercut | Normal · Attaque | Kangourex, Zeraora | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `usurpation.png` | Usurpation | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `va-et-vient.png` | Va-et-Vient | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `vague-de-fond.png` | Vague de Fond | Eau · Technique | Kangourex, Évoli | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `vague-negative.png` | Vague Négative | Électrik · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `vague-positive.png` | Vague Positive | Électrik · Attaque | Posipi & Négapi | **Posipi & Négapi** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `vague-protectrice.png` | Vague Protectrice | Eau · Technique | Kangourex | **Kangourex** (avec son Bébé dans la poche) lance la capacité | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `vague-psy.png` | Vague Psy | Psy · Attaque | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `vampi-poing.png` | Vampi-Poing | Combat · Attaque | Riolu, Kangourex, Mew | Aucun (capacité seule) | poings et coups, aura bleue, impact martial | ☐ |
| `vampibaiser.png` | Vampibaiser | Fée · Attaque | M. Mime, Crèmy | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `vampigraine.png` | Vampigraine | Plante · Technique | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `vampirisme.png` | Vampirisme | Insecte · Attaque | Neutre | Aucun (capacité seule) | élytres, fils de soie, nuée verte | ☐ |
| `vantardise.png` | Vantardise | Normal · Technique | Vipélierre, Caninos, Munja | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `vaste-pouvoir.png` | Vaste Pouvoir | Psy · Attaque | Mew | **Mew** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `vege-attaque.png` | Végé-Attaque | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `vegemax-vipere.png` | Végémax Vipère | Plante · Attaque | Vipélierre | **Vipélierre** lance la capacité | lianes, feuilles, graines et lumière verte | ☐ |
| `vengeance.png` | Vengeance | Normal · Attaque | Vipélierre, Kangourex, Caninos | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `venin-ancien.png` | Venin Ancien | Poison · Statut | Neutre | Aucun (capacité seule) | liquide et fumée violets, bulles toxiques | ☐ |
| `venin-corrosif.png` | Venin Corrosif | Poison · Talent | Posipi & Négapi | **Posipi & Négapi** lance la capacité | liquide et fumée violets, bulles toxiques | ☐ |
| `vent-argente.png` | Vent Argenté | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `vent-feerique.png` | Vent Féérique | Fée · Attaque | Neutre, Riolu | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `vent-glace.png` | Vent Glace | Glace · Attaque | Neutre | Aucun (capacité seule) | cristaux de glace, givre, brume froide bleutée | ☐ |
| `vibra-soin.png` | Vibra Soin | Psy · Technique | Riolu, M. Mime | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `vibraqua.png` | Vibraqua | Eau · Attaque | Riolu, Kangourex, Mew | Aucun (capacité seule) | jets et vagues d’eau bleue, éclaboussures | ☐ |
| `vibrecaille.png` | Vibrécaille | Dragon · Technique | Neutre | Aucun (capacité seule) | énergie draconique bleue et violette, écailles | ☐ |
| `vibrobscur.png` | Vibrobscur | Ténèbres · Attaque | Riolu, Mew, Zorua | Aucun (capacité seule) | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `vif-eclair.png` | Vif Éclair | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `vigilance.png` | Vigilance | Normal · Technique | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `visage-des-gardiens.png` | Visage des Gardiens | Ténèbres · Technique | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `visee-nocturne.png` | Visée Nocturne | Ténèbres · Technique | Brindibou | **Brindibou** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `vision-nocturne.png` | Vision Nocturne | Ténèbres · Talent | Brindibou | **Brindibou** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `vitesse-eternelle.png` | Vitesse Éternelle | Normal · Talent | Caninos | **Caninos** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `vitesse-extreme.png` | Vitesse Extrême | Normal · Attaque | Riolu, Caninos, Zeraora | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `vitesse-spatiale.png` | Vitesse Spatiale | Électrik · Technique | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `vitrail.png` | Vitrail | Psy · Talent | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `vitrine.png` | Vitrine | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `vitrine-doree.png` | Vitrine Dorée | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `vive-attaque.png` | Vive-Attaque | Normal · Attaque | Riolu, Caninos, Posipi & Négapi, Munja, Zorua, Zeraora, Crèmy | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `voeu.png` | Vœu | Normal · Technique | Neutre, Crèmy | Aucun (capacité seule) | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `voeu-brise.png` | Vœu Brisé | Spectre · Statut | Neutre | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `voeu-nacre.png` | Vœu Nacré | Fée · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `voie-de-l-archer-d-hisui.png` | Voie de l’Archer d’Hisui | Combat · Talent | Brindibou | **Brindibou** lance la capacité | poings et coups, aura bleue, impact martial | ☐ |
| `voie-du-the.png` | Voie du Thé | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `voile-ardent.png` | Voile Ardent | Feu · Technique | Évoli | **Évoli** lance la capacité | flammes orange et rouges, braises, chaleur | ☐ |
| `voile-aroma.png` | Voile Aroma | Fée · Talent | Crèmy | **Crèmy** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `voile-aurore.png` | Voile Aurore | Glace · Talent | Neutre | Aucun (capacité seule) | cristaux de glace, givre, brume froide bleutée | ☐ |
| `voile-brumeux.png` | Voile Brumeux | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `voile-coeur.png` | Voile Cœur | Fée · Technique | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `voile-d-ectoplasme.png` | Voile d’Ectoplasme | Spectre · Technique | Caninos | **Caninos** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `voile-d-etoiles.png` | Voile d’Étoiles | Fée · Technique | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `voile-d-ombre.png` | Voile d'Ombre | Spectre · Technique | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `voile-de-crepuscule.png` | Voile de Crépuscule | Normal · Technique | Évoli | **Évoli** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `voile-etoile.png` | Voile Étoilé | Psy · Technique | Vipélierre | **Vipélierre** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
| `voile-givre.png` | Voile Givré | Glace · Technique | Évoli | **Évoli** lance la capacité | cristaux de glace, givre, brume froide bleutée | ☐ |
| `voile-miroir.png` | Voile Miroir | Psy · Attaque | Vipélierre, M. Mime | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `voile-nacre.png` | Voile Nacré | Fée · Technique | Posipi & Négapi | **Posipi & Négapi** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `voile-nocturne.png` | Voile Nocturne | Spectre · Talent | Munja | **Munja** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `voile-rose.png` | Voile Rose | Fée · Technique | Riolu | **Riolu** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `voile-sombre.png` | Voile Sombre | Ténèbres · Technique | Évoli | **Évoli** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `voile-spectral.png` | Voile Spectral | Spectre · Technique | Caninos, Zorua | Aucun (capacité seule) | ombres violettes, flammes fantomatiques | ☐ |
| `voix-enjoleuse.png` | Voix Enjôleuse | Fée · Attaque | Neutre | Aucun (capacité seule) | lumière rose et blanche, étoiles, paillettes | ☐ |
| `voix-feerique.png` | Voix Féerique | Fée · Attaque | Évoli | **Évoli** lance la capacité | lumière rose et blanche, étoiles, paillettes | ☐ |
| `vol.png` | Vol | Vol · Attaque | Mew | **Mew** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `vol-de-nuit.png` | Vol de Nuit | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `vol-des-gardiens.png` | Vol des Gardiens | Vol · Attaque | Brindibou | **Brindibou** lance la capacité | bourrasques, plumes, courants d’air | ☐ |
| `vol-furtif.png` | Vol Furtif | Ténèbres · Attaque | Zorua | **Zorua** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `vol-plane.png` | Vol Plané | Vol · Technique | Kangourex, Brindibou | Aucun (capacité seule) | bourrasques, plumes, courants d’air | ☐ |
| `vol-silencieux.png` | Vol Silencieux | Ténèbres · Technique | Brindibou | **Brindibou** lance la capacité | ténèbres, griffes d’ombre, lueurs rouges | ☐ |
| `vol-spectral.png` | Vol Spectral | Spectre · Attaque | Brindibou | **Brindibou** lance la capacité | ombres violettes, flammes fantomatiques | ☐ |
| `vole-vie.png` | Vole-Vie | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `volonte-de-crefadet.png` | Volonté de Créfadet | Psy · Talent | Neutre | Aucun (capacité seule) | ondes psychiques roses et violettes, distorsion | ☐ |
| `volt-du-marathon.png` | Volt du Marathon | Électrik · Attaque | Zeraora | **Zeraora** lance la capacité | éclairs jaunes, étincelles, arcs électriques | ☐ |
| `volte-face.png` | Volte-Face | Insecte · Attaque | Zeraora | **Zeraora** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `vrombissement.png` | Vrombissement | Insecte · Attaque | Munja | **Munja** lance la capacité | élytres, fils de soie, nuée verte | ☐ |
| `vue-percante.png` | Vue Perçante | Normal · Talent | Brindibou | **Brindibou** lance la capacité | impact puissant, traînées de vitesse, onde de choc blanche | ☐ |
| `zenith.png` | Zénith | Feu · Talent | Vipélierre, Caninos | Aucun (capacité seule) | flammes orange et rouges, braises, chaleur | ☐ |
| `zone-magique.png` | Zone Magique | Psy · Talent | M. Mime | **M. Mime** lance la capacité | ondes psychiques roses et violettes, distorsion | ☐ |
