// Tournoi des Champions : tirage des adversaires et decks des champions.
import type { CharacterId } from './model';
import { Rng } from './rng';
import { SHINY_CHANCE } from './combat/constants';
import { CHARACTERS } from '../data/characters';
import { SKINS, skinSprite } from '../data/skins';
import { cardDef, randomBadEgg, rewardPool } from '../data/cards';
import { TOURNOI_ROSTER, TOURNOI_ROUNDS, championCreme, championForm } from '../data/champions';
import type { ChampionSetup } from './combat/champion';

export interface TournoiFoe {
  character: CharacterId; skin?: string;
  /** Champion en titre : le Pokémon et le deck de ta dernière victoire au tournoi. */
  former?: boolean;
  deck?: { defId: string; upgraded: boolean }[];
}

/** Le dernier vainqueur du tournoi (sauvegardé) devient le Champion en titre. */
export type TournoiChampion = { character: CharacterId; skin?: string; deck: { defId: string; upgraded: boolean }[] };

/** 7 adversaires parmi les 10 autres Pokémon (jamais deux fois le même) ; le Champion en titre a toujours un skin. */
export function drawFoes(rng: Rng, me: CharacterId, holder?: TournoiChampion): TournoiFoe[] {
  const pool = rng.shuffle(TOURNOI_ROSTER.filter((c) => c !== me && c !== holder?.character));
  // Le dernier adversaire porte toujours un skin : il doit en avoir un (Zeraora n'a que le chromatique)
  const hasSkin = (c: CharacterId) => (SKINS[c] ?? []).some((k) => k.id !== 'glitch' && k.id !== 'primordial' && k.id !== 'shiny');
  const last = TOURNOI_ROUNDS.length - 1;
  if (!holder && pool[last] && !hasSkin(pool[last])) { const j = pool.findIndex(hasSkin); if (j >= 0) [pool[j], pool[last]] = [pool[last], pool[j]]; }
  return TOURNOI_ROUNDS.map((_, i) => {
    if (holder && i === TOURNOI_ROUNDS.length - 1) return { character: holder.character, skin: holder.skin, former: true, deck: holder.deck.map((k) => ({ ...k })) };
    const c = pool[i];
    // Le skin chromatique est aussi rare qu'un Pokémon chromatique en run classique
    // (le Champion en titre n'est chromatique que si ta dernière victoire au tournoi s'est faite avec le skin chromatique)
    if (i < TOURNOI_ROUNDS.length - 1 && rng.next() < SHINY_CHANCE) return { character: c, skin: 'shiny' };
    const skins = (SKINS[c] ?? []).filter((k) => k.id !== 'glitch' && k.id !== 'primordial' && k.id !== 'shiny');
    const withSkin = skins.length > 0 && (i === TOURNOI_ROUNDS.length - 1 || rng.next() < 0.3);
    return { character: c, skin: withSkin ? rng.pick(skins).id : undefined };
  });
}

/** Cartes qu'un champion ne peut pas jouer (choix dans une pile, effets réservés au joueur…). */
const PLAYABLE = (id: string): boolean => {
  const d = cardDef(id);
  if (d.category === 'talent' || d.category === 'statut' || d.special || d.xCost) return false;
  return d.effects.some((e) => ['degats', 'protection', 'statut', 'soin', 'mur', 'mur-manquant', 'bebe-attaque', 'aura', 'detonation', 'si-relais', 'degats-aura', 'lance-soleil', 'clone', 'champion', 'meteo', 'casse-protection', 'selon-mur', 'brise', 'brise-tout', 'degats-murs', 'degats-differes', 'invocation', 'epine-tour', 'statut-mult', 'prolonge-murs'].includes(e.kind) || (e.kind === 'cremy' && ['poser', 'deguster', 'deguster-repose', 'deguster-tout', 'par-orn', 'par-attraction', 'par-deguste'].includes(e.id)));
};

/** Porygon champion : des Bad Eggs faits de cartes simples (dégâts, Protection, statuts, soin), que l'intention annonce exactement. */
const SIMPLE = (id: string): boolean => {
  if (!PLAYABLE(id)) return false;
  const d = cardDef(id);
  const ok: Record<string, string[]> = { degats: ['kind', 'amount', 'hits'], protection: ['kind', 'amount'], statut: ['kind', 'status', 'stacks', 'on'], soin: ['kind', 'amount'] };
  return d.effects.every((e) => ok[e.kind] && Object.keys(e).every((k) => ok[e.kind].includes(k)));
};

/** Deck d'un champion pour un tour donné. Duo : un deck pour Posipi, un pour Négapi. */
export function championDecks(seed: string, round: number, foe: TournoiFoe): { defId: string; upgraded: boolean }[][] {
  const rng = new Rng(`${seed}:champion:${round}:${foe.character}`);
  const r = TOURNOI_ROUNDS[round];
  const skin = foe.skin ? SKINS[foe.character]?.find((k) => k.id === foe.skin) : undefined;
  const starter = (skin?.deck ?? CHARACTERS[foe.character].starterDeck).filter(PLAYABLE);
  const pool = rewardPool(foe.character).filter((d) => PLAYABLE(d.id) && (!d.skin || d.skin === foe.skin)).map((d) => d.id);
  const build = (filter: (id: string) => boolean) => {
    const own = pool.filter(filter);
    const base = starter.filter(filter);
    const extra = rng.shuffle(own).slice(0, r.extra);
    const ids = [...base, ...extra];
    while (ids.length < 8 && own.length) ids.push(rng.pick(own));
    return ids.map((defId) => ({ defId, upgraded: rng.next() < r.upgrade }));
  };
  // Champion en titre : le deck de la run gagnante (complété si trop peu de cartes jouables)
  if (foe.deck) {
    const own = foe.deck.filter((k) => PLAYABLE(k.defId));
    const pad = (list: { defId: string; upgraded: boolean }[]) => { const out = [...list]; while (out.length < 8 && pool.length) out.push({ defId: rng.pick(pool), upgraded: true }); return out; };
    if (foe.character === 'duo') return [pad(own.filter((k) => cardDef(k.defId).duoSide !== 'negapi')), pad(own.filter((k) => cardDef(k.defId).duoSide !== 'posipi'))];
    return [pad(own)];
  }
  if (foe.character === 'duo') return [build((id) => cardDef(id).duoSide !== 'negapi'), build((id) => cardDef(id).duoSide !== 'posipi')];
  // Porygon : 10 Bad Eggs au hasard (seulement des fusions qu'un champion sait jouer)
  if (foe.character === 'porygon') {
    const ids: string[] = [];
    for (let i = 0; i < 400 && ids.length < 10; i++) { const id = randomBadEgg((l) => rng.pick(l), ids); if (cardDef(id).fusion!.every((f) => SIMPLE(f.replace(/\+$/, '')))) ids.push(id); }
    return [ids.map((defId) => ({ defId, upgraded: rng.next() < r.upgrade }))];
  }
  return [build(() => true)];
}

/** Le combat contre le champion du tour. */
export function championSetup(seed: string, round: number, foe: TournoiFoe, playerDeck: { defId: string; upgraded: boolean }[], playerLook?: { name: string; sprite: string }): ChampionSetup {
  const r = TOURNOI_ROUNDS[round];
  const form = championForm(foe.character, round, foe.skin, seed); // types, forme et lignée du skin (Ningale : Insecte/Sol…)
  const skin = foe.skin ? SKINS[foe.character]?.find((k) => k.id === foe.skin) : undefined;
  const zorua = foe.character === 'zorua' && !foe.deck;
  return {
    character: foe.character, round, pa: r.pa, hp: r.hp, dmg: r.dmg,
    decks: zorua ? [[...championDecks(seed, round, foe)[0], ...new Rng(`${seed}:zorua:${round}`).shuffle(playerDeck.filter((k) => PLAYABLE(k.defId))).slice(0, 5).map((k) => ({ defId: k.defId, upgraded: k.upgraded }))]] : championDecks(seed, round, foe),
    form,
    spriteUrl: zorua && playerLook ? playerLook.sprite : skin ? skinSprite(form.dex, skin.id) : undefined,
    spriteUrls: foe.character === 'duo' && skin ? [skinSprite(311, skin.id), skinSprite(312, skin.id)] : undefined,
    name: zorua && playerLook ? `${playerLook.name} ?` : foe.former ? `${form.name} 👑` : undefined,
    skinName: skin?.name,
    skin: foe.skin,
    creme: foe.character === 'cremy' && round >= 3 ? championCreme(seed) : undefined,
  };
}
