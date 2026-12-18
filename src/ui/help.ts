import { getBindings } from '../systems/bindings';
import { esc, h, on, showScreen, closeScreen } from './dom';
import { L } from './helpers';
import { labelFor } from './settingsUI';

export function openHelp(back?: () => void) {
  const b = getBindings(); const k = (a: keyof typeof b) => b[a].map((c) => `<kbd>${esc(labelFor(c))}</kbd>`).join(' ');
  const n = showScreen(h(`<div class="screen"><div class="panel wide">
    <div class="topbar"><h2>❓ ${L('Aide', 'Help')}</h2><button data-a="close">✕</button></div>
    <h3>⌨️ ${L('Clavier', 'Keyboard')}</h3>
    <p>${k('up')} ${k('left')} ${k('down')} ${k('right')} / ↑ ← ↓ → : ${L('voler', 'fly')} · ${k('fire')} : ${L('tirer', 'fire')} · ${k('bomb')} : ${L('bombe / larguer', 'bomb / drop')}</p>
    <p>${k('weaponNext')} / ${k('weaponPrev')} : ${L('arme', 'weapon')} · ${k('payload')} : ${L('charge', 'payload')} · ${k('altUp')} / ${k('altDown')} : ${L('altitude', 'altitude')} · ${k('special')} : ${L('spécial', 'special')} · ${k('board')} : ${L('aborder', 'board')}</p>
    <h3>🖱️ ${L('Souris', 'Mouse')}</h3><p>${L('Le dirigeable suit le pointeur · clic gauche : tir · clic droit : bombe · molette : arme · clic molette : spécial.', 'The airship follows the pointer · left click: fire · right click: bomb · wheel: weapon · middle click: special.')}</p>
    <h3>📱 ${L('Tactile', 'Touch')}</h3><p>${L('Glissez n\'importe où pour diriger (relatif). Boutons à droite : TIR, LÂCHER, ALT, SPÉC. ; à gauche : ARME, CHARGE. Tir auto activé par défaut.', 'Drag anywhere to steer (relative). Right buttons: FIRE, DROP, ALT, SPEC; left: WPN, LOAD. Auto-fire is on by default.')}</p>
    <h3>🎯 ${L('Conseils', 'Tips')}</h3>
    <ul><li>${L('Volez sous un dirigeable-citerne (cône bleu) pour faire le plein en vol.', 'Fly under a tanker blimp (blue cone) to refuel in flight.')}</li>
    <li>${L('Les bombes ne touchent que le sol ; les tirs ne touchent que l\'air. Les missiles touchent les deux.', 'Bombs only hit the ground; guns only hit the air. Missiles hit both.')}</li>
    <li>${L('Évitez civils et espèces protégées pour décrocher les médailles d\'or.', 'Avoid civilians and protected species to earn gold medals.')}</li>
    <li>${L('Trois altitudes (bas / moyen / haut) : les sommets et falaises sont en bas, les oiseaux et ballons au milieu, les orages (éclairs !) frappent au milieu et en haut, seul le bas est à l\'abri. Au-dessus des nuages, vous survolez les sommets mais restez exposé aux orages.', 'Three altitudes (low / mid / high): peaks and cliffs are low, birds and balloons mid, thunderclouds zap you at mid and high — only the low lane is safe. Above the clouds you clear peaks but meet storms.')}</li></ul>
  </div></div>`));
  on(n, '[data-a=close]', () => { closeScreen(); back?.(); });
}
