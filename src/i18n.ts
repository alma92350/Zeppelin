import { settings } from './systems/settings';
import type { Bi } from './data/types';

const dict = {
  fr: {
    title: 'Zeppelin Skies', start: 'Cliquez ou touchez pour décoller',
    hintKeyboard: 'Z Q S D / flèches : voler · Espace : tirer · B : bombe · E : arme · R/F : altitude · X : spécial',
    hintMouse: 'Souris : diriger · Clic gauche : tirer · Clic droit : bombe · Molette : arme',
    hintTouch: 'Glissez pour diriger',
    hintPad: 'Manette : stick = voler · A tirer · B bombe · X spécial',
    fire: 'TIR', bomb: 'LÂCHER', alt: 'ALT', wpn: 'ARME', pay: 'CHARGE', spc: 'SPÉC.',
    paused: 'PAUSE', resume: 'Reprendre', restart: 'Recommencer', quit: 'Quitter', autofire: 'Tir auto', on: 'oui', off: 'non',
    friendlyFire: 'Tir ami !', civilian: 'Civil touché !', rare: 'Espèce protégée !', missed: 'Raté', full: 'Soute pleine',
    objectivesDone: 'Objectifs accomplis !', checkpoint: 'Point de contrôle',
    ammoL: 'Munit.', hull: 'Coque', fuelL: 'Carburant', gasL: 'Gaz', low: 'BAS', mid: 'MOYEN', high: 'HAUT',
    weapon_guns: 'Mitrailleuses', weapon_flak: 'Mitraille', weapon_missiles: 'Missiles',
    pay_bomb: 'Bombes', pay_supply: 'Vivres', pay_water: 'Eau',
    special_shield: 'Bouclier', special_boost: 'Surcharge', special_smoke: 'Fumée',
    victory: 'Mission accomplie !', defeat: 'Mission échouée',
    reason_destroyed: 'Votre dirigeable a été détruit.', reason_protect: 'Vous n\'avez pas protégé votre cible.', reason_incomplete: 'Objectifs non remplis.',
    board: 'ABORDER', boardHint: '⚓ Entrée : aborder', weaken: 'Affaiblissez-le d\'abord !', bGrapple: 'Grappin', bCorridor: 'Assaut du pont', bDock: 'Transfert en vol', bGrappleH: 'Maintenez ESPACE / appuyez pour tendre le câble et gardez le curseur dans la zone verte.', bCorridorH: 'Touchez / cliquez les gardes (ou déplacez le viseur et ESPACE) avant qu\'ils ne disparaissent !', bDockH: 'Suivez la cible avec la souris / le doigt (ou ← →) pour synchroniser les vitesses.', bWin: 'Abordage réussi !', bFail: 'Repoussés !',
    stars: 'Étoiles', levelUp: 'Niveau', bonus: 'Bonus', time: 'Temps', kills: 'Victoires', retry: 'Réessayer', retryCp: 'Reprendre au point de contrôle', menu: 'Menu', next: 'Suivant', continue: 'Continuer',
  },
  en: {
    title: 'Zeppelin Skies', start: 'Click or tap to take off',
    hintKeyboard: 'W A S D / arrows: fly · Space: fire · B: bomb · E: weapon · R/F: altitude · X: special',
    hintMouse: 'Mouse: steer · Left click: fire · Right click: bomb · Wheel: weapon',
    hintTouch: 'Drag to steer',
    hintPad: 'Gamepad: stick = fly · A fire · B bomb · X special',
    fire: 'FIRE', bomb: 'DROP', alt: 'ALT', wpn: 'WPN', pay: 'LOAD', spc: 'SPEC',
    paused: 'PAUSED', resume: 'Resume', restart: 'Restart', quit: 'Quit', autofire: 'Auto-fire', on: 'on', off: 'off',
    friendlyFire: 'Friendly fire!', civilian: 'Civilian hit!', rare: 'Protected species!', missed: 'Missed', full: 'Hold full',
    objectivesDone: 'Objectives complete!', checkpoint: 'Checkpoint',
    ammoL: 'Ammo', hull: 'Hull', fuelL: 'Fuel', gasL: 'Gas', low: 'LOW', mid: 'MID', high: 'HIGH',
    weapon_guns: 'Machine guns', weapon_flak: 'Flak', weapon_missiles: 'Missiles',
    pay_bomb: 'Bombs', pay_supply: 'Supplies', pay_water: 'Water',
    special_shield: 'Shield', special_boost: 'Boost', special_smoke: 'Smoke',
    victory: 'Mission accomplished!', defeat: 'Mission failed',
    reason_destroyed: 'Your airship was destroyed.', reason_protect: 'You failed to protect your target.', reason_incomplete: 'Objectives not met.',
    board: 'BOARD', boardHint: '⚓ Enter: board', weaken: 'Weaken it first!', bGrapple: 'Grapple', bCorridor: 'Deck assault', bDock: 'Mid-air transfer', bGrappleH: 'Hold SPACE / press to tighten the cable and keep the cursor in the green zone.', bCorridorH: 'Tap / click the guards (or move the crosshair and press SPACE) before they vanish!', bDockH: 'Follow the target with the mouse / finger (or ← →) to match speeds.', bWin: 'Boarding successful!', bFail: 'Repelled!',
    stars: 'Stars', levelUp: 'Level', bonus: 'Bonus', time: 'Time', kills: 'Kills', retry: 'Retry', retryCp: 'Resume at checkpoint', menu: 'Menu', next: 'Next', continue: 'Continue',
  },
} as const;

export type Key = keyof typeof dict.fr;
export const lang = () => settings.lang;
export const t = (k: Key | string): string => (dict[settings.lang] as Record<string, string>)[k] ?? (dict.fr as Record<string, string>)[k] ?? k;
export const tt = (b: Bi | undefined): string => (b ? b[settings.lang] ?? b.fr : '');
export function extendDict(fr: Record<string, string>, en: Record<string, string>) { Object.assign(dict.fr, fr); Object.assign(dict.en, en); }

extendDict({
  cause_bullet: 'Touché par les tirs de {who}.', cause_ram: 'Collision avec {who}.', cause_lightning: 'Foudroyé par un orage.', cause_wall: 'Écrasé contre la paroi du canyon.',
  cause_gas: 'Plus de gaz : l\'enveloppe s\'est dégonflée.', cause_board: 'Abordage raté : l\'équipage ennemi a percé l\'enveloppe.', cause_unknown: 'Cause inconnue.', cause_unknownWho: 'un ennemi',
}, {
  cause_bullet: 'Hit by fire from {who}.', cause_ram: 'Collided with {who}.', cause_lightning: 'Struck by lightning in a storm.', cause_wall: 'Crushed against the canyon wall.',
  cause_gas: 'Out of gas: the envelope deflated.', cause_board: 'Failed boarding: the enemy crew punctured the envelope.', cause_unknown: 'Unknown cause.', cause_unknownWho: 'an enemy',
});
extendDict({ expeditionDone: 'Vous êtes arrivé à Vladivostok ! L\'Expédition Eurasie est accomplie.' }, { expeditionDone: 'You reached Vladivostok! The Eurasia Expedition is complete.' });
