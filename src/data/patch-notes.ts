// Notes de mise à jour affichées depuis l'écran titre (la plus récente en premier).
export interface PatchNote { date: string; title: string; items: string[] }

export const PATCH_NOTES: PatchNote[] = [
  {
    date: '2 janvier 2027',
    title: 'Multijoueur : tous les modes',
    items: [
      'Dans le salon, l’hôte choisit le mode de jeu : Aventure, La Nuit Noire, Boss Rush ou Tournoi des Champions. Tous se jouent à deux ou à trois : mêmes combats, mêmes adversaires, chacun son deck.',
      'La Nuit Noire : le légendaire de l’embranchement (Zacian ou Zamazenta) se combat ensemble, puis il rejoint chaque joueur jusqu’à Éthernatos. Boss Rush : les dominants, les gardiens et Palkia se combattent ensemble ; brouillon, boutique et Centre, chacun de son côté. Tournoi : tout le monde affronte le même champion à chaque tour.',
    ],
  },
  {
    date: '2 janvier 2027',
    title: 'Ascension 20 : les némésis',
    items: [
      'Le Fardeau de l’Ascension a maintenant son illustration.',
      'Les 15 némésis ont maintenant leur capacité signature (copiable par Quelorior, volable avec le Masque Kitsune) : Aurasphère Noire, Don Céleste, Crocs Rocheux, Feu Sacré Arc-en-ciel, Rayon Mutant, Illusion Nocturne, Champ Mental, Vortex Cauchemar, Prémonition Funeste, Triple Morsure, Roc Tonnerre, Bouclier de Plumes, Festin Géant, Poing Analyse et Champ Magnétique.',
      'Au niveau 20 d’Ascension, le deuxième gardien de la fin de l’acte 3 est maintenant la némésis de ton Pokémon : un gardien qui contre sa mécanique. Lucario Obscur (pas d’Aura en perdant des PV pour Riolu), Shaymin (immunisé à la Vampigraine), Lougaroc (ignore le Bébé Kangourex), Ho-Oh (immunisé à la Brûlure), Deoxys, Zoroark, Gardevoir, Darkrai, Absol, Trioxhydre, Rhinastoc, Airmure, Ronflex Glouton, Métalosse et Magnézone.',
    ],
  },
  {
    date: '2 janvier 2027',
    title: 'Ascension : 20 niveaux de difficulté',
    items: [
      'Aventure : choisis un niveau d’Ascension sur la fiche du Pokémon (◀ ▶), de 1 à 20, comme dans Slay the Spire. Chaque niveau garde ceux d’avant : plus de Pokémon dominants, ennemis plus forts et plus résistants, moins de soins, le Fardeau de l’Ascension, une baie de moins, Marché plus cher… et au niveau 20, deux gardiens d’affilée à la fin de l’acte 3.',
      'Apaiser Dialga Primal au plus haut niveau atteint débloque le suivant (par Pokémon). Chaque niveau donne +5 % d’EXP en fin de run, et le niveau s’affiche en haut de l’écran pendant la run.',
    ],
  },
  {
    date: '2 janvier 2027',
    title: 'Crèmy : la Pâte remplace le Four',
    items: [
      'Le 2e archétype de Crèmy change : le Four disparaît, place à la Pâte. Certaines cartes donnent de la Pâte (Enfourner, Pâte Feuilletée, Fournée Express, Préchauffage, Pain Perdu), d’autres la dépensent toute pour de gros effets : Croûte Dorée (3 dégâts par Pâte), Fournée Royale (3 dégâts à tous par Pâte), Pièce de Résistance (4 Protection par Pâte), Tarte Tatin (une sucrerie par 2 Pâte). La Pâte reste tout le combat et s’affiche à côté de Crèmy.',
      'Coup de Rouleau frappe plus fort si tu as de la Pâte, Mie Dorée protège selon ta Pâte sans la dépenser, Minuteur double ta Pâte. Talents : Four à Bois (+1 Pâte par tour), Grand Four (la Pâte dépensée compte double), Chef Pâtissier (+1 Pâte par sucrerie dégustée).',
      'Skins Wagashi et Chocolatière : la sucrerie qui s’envole quand on la pose ou la déguste a maintenant l’image du skin (avant, c’était la sucrerie classique).',
    ],
  },
  {
    date: '2 janvier 2027',
    title: 'Voir les cartes améliorées en récompense',
    items: [
      'Choix de carte en récompense : nouvelle case « Voir améliorées » pour voir chaque carte telle qu’elle sera une fois améliorée (tu prends toujours la version normale). La case reste cochée d’une récompense à l’autre.',
    ],
  },
  {
    date: '1er janvier 2027',
    title: 'Multijoueur : correction du Disque Étrange',
    items: [
      'La Nuit Noire : Évoli et Crèmy évoluent bien après le légendaire de l’embranchement (le choix de leur forme ne s’affichait jamais).',
      'Boss Rush : Évoli évolue maintenant après le premier gardien (choix de sa forme au début de la deuxième section), comme Crèmy.',
      'Pyroli : son effet Adaptable inflige maintenant 2 Brûlure à la cible (avant : Détonation de la Brûlure). Crocs Ardents déclenche à la place la Détonation : 5 dégâts puis 2 dégâts par Brûlure de la cible (amélioré : 7 dégâts puis 3 par Brûlure).',
      'Multijoueur : le Disque Étrange (et les autres cartes Glitchées) ne désynchronise plus la partie. Avant, une carte Glitchée pouvait redevenir normale sur un seul écran quand quelqu’un jouait une carte, et ensuite seul l’hôte pouvait encore jouer.',
    ],
  },
  {
    date: '29 décembre 2026',
    title: 'Multijoueur : le Miroir Originel d’Arceus',
    items: [
      'Multijoueur : l’Encens Zen de Grodoudou marche maintenant à plusieurs : si un joueur l’a, les ennemis n’ont qu’1 PV pour tout le monde pendant ses 3 combats.',
      'Persian (du Boss) : Jackpot affaibli, il inflige maintenant 10 dégâts par tranche de 50 ₽ que tu as (avant : 3 dégâts par tranche de 10 ₽).',
      'Correction : apaiser Dialga Primal avec Porygon compte maintenant pour débloquer les Rouages (il faut toujours l’avoir fait avec 3 Pokémon différents).',
      'Crèmy : nouvelles têtes de Tournoi pour les skins Wagashi et Chocolatière (aussi utilisées pour les votes en multijoueur), et Crèmy Primordial redessiné (tête, sprite et illustration) pour ressembler davantage à Crèmy. Les illustrations de sélection de Wagashi et Chocolatière ne sont plus cachées par la fiche.',
      'Multijoueur : Arceus copie maintenant une carte du deck de chaque joueur encore debout : 2 cartes à deux, 3 cartes à trois (avant, il copiait seulement le deck de l’hôte). Le nom du propriétaire de chaque carte copiée est indiqué.',
    ],
  },
  {
    date: '29 décembre 2026',
    title: 'Multijoueur : votes et Pokémon des amis plus lisibles',
    items: [
      'Multijoueur : tes amis apparaissent sous leur vraie forme : évolutions (Lucario, Zoroark…), Charmilly avec sa crème et son ornement, skins.',
      'La coche ✅ de fin de tour est maintenant petite, à côté du nom du Pokémon.',
      'Le nom et les PV de tes amis se placent selon la taille de leur sprite : un Pokémon évolué ne les cache plus.',
      'Charmilly s’affiche un peu plus petit quand tu le joues (il paraissait énorme à côté des autres).',
      'Votes : la tête de chaque joueur s’affiche au-dessus de la case de la carte qu’il a choisie, et sur le choix qu’il a pris dans un événement.',
    ],
  },
  {
    date: '29 décembre 2026',
    title: 'Multijoueur : coffres mystère partagés',
    items: [
      'Multijoueur : le contenu d’un coffre mystère est le même pour tout le monde. Soit chacun reçoit son trésor, soit Mordudor (ou Gromago) surgit, et vous le combattez tous ensemble.',
      'Si c’est un voleur, il ne laisse partir personne : « Le laisser » lance aussi le combat. Après la victoire, chacun reçoit le butin.',
    ],
  },
  {
    date: '29 décembre 2026',
    title: 'Multijoueur : deux blocages corrigés',
    items: [
      'Multijoueur : une coche ✅ s’affiche au-dessus de chaque Pokémon qui a cliqué sur « Fin du tour » (le tien aussi), pour voir d’un coup d’œil qui joue encore.',
      'Multijoueur : si le dernier joueur à jouer tombe K.O. pendant son propre tour (une carte qui coûte des PV), le tour des ennemis se lance au lieu de bloquer le combat.',
      'Multijoueur : un choix encore ouvert au moment de la victoire (ex. une carte Bad Egg de Porygon) ne bloque plus l’écran des récompenses.',
    ],
  },
  {
    date: '29 décembre 2026',
    title: 'Multijoueur : attaquer Kecleon ensemble',
    items: [
      'Multijoueur : attaquer Kecleon passe maintenant par un vote. Tes amis reçoivent la proposition (30 s pour répondre) ; si la majorité est d’accord, vous le combattez tous ensemble, et chacun récupère son marché gratuit après la victoire.',
      'Si le vote est contre, ou si un ami a déjà quitté le marché, Kecleon reste en paix.',
      'Le bouton « Faire un cadeau » est passé en bas à droite : il ne cache plus « Attaquer Kecleon ».',
    ],
  },
  {
    date: '29 décembre 2026',
    title: 'Multijoueur : jusqu’à 3 joueurs',
    items: [
      'Multijoueur : on peut jouer à trois ! L’hôte donne le même code à 1 ou 2 amis, chacun choisit son Pokémon, puis l’hôte lance la partie quand tout le monde est prêt.',
      'À trois : les ennemis ont ×3,5 PV et frappent un peu plus fort (réglé par simulations). Chaque ennemi vise un joueur au hasard ; les attaques de zone (« ⚠ Tous ») touchent tout le monde.',
      'Votes de la carte et des événements : le choix le plus voté l’emporte ; à égalité, un tirage commun décide.',
      'Cartes et objets de coopération à trois : Garde Large protège tous tes alliés ; Coup d’Main, Vœu, Après Vous, Copain Ball et Second Souffle (soin) vont à l’allié le plus mal en point ; Assistance pioche dans les decks de tes deux alliés.',
      'Cadeaux : tu choisis à qui tu fais ton cadeau. Le récap de fin compare les trois joueurs.',
      'Si un invité quitte la partie, les deux autres continuent ensemble ; si l’hôte part, chacun continue seul.',
      'Nouveau succès : « Trio de légende » (apaiser Dialga Primal à trois).',
    ],
  },
  {
    date: '29 décembre 2026',
    title: 'Multijoueur : Vampigraine, Poison et Brûlure',
    items: [
      'Multijoueur : la Vampigraine soigne celui qui l’a posée (et plus le joueur que l’ennemi attaque). Si vous l’avez posée tous les deux, vous récupérez des PV tous les deux.',
      'Multijoueur : pour la Vampigraine, le Poison et la Brûlure, ce sont les objets et talents de celui qui a posé le statut qui comptent (Bande Étreinte, Charbon, Brasier Éternel…).',
    ],
  },
  {
    date: '29 décembre 2026',
    title: 'Nouveau panneau Réglages',
    items: [
      'Le bouton ⚙️ (écran titre et barre du haut) ouvre un panneau Réglages au centre de l’écran : il ne sort plus de l’écran sur l’écran titre.',
      'Son : volume de la musique et des effets, couper le son.',
      'Vitesse des combats : Normale, Rapide ou Très rapide (le tour ennemi et ses cartes passent plus vite).',
      'Rappel de fin de tour : le bouton « Fin du tour » s’illumine quand tu n’as plus aucune carte jouable.',
      'Moins d’effets : plus de flashs, d’éclairs ni de tremblements d’écran.',
    ],
  },
  {
    date: '29 décembre 2026',
    title: 'Multijoueur : succès, récap de fin et objets de coopération',
    items: [
      'Multijoueur : 9 nouveaux succès à deux (gagner un combat, vaincre un gardien, apaiser Dialga Primal, relever ton allié, le protéger, lui faire des cadeaux…), dont 2 difficiles : « Inséparables » et « Amis pour la vie ».',
      'Multijoueur : à la fin de la run, un récap à deux compare ce que chacun a fait (dégâts, Protection, soins, allié relevé, cadeaux…), désigne le MVP, donne un titre à chacun et montre sa carte MVP.',
      'Multijoueur : 4 objets tenus de coopération, qui ne tombent qu’en partie à deux : Copain Ball (ton allié gagne 4 Protection à la fin de ton tour), Lettre Cœur (ton allié pioche 1 carte de plus au début du combat), Love Ball (+3 dégâts si ton allié a déjà attaqué ce tour) et Bonbon Cœur (ton allié se relève une fois par combat).',
      'La Love Ball se débloque avec le succès « Tandem de choc », le Bonbon Cœur avec « Jamais sans toi ».',
    ],
  },
  {
    date: '28 décembre 2026',
    title: 'Multijoueur : reconnexion, main de l’ami et cadeaux',
    items: [
      'Multijoueur : reconnexion automatique. Si la connexion saute (Wi-Fi, 4G…), un bandeau l’indique et le jeu se reconnecte tout seul avec le même code ; les coups joués pendant la coupure sont rattrapés et la partie continue (jusqu’à 90 secondes de coupure).',
      'Multijoueur : le bouton « 👁 Main » au-dessus de ton partenaire montre ses cartes en main, ses PA et ses piles, pour préparer vos combos.',
      'Multijoueur : au Centre Pokémon et au Marché Kecleon, le bouton « 🎁 Faire un cadeau » donne des ₽, une baie ou un objet tenu à ton partenaire (sauf ton objet de départ et ceux propres à ton Pokémon).',
      'Téléphone : toucher la barre des baies ouvre le sac en grand, avec de gros boutons pour manger ou jeter une baie. Le bouton « Installer » ne s’affiche plus que sur l’écran titre (il cachait le menu).',
    ],
  },
  {
    date: '28 décembre 2026',
    title: 'Multijoueur : tours simultanés',
    items: [
      'Multijoueur : les deux joueurs jouent maintenant leur tour en même temps ! Les ennemis agissent quand vous avez tous les deux cliqué sur « Fin du tour ».',
      'L’hôte fixe l’ordre des coups pour que les deux écrans restent identiques : si l’ennemi visé est tombé entre-temps, ta carte frappe un autre ennemi.',
      'Les cartes jouées par ton partenaire apparaissent en petit au-dessus de son Pokémon, sans cacher le terrain.',
    ],
  },
  {
    date: '28 décembre 2026',
    title: 'Multijoueur : équilibrage',
    items: [
      'Multijoueur : les ennemis ont maintenant ×2 PV, et leurs attaques font 40 % de dégâts en plus (au lieu de 80 %) : les coups super efficaces de l’acte 1 piquaient vraiment trop.',
      'Multijoueur : les cartes de coopération tombent moins souvent (10 % des récompenses de combat, 20 % après un dominant ou un gardien).',
    ],
  },
  {
    date: '28 décembre 2026',
    title: 'Multijoueur : corrections',
    items: [
      'Multijoueur : la Team Rocket se combat à deux, même quand sa montgolfière plane au-dessus d’une case de combat.',
      'Multijoueur : Carton Rouge fait bien 5 dégâts (les PV en plus des ennemis le grossissaient), et les objets de début de combat de ton partenaire touchent aussi les ennemis.',
      'Multijoueur : le bouton « Fin du tour » se débloque dès que c’est ton tour, sans devoir jouer une carte.',
    ],
  },
  {
    date: '28 décembre 2026',
    title: 'Multijoueur : événements partagés',
    items: [
      'Multijoueur : les cases « ? » et les événements sont maintenant les mêmes pour les deux joueurs. Chaque choix se vote ; si vous choisissez différemment, une pièce décide, et chacun reçoit l’effet du choix retenu (les récompenses au hasard restent propres à chacun).',
      'Les combats lancés par un événement (Team Rocket, duels, échos de gardien…) et les embuscades des « ? » se jouent à deux quand vous combattez tous les deux.',
    ],
  },
  {
    date: '28 décembre 2026',
    title: 'Multijoueur : difficulté, attaques de zone et cartes de coopération',
    items: [
      'Multijoueur, difficulté revue après simulations : les ennemis gardent ×1,7 PV, et leurs attaques font 80 % de dégâts en plus (sinon, avec les coups répartis entre vous deux, c’était bien plus facile qu’en solo).',
      'Attaques de zone : Séisme, Surf, Météores, Blizzard, Éruption, Hurle-Temps et les grandes attaques des gardiens touchent les deux joueurs. Un badge rouge « ⚠ Les deux » prévient sur l’intention de l’ennemi.',
      '7 cartes de coopération illustrées, qui ne tombent qu’en Multijoueur : Coup d’Main (ton allié gagne de l’Attaque), Garde Large (Protection pour vous deux), Après Vous (ton allié pioche), Attaque Combinée (double si ton allié a attaqué), Vœu (soigne ton allié), Assistance (joue 2 cartes du deck de ton allié) et Second Souffle (relève ton allié K.O.).',
    ],
  },
  {
    date: '28 décembre 2026',
    title: 'Multijoueur : la Tour du Temps à deux',
    items: [
      'Nouveau mode Multijoueur (bouton sur l’écran titre) : grimpez la Tour du Temps à deux ! Un joueur crée la partie et donne son code de 4 lettres, l’autre le rejoint.',
      'Même carte pour les deux : vous votez pour la prochaine case (si vous n’êtes pas d’accord, une pièce décide). Les combats, Pokémon dominants et gardiens se jouent ensemble, à tour de rôle : l’hôte, son ami, puis les ennemis, qui ont plus de PV et visent l’un ou l’autre.',
      'Si un joueur est K.O., l’autre continue le combat et le relève en cas de victoire. Si ton ami se déconnecte, tu continues seul.',
      'Boutiques, événements, Centres et récompenses : chacun les fait de son côté. L’EXP, les niveaux, les skins, les succès, l’Album et les Statistiques comptent pour ta sauvegarde, et ta run solo sauvegardée n’est pas touchée.',
      'En Multijoueur, Kangourex n’est pas jouable (ses déblocages se font en solo) et la quête de l’Œuf de Togepi n’apparaît pas.',
      'Acte secret à deux : si vous avez tous les deux débloqué les Rouages, il suffit que l’un de vous porte les deux Rouages en apaisant Dialga Primal pour emmener l’équipe dans la Salle Originelle.',
      'Dans le salon, chacun choisit son Pokémon et un de ses skins débloqués. Nouvelles illustrations pour le salon, l’écran d’attente, et une photo d’Album pour les victoires à deux.',
    ],
  },
  {
    date: '28 décembre 2026',
    title: 'Carte, Kecleon et Statistiques',
    items: [
      'Carte : en survolant une case, le chemin pour y aller s’allume à la couleur de ton Pokémon (bleu pour Riolu, orange pour Caninos…).',
      'La légende de la carte se replie (et le jeu s’en souvient). Les conditions de la zone (météo sauvage, Téracristal, Parc Safari, Cellules Zygarde, Ultra-Brèche) ont leur propre encadré en dessous.',
      'Marché Kecleon : la case « Voir améliorées » montre les capacités en vente une fois améliorées. Quand tu améliores une carte, ce qui change est surligné en vert.',
      'Historique : nouvel onglet Statistiques (victoires par Pokémon, meilleur étage, cartes les plus jouées, Pokémon les plus coriaces, gardiens vaincus, résultats par mode).',
    ],
  },
  {
    date: '28 décembre 2026',
    title: 'Crèmy : skins Wagashi et Chocolatière',
    items: [
      'Nouveau skin Wagashi (devenir 2 fois Charmilly Crème Matcha) : ses sucreries deviennent des pâtisseries japonaises (Mochi Fraise, Dorayaki, Nerikiri, Konpeitō, Dango, Sakura Mochi, Taiyaki). Cérémonie du Thé : déguster 3 sortes de sucreries dans le même tour pioche 2 cartes et donne 1 PA.',
      'Nouveau skin Chocolatière (vaincre 15 Pokémon dominants avec Crèmy) : ses sucreries deviennent des pralinés (Praliné Cerise, Truffe Noire, Cœur Praliné, Étoile Dorée, Palet Menthe, Fleur de Cacao, Ruban Caramel). Ses cartes Coffret (Boîte de Chocolats, Papillote) te font choisir 1 praliné parmi 3 ; avec Écrin Doré, chaque praliné pioche aussi 1 carte.',
      'Les sucreries des skins ont leurs propres effets : Mochi Fraise (soin selon la variété), Dorayaki (Protection selon les sucreries posées), Nerikiri (Attraction sur tous, puis dégâts), Konpeitō (3 petits coups), Dango (pioche, puis PA), Sakura Mochi (Vampigraine qui soigne), Taiyaki (dégâts à tous) ; Praliné Cerise (soin et Arôme), Truffe Noire (Poison), Cœur Praliné (soin), Étoile Dorée (₽), Palet Menthe (pioche), Fleur de Cacao (Brûlure), Ruban Caramel (baisse l’Attaque).',
      'Il paraît qu’un festin légendaire attend les Crèmy les plus gourmands… (secret)',
      'Cartes de départ des skins : attaques et Protections un peu plus faibles mais avec un bonus (Attraction, soin, Poison, ₽), et leur propre carte Dégustation.',
      'Chaque skin a ses 25 cartes et ses 4 cartes de départ illustrées, son cadre, son dos de carte, ses orbes, et 3 nouvelles crèmes pour Charmilly (Sakura, Matcha, Yuzu ; Chocolat Noir, au Lait, Blanc), avec un sprite pour chaque ornement.',
    ],
  },
  {
    date: '28 décembre 2026',
    title: 'Les Œuvres originales de Quelorior',
    items: [
      'Quelorior peut enfin obtenir ses propres cartes débloquées (niveau, Tournoi des Champions, Nuit Noire, Boss Rush) : après chaque gardien, il choisit une Œuvre originale parmi 3.',
      'Chez Kecleon, Quelorior trouve aussi une Œuvre originale en édition limitée : une de ses cartes débloquées, une seule par marché.',
    ],
  },
  {
    date: '27 décembre 2026',
    title: 'L’Œuf Mystère et l’album illustré',
    items: [
      'Nouvelle quête rare : un œuf abandonné aux actes 1 et 2. Emporte-le, et il éclot à l’acte suivant : Togepi devient un objet tenu et combat à tes côtés (20 PV) dans chaque combat.',
      'Togepi lance Métronome à la fin de chaque tour : une carte au hasard parmi toutes celles du jeu, tous Pokémon confondus. Les ennemis l’attaquent une fois sur deux à ta place, et il gagne autant de Protection que toi.',
      'Album photo : de nouveaux souvenirs (nouveau skin, gardien vaincu sans perdre un PV, 10 cartes ou plus jouées en un tour, énorme Protection, carte de Pension à +5, Togepi né, Gracidée en Fleur) et des illustrations pour les victoires de chaque Pokémon et pour les quêtes, même pour tes anciens souvenirs.',
      'Crèmy : les emplacements de sucrerie vides ont maintenant leur propre orbe en verre.',
    ],
  },
  {
    date: '27 décembre 2026',
    title: 'Traductions et améliorations',
    items: [
      'Version anglaise : plus de 450 descriptions qui mélangeaient anglais et français sont maintenant entièrement traduites (Bad Eggs, cartes à plusieurs effets, Mur Lumière et Protection, glossaire…). Les cases « Combat » de la carte s’appellent « Battle » au lieu du type « Fighting ».',
      'Toutes les cartes ont maintenant une amélioration : Appât, Caillou et Baume du Parc Safari, Décharge Synchro et Décharge Relais, Sage, Turbulent et Cadeau Surprise de Munja Noël, Âme, et la Rancune de Branette (5 PV perdus au lieu de 7, 7 dégâts).',
    ],
  },
  {
    date: '27 décembre 2026',
    title: 'Crèmy : le Four',
    items: [
      'Nouvel archétype pour Crèmy, le Four (15 nouvelles cartes) : enfourne une carte de ta main, elle cuit pendant un tour, puis revient Dorée (améliorée pour le combat, et 1 PA de moins), avec son propre cadre doré « sorti du four ».',
      'Parmi les cartes du Four : Enfourner, Tarte Tatin (qui enfourne une copie d’elle-même), Minuteur, Fournée Royale, et les talents Four à Bois, Grand Four et Chef Pâtissier. Les cartes se débloquent avec les niveaux de Crèmy.',
      'Le Ruban en Sucre fonctionne maintenant comme l’orbe Obscure du Défectueux : il commence à 6 dégâts et en gagne 4 à chaque fin de tour (avec l’Arôme). Dégusté, il inflige tous ses dégâts à l’ennemi qui a le moins de PV.',
      'Pièce Montée devient un talent.',
    ],
  },
  {
    date: '27 décembre 2026',
    title: 'Quêtes, Team Rocket et album photo',
    items: [
      'Trois quêtes rares en deux temps : aide Shaymin à faire refleurir un champ, défends un Magicarpe moqué, ou écoute le présage d’Absol. À l’acte suivant, ils reviennent… avec une carte full art à la clé (Fulmigraine, Colère du Léviator, Psycho Boost).',
      'Le présage d’Absol annonce une catastrophe : à l’acte 2, Deoxys tombe du ciel et tu dois l’affronter avec Absol sous son emprise !',
      'La Team Rocket ! Une fois par run, sur un des trois premiers actes, leur montgolfière Miaouss plane au-dessus d’une case de la carte. Affronte deux Pokémon de Jessie et James pour gagner la carte full art Double Ennuis.',
      'Nouvel événement : la poupée abandonnée. Branette te confie sa Rancune, une malédiction qui se joue mais te fait mal… Joue-la 5 fois et elle devient Revanche Maudite (20 dégâts à tous les ennemis et Peur, Épuisée).',
      'Pension : nouvelle option « Laisser une carte pour plus tard ». La carte reste à la Pension, même pour tes prochaines parties et avec n’importe quel Pokémon, et gagne une amélioration à chaque visite d’une Pension (d’abord +, puis +1 à toutes ses valeurs).',
      'Pension : pour la fusion, les cartes choisies restent en surbrillance (clique dessus pour changer d’avis), puis appuie sur « Fusionner ».',
      'Nouvel objet tenu rare : le Protecteur. Tu ne peux pas perdre plus de 20 PV par tour.',
      'Nouvel objet tenu rare : la Carte Membre. Au Marché Kecleon, tout coûte 20 % de moins, et chaque article acheté est aussitôt remplacé par un nouveau.',
      'Album photo (Historique) : tes plus beaux moments s’y collent tout seuls, comme les Pokémon chromatiques croisés, les gardiens vaincus, les coups records, les quêtes, les victoires et les nouveaux Pokémon.',
    ],
  },
  {
    date: '27 décembre 2026',
    title: 'Tarot en haute définition',
    items: [
      'Les 22 arcanes du Tarot ont été redessinées en haute définition : elles ne sont plus floues en grand écran. Chaque carte garde son Pokémon.',
      'Nouvelles musiques : Parc Safari, Plaine Obsidienne, Grotte Termi et Bosquet Tagué ont maintenant leur vraie musique, et le Monde Glitché passe à la musique de l’Ultra-Centrale. Toutes les zones ont désormais une vraie musique.',
      '8 illustrations d’événements redessinées, avec des Pokémon fidèles à leur vrai design : Méditikka, Kangourex, Exagide, Rhinocorne, Cerbyllin, Manternel, Chartor et Xatu.',
      'Les cadres de Brindibou d’Hisui et de Porygon ont été refaits au bon format : le texte des cartes ne déborde plus.',
    ],
  },
  {
    date: '27 décembre 2026',
    title: 'Brindibou d’Hisui',
    items: [
      'Nouveau skin de Brindibou : Brindibou d’Hisui (Plante/Vol), qui évolue en Efflèche d’Hisui puis en Archéduc d’Hisui (Plante/Combat). Pour le débloquer, mets K.O. 15 Pokémon de type Combat en jouant Brindibou.',
      'Nouveau statut Saignement : il n’agit que sur un ennemi où une Flèche-Plume est plantée (il fait perdre ses points en PV, puis baisse de 1). Arracher la Flèche en 3 coups double le Saignement de l’ennemi.',
      'Il se bat surtout au corps à corps, avec 25 cartes à lui (plus que les autres skins), dont les talents Plumes Barbelées, Instinct du Chasseur, Sang Tenace et Voie de l’Archer d’Hisui, et la carte pleine illustration « Triple Flèche ».',
      'Ses plumes sont des Plumes Écarlates (Combat, 1 Saignement), et l’Arc d’Hisui remplace l’Arc-Feuille (chaque tir ajoute 2 Saignement). Il peut apprendre toutes les cartes Combat du jeu.',
      'Nouveau succès « Saignée d’Hisui » : faire monter le Saignement d’un ennemi à 20 en arrachant une Flèche.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Appel du Plasma',
    items: [
      'Zeraora : nouvelle carte Talent « Appel du Plasma » (1 PA, 0 amélioré, débloquée au niveau 3). Quand le Poing Plasma se forge, s’améliore ou se renforce, il revient dans ta main.',
      'Corrigé : un Poing Plasma enchanté continue de s’améliorer et de se renforcer (en gardant son enchantement) au lieu qu’un nouveau Poing Plasma soit forgé.',
      'Le Poing Plasma ne peut plus être fusionné à la Pension.',
      'Corrigé : une carte Glitchée arrivée en main sans être piochée (copiée par Songe Prophétique, ajoutée ou ramenée par un effet…) reprenait ses effets d’origine. Elle tire maintenant toujours ses valeurs glitchées.',
      'Les dégâts affichés des cartes à coût X (Décharge X…) tiennent compte des PA dépensés.',
      'Marque du Vainqueur (carte de Tournoi de Zeraora) : améliorée, elle applique 2 Marques par carte déjà jouée ce tour (au moins 3).',
      'Glossaire : un Zorua sauvage chromatique démasqué est noté chromatique, et les renforts arrivés en cours de combat (chromatiques compris) sont notés eux aussi.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Lugulabre et orbes',
    items: [
      'Événement « Le brasier de Lugulabre » : « Tendre la main » donne maintenant une carte signature de gardien (la capacité exclusive d’un boss), toujours avec Braise Maudite.',
      'Orbe Toxique : 3 Poison au début du combat au lieu de 4. Comme l’Orbe Flamme, son statut est maintenant posé après les dégâts de statut du 1er tour : on commence vraiment le combat avec 3 Poison (et 2 Brûlure pour l’Orbe Flamme), sans en subir avant de jouer.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Navigateurs en mode sombre forcé',
    items: [
      'Avec le mode sombre forcé d’Opera, de Chrome ou de Samsung Internet, les noms des cartes, les coûts, les PA, les dégâts et le titre devenaient illisibles (contour blanc sur texte blanc). Leurs contours sont maintenant dessinés autrement et restent foncés dans tous les cas.',
      'Les icônes sombres (Ceinture Noire, Ceinture Pro, Grosses Bottes, Lunettes Noires, Aimant, Téra Ténèbres…) ne deviennent plus blanches dans ce mode.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Cadre de Porygon',
    items: [
      'Les Bad Eggs (de Porygon comme de Mew Glitch) ont un cadre corrompu à facettes roses et bleues, avec circuits et pixels glitchés.',
      'Quelorior a une boule d’énergie en bois et laiton remplie de peinture, sur son compteur de PA et sur le coût de ses propres cartes.',
      'Le succès « Œuf doré » (Porygon chromatique) a son icône.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Grande vérification : dégâts affichés toujours exacts',
    items: [
      'Les dégâts affichés sur les cartes et au-dessus des ennemis correspondent maintenant exactement aux dégâts infligés : l’Aura ne compte qu’au premier coup des attaques à plusieurs coups, et les bonus « double si la cible a… » ne doublent plus l’Aura.',
      'L’aperçu compte aussi : la carte qui devient chromatique (et les Étincelles dépensées), les cartes jouées deux fois (Photocopie, Double Crème, Inspiration, Écho), les statuts posés à chaque coup, l’Aura de Riolu Cramoisi changée en Magma, le Relais du Duo, la Mue, l’Abri et le Déguisement de la cible.',
      'Les cartes qui se donnent un statut avant de frapper (Plasma Primordial, Double Éclosion, Longue Portée…) affichent leurs vrais dégâts, comme Erreur 404, Amour Fou, Croc Fatal ou Jugement.',
      'Les attaques ennemies qui installent une météo ou un champ avant de frapper (Éruption Sacrée, Raz-de-Marée, Fournaise G-Max…) annoncent leurs vrais dégâts.',
      'Corrigé : Métronome et l’événement « Leçon secrète » plantaient avec Porygon.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Nouveaux cadres de cartes',
    items: [
      'Riolu, Vipélierre, Caninos, Mew, M. Mime, Munja, Zorua, Posipi, Négapi et leur duo ont de nouveaux cadres à leurs couleurs, avec des ornements inspirés de chaque Pokémon (ondes d’aura, lianes, flammes, bulles psychiques, rideaux de théâtre, ailes de mue, fumée d’illusion, signes + et −…).',
      'Les cartes de Quelorior (Gribouille, ses cartes de Tournoi…) ont un cadre pinceau en bois et laiton, éclaboussé de peinture. Ses copies gardent leurs cadres toile et éclaboussure.',
      'Couvée Corrompue a son illustration full art, et Forme Éternelle (Évoli) son illustration.',
      'La boule d’énergie de Porygon n’a plus Porygon dedans, pour mieux lire le chiffre.',
      '24 cartes de Crèmy ont une nouvelle illustration avec un décor bien à elles (montagne, forêt sous la pluie, salon de thé, lac étoilé, fête foraine, plage, théâtre, glacier…) : on les distingue d’un coup d’œil.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Rubans de Champion · Porygon chromatique',
    items: [
      'Les Rubans de Champion ont leur propre catégorie dans le Glossaire (Objets tenus).',
      'Un Ruban débloqué au Tournoi des Champions ne se trouve qu’avec son Pokémon, dans tous les modes.',
      'Porygon a son skin Chromatique (vaincre 5 Pokémon chromatiques avec lui) : son talent Œuf Doré donne 1 Étincelle par Bad Egg joué, et chaque carte chromatique ajoute un Bad Egg gratuit en main. En contrepartie, il commence avec 30 PV max.',
      'Glossaire : les sections de cartes vides (Champion, Nuit Noire, Boss Rush) ne s’affichent plus pour Porygon.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Évoli : 21 nouvelles cartes · Porygon : sa carte signature',
    items: [
      'Chaque évolution d’Évoli gagne 2 cartes : une carte Adaptable, et une carte plus forte selon sa mécanique (Pyroli contre une cible brûlée, Voltali contre une cible paralysée, Phyllali contre une cible sous Vampigraine, Givrali contre une cible gelée, Nymphali contre une cible sous Attraction, Aquali selon ta Protection, Mentali avec 3 Attaque, Noctali avec 3 Défense).',
      'Porygon a enfin une carte à lui, en full art : Couvée Corrompue (4 PA, 3 améliorée) ajoute 3 Bad Eggs au hasard dans ta main, qui coûtent 0 PA pour le combat. C’est sa carte signature (Bénédiction de Célébi).',
      'Porygon a son dos de carte et sa boule d’énergie.',
      '3 objets tenus pour Porygon, débloqués en montant de niveau : Câble Link (niveau 2 : la première carte fusionnée de chaque tour coûte 1 PA de moins), Œuf Corrompu (niveau 5 : un Bad Egg gratuit en main au début de chaque combat) et Kit du Développeur (niveau 8 : 3 fois par run, change la rencontre de la case que tu choisis sur la carte).',
      '5 nouvelles cartes pour Évoli, plus fortes tant qu’il n’a pas évolué : idéales s’il reste Évoli grâce à la Pierre Stase. Parmi elles, le talent Forme Éternelle : chaque effet Adaptable frappe un ennemi au hasard.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Porygon : succès, complétion et Tournoi des Champions',
    items: [
      '7 succès pour Porygon : le débloquer, Porygon2, Porygon-Z, apaiser Dialga Primal avec Porygon-Z, et gagner le Boss Rush, le Tournoi des Champions et la Nuit Noire avec lui.',
      'Porygon rejoint la complétion (victoire, Boss Rush, Tournoi des Champions).',
      'Les Bad Eggs commencent par le mot-clé Bad Egg (en violet) : son infobulle montre les deux cartes qui le composent.',
      'Les fusions de la Pension commencent par le mot-clé Fusion (en doré) : son infobulle montre les deux cartes fusionnées.',
      'Icônes de Porygon pour le tableau du Tournoi des Champions, et pour le Tournoi et le Boss Rush dans la complétion.',
      'Porygon peut être ton adversaire au Tournoi des Champions : son deck est fait de 10 Bad Eggs tirés au hasard, et il évolue en Porygon2 en quart de finale, puis en Porygon-Z en finale.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Icônes Téracristal, Nymphali',
    items: [
      'Nymphali : son effet Adaptable inflige maintenant 1 Attraction à la cible (au lieu de soigner un de tes statuts).',
      'Nouvelles icônes de Téracristal, une par type : sur les cartes et les ennemis Téracristallisés, et dans le choix du type Téra.',
      'L’illustration d’une carte Téracristallisée prend un voile de la couleur de son nouveau type.',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Porygon : évolutions par objets',
    items: [
      'Les Bad Eggs ne sont plus Glitchés de base : leurs valeurs restent fixes, seul leur nom est corrompu. Avec MissingNo. (Mew Glitch), ils sont Glitchés comme toutes ses cartes.',
      'Porygon n’évolue plus avec les actes : il devient Porygon2 (dès l’acte 2) seulement s’il tient un Améliorator, un nouvel objet tenu qui lui est réservé.',
      'Porygon2 devient Porygon-Z (dès l’acte 3) seulement s’il tient un Disque Étrange. Le disque disparaît et devient le talent Code Douteux : Porygon-Z garde le PA en plus, et la carte Glitchée de chaque tour a toujours des valeurs supérieures (et un coût qui ne monte pas).',
    ],
  },
  {
    date: '26 décembre 2026',
    title: 'Nouveau Pokémon : Porygon · Skins Primordiaux de Zeraora, Brindibou et Crèmy',
    items: [
      'Nouveau Pokémon jouable : Porygon (évolue en Porygon2 puis Porygon-Z). Il n’a aucune carte à lui : il commence avec 10 Bad Eggs, des fusions glitchées de deux cartes au hasard de tout le jeu, et toutes les cartes qu’il gagne sont des Bad Eggs.',
      'Porygon se joue d’abord seulement en partie personnalisée : gagne une partie personnalisée avec lui pour le débloquer dans tous les modes.',
      'Skins Primordiaux pour Zeraora, Brindibou et Crèmy : apaise Dialga Primal avec eux pour les débloquer. Ils gagnent le type Dragon, et Charmilly Primordial n’a qu’une seule forme, quelle que soit sa crème.',
      'Cuillère en Argent (Crèmy) : elle augmente maintenant de 50 % les effets des baies (au lieu de faire déguster deux fois la première sucrerie).',
    ],
  },
  {
    date: '25 décembre 2026',
    title: 'Équilibrage : Ho-Oh, Zygarde, Boss Rush, Run du jour',
    items: [
      'Ho-Oh est moins écrasant : 166 PV (au lieu de 214), Feu Sacré 16 (Brûlure 2), Rapace 18, Déflagration 15, son Zénith ne donne plus d’Attaque, et il renaît avec 25 % de ses PV (au lieu de 40 %) et Attaque +1.',
      'Zygarde : 196 PV (au lieu de 226), Danse Draco Attaque +2, Force Chtonienne 20, Myria-Flèches 6 × 3, Rassemblement Attaque +1 ; en Forme Parfaite il subit 15 % de dégâts en moins (au lieu de 25 %).',
      'Boss Rush : le Centre Pokémon soigne 40 % des PV max (au lieu de 30 %).',
      'Run du jour : le Pokémon au sommet tourne mieux. Sur 5 jours, Dialga Primal, Palkia, Giratina Originel, Éthernatos et un champion passent chacun une fois, jamais deux jours de suite.',
    ],
  },
  {
    date: '25 décembre 2026',
    title: 'Nouveau mode : Partie personnalisée · Run du jour',
    items: [
      'Partie personnalisée : choisis ton Pokémon et son skin, la zone de chaque acte, jusqu’à 3 objets tenus au départ, et retire ton objet de départ si tu veux. Seuls les Pokémon, skins, objets et cartes que tu as débloqués sont disponibles. Elle ne rapporte ni EXP ni niveaux, et seul son propre succès peut se débloquer.',
      'Run du jour : une run tirée chaque jour, la même pour tout le monde (Pokémon, objets tenus, cartes en plus, zones des 3 actes). Au sommet, Dialga Primal peut laisser sa place à Palkia, Giratina Originel, Éthernatos… ou à un Pokémon jouable en champion.',
      'Nouveau succès : Programmeur de Parties (terminer une partie personnalisée).',
    ],
  },
  {
    date: '25 décembre 2026',
    title: 'Cartes de la Nuit Noire et du Boss Rush, Champignon Dynamax',
    items: [
      'Vaincre Éthernatos avec un Pokémon débloque ses 4 cartes de la Nuit Noire pour tous les modes : chacune a un bonus quand tu es Dynamax (et certaines prolongent le Dynamax d’un tour).',
      'Les attaques de la Nuit Noire infligent aussi des dégâts en plus contre les Pokémon Dynamax et Gigamax (les dominants de la Nuit Noire tant qu’ils sont géants, et Éthernatos).',
      'Remporter le Boss Rush avec un Pokémon débloque ses 4 cartes du Boss Rush pour tous les modes : elles jouent sur ses mécaniques, avec un bonus contre un gardien ou un dominant.',
      'Nouvel objet : le Champignon Dynamax. Une fois la Nuit Noire remportée, il peut apparaître dans tous les modes ; contre un gardien, il permet de se Dynamaxer pendant 3 tours.',
      'Les nouvelles cartes sont visibles dans le Glossaire, sous les cartes de Champion de chaque Pokémon.',
    ],
  },
  {
    date: '25 décembre 2026',
    title: 'Nouveau mode : la Nuit Noire',
    items: [
      'Une grande carte de Galar avec combats, événements, Centres, Marchés et trésors. Au milieu, un embranchement : Zacian ou Zamazenta (formes de base).',
      'Le légendaire vaincu rejoint ton camp sous sa forme Épée Suprême ou Bouclier Suprême : il a 100 PV et frappe à la fin de chacun de tes tours avec sa capacité signature (Zamazenta te donne aussi de la Protection). Il te propose 2 lots de 3 objets, dont un avec un objet à PA.',
      'Les dominants sont des Pokémon Gigamax ; chaque chemin en croise au moins 2 avant le légendaire et 2 avant Éthernatos.',
      'Éthernatos, au bout de la carte : toutes ses attaques touchent aussi ton allié. À la moitié de ses PV, il devient Éthernatos Infinimax.',
      'Dynamax pendant le combat final : pendant 3 tours, tes attaques deviennent des capacités Dynamax (Pyromax, Hydromax, Végémax…) avec un effet selon leur type.',
      'Se débloque après avoir apaisé Dialga Primal une première fois.',
    ],
  },
  {
    date: '25 décembre 2026',
    title: 'Quatre nouvelles zones',
    items: [
      'Parc Safari (acte 1, Kanto) : à chaque combat, un Appât (l’ennemi qui allait attaquer se met en défense) et un Caillou (3 dégâts, 0 PA) en main. Gardien : Tauros.',
      'Bosquet Tagué (acte 1, Paldea) : à chaque combat, un ennemi se Téracristallise et peut lancer Téra Explosion. Chaque Téracristallisé vaincu donne un Éclat Téra ; avec 3 Éclats, change le type d’une de tes cartes. Deux événements : le cristal Téra et l’atelier des Tag-Tag (une carte taguée deux fois). Gardien : Tag-Tag.',
      'Plaine Obsidienne (acte 2, Hisui) : le Seigneur Hachécateur est frénétique (immunisé aux dégâts) ; joue un Baume pour pouvoir le blesser pendant ton tour.',
      'Grotte Termi (acte 3, Kalos) : des Cellules Zygarde sur la carte, +2 PV max chacune ; avec 7 Cellules, Force Chtonienne rejoint ton deck. Gardien : Zygarde, qui devient Forme Parfaite à la moitié de ses PV.',
      'Brindibou et Crèmy ont leur carte signature full art (bénédiction de Célébi) : Flèche Lunaire et Festin Royal.',
    ],
  },
  {
    date: '25 décembre 2026',
    title: 'Nouvelles illustrations',
    items: [
      'Crèmy : 20 cartes redessinées, aux couleurs de la sucrerie qu’elles utilisent et avec des décors variés.',
      'Posipi & Négapi : les 20 cartes Court-circuit ont leur propre illustration, chacune dans un décor différent.',
      'Nouvelle illustration de sélection et nouveau portrait pour Crèmy.',
      'Crèmy et Brindibou ont leur orbe de PA en combat, et la Garde des champions du Tournoi a son illustration.',
    ],
  },
  {
    date: '24 décembre 2026',
    title: 'Le jeu en anglais (bêta)',
    items: [
      'Nouveau bouton FR / EN sur l’écran titre : tout le jeu peut s’afficher en anglais (cartes, objets, ennemis, événements, succès, glossaire…). Le jeu en français ne change pas.',
      'Noms anglais officiels des Pokémon, capacités, objets et lieux.',
      'Version bêta : s’il reste des textes en français, ils seront traduits au fil des mises à jour.',
    ],
  },
  {
    date: '24 décembre 2026',
    title: 'Crèmy et le Court-circuit',
    items: [
      'Nouveau Pokémon jouable : Crèmy, qui évolue en Charmilly. Il pose des sucreries au-dessus de sa tête (Fraise, Baie, Cœur, Étoile, Trèfle, Fleur, Ruban) qui agissent à chaque tour, et les déguste pour un effet plus fort. Se débloque en mangeant 15 baies.',
      'Charmilly : 9 crèmes au choix, chacune avec son passif ; la sucrerie la plus posée à l’acte 1 devient son ornement favori (+1 à ses valeurs).',
      '58 cartes pour Crèmy, dont Parfum Gourmand et Aura Sucrée qui donnent de l’Arôme (+1 aux sucreries).',
      'Animations et sons des sucreries, noms des sucreries en couleur et avec une infobulle sur les cartes.',
      'Crèmy rejoint le Tournoi des Champions : Voile Sucré, et un passif par crème pour Charmilly.',
      'Posipi & Négapi : nouvel archétype Court-circuit (20 cartes). Posipi pose des Charges +, Négapi des Charges −, et un ennemi qui porte les deux explose.',
      'Tous les Pokémon qui possèdent une carte de Crèmy ont un emplacement de sucrerie.',
      'Le Boss Rush se débloque après avoir apaisé Dialga Primal une première fois, le Tournoi des Champions avec 7 Pokémon débloqués.',
      'Nouvelles icônes : Cuillère en Argent, Lentille Visée, Carquois de Plumes, 13 icônes de succès.',
      'Caninos : toutes ses cartes redessinées avec Caninos (et Arcanin pour les attaques puissantes).',
      'Corrections : Gourmandise améliorée, Pièce Montée, Double Crème, défausses de cartes jouées deux fois.',
    ],
  },
  {
    date: '23 décembre 2026',
    title: 'Brindibou et Zeraora',
    items: [
      'Nouveau Pokémon jouable : Brindibou (→ Efflèche → Archéduc). Arc bandé, Flèches-Plumes, Visée, ennemis Cloués et Observer. 84 cartes.',
      'Nouveau Pokémon jouable : Zeraora. Courant, Absorb-Volt, Poing Plasma forgé, Marques et Méga-Évolution. Se débloque en infligeant 30 Paralysie.',
      '8 nouvelles cartes neutres : Moi d’Abord, Explosion, Ball’Météo, Renversement, Partage Force, Anti-Soin, Mémento, Rayon Simple.',
      'Glossaire : Ennemis, Dominants et Gardiens séparés, avec une grille de sprites à cliquer.',
      'Refonte des cartes de Vipélierre, Riolu, Mew et M. Mime.',
      'Boss Rush : chrono, score et records par Pokémon dans l’Historique.',
      'Bruitages de combat, de menus et d’attaques par type.',
    ],
  },
  {
    date: '22 décembre 2026',
    title: 'Le Tournoi des Champions',
    items: [
      'Nouveau mode : le Tournoi des Champions. 7 duels contre les autres Pokémon jouables, qui jouent leurs propres cartes.',
      'Vestiaire, cartes de Champion, Rubans à débloquer, et le dernier vainqueur devient Champion en titre.',
      'Zorua : les cartes copiées par Imposteur deviennent Usurpées, avec un cadre violet.',
    ],
  },
];
