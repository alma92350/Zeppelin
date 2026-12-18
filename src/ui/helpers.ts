import type Phaser from 'phaser';
import { settings } from '../systems/settings';
import { ensureShipTextures, shipTexKey } from '../art/ships';

export const L = (fr: string, en: string) => (settings.lang === 'fr' ? fr : en);
export const bi = (b: { fr: string; en: string }) => b[settings.lang] ?? b.fr;

let game: Phaser.Game;
export const setGame = (g: Phaser.Game) => { game = g; };
const thumbCache = new Map<string, string>();
/** Data-URL of an airship sprite for DOM previews. */
export function shipThumb(id: string, livery: string): string {
  const key = shipTexKey(id, livery);
  const hit = thumbCache.get(key); if (hit) return hit;
  const scene = game.scene.getScenes(false)[0] ?? game.scene.scenes[0];
  ensureShipTextures(scene, id, livery);
  const img = scene.textures.get(key).getSourceImage() as HTMLCanvasElement;
  const url = img.toDataURL('image/png'); thumbCache.set(key, url); return url;
}
export const medalIcon = (m: number) => ['—', '🥉', '🥈', '🥇'][m] ?? '—';
export const ARCH_ICON: Record<string, string> = { patrol: '⚔️', escort: '🛡️', humanitarian: '📦', evacuation: '🧍', firefighting: '🔥', rescue: '🛟', recon: '📷', boarding: '⚓', race: '🏁', bombing: '💣', boss: '👑', free: '♾️', refuel: '⛽', passenger: '🧳', cargo: '📦', tour: '🎈' };
export const ARCH_NAME: Record<string, { fr: string; en: string }> = {
  patrol: { fr: 'Patrouille', en: 'Patrol' }, escort: { fr: 'Escorte', en: 'Escort' }, humanitarian: { fr: 'Transport humanitaire', en: 'Humanitarian transport' },
  evacuation: { fr: 'Évacuation', en: 'Evacuation' }, firefighting: { fr: 'Lutte contre les incendies', en: 'Firefighting' }, rescue: { fr: 'Recherche & sauvetage', en: 'Search & rescue' },
  recon: { fr: 'Reconnaissance', en: 'Recon' }, boarding: { fr: 'Abordage', en: 'Boarding raid' }, race: { fr: 'Course', en: 'Race' }, bombing: { fr: 'Bombardement', en: 'Bombing run' },
  boss: { fr: 'Boss', en: 'Boss' }, free: { fr: 'Vol libre', en: 'Free flight' }, refuel: { fr: 'Ravitaillement', en: 'Refuelling' },
  passenger: { fr: 'Transport de passagers', en: 'Passenger transport' }, cargo: { fr: 'Livraison de fret', en: 'Cargo delivery' }, tour: { fr: 'Vol touristique', en: 'Sightseeing' },
};
