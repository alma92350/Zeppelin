import { ACTIONS, DEFAULT_BINDINGS, getBindings, keyLabel, setBindings, type Action } from '../systems/bindings';
import { audio } from '../systems/audio';
import { exportSave, importSave, resetSave } from '../systems/save';
import { saveSettings, settings, updateSettings } from '../systems/settings';
import { closeScreen, esc, h, on, showScreen } from './dom';
import { L } from './helpers';

let layoutMap: Map<string, string> | null = null;
(navigator as unknown as { keyboard?: { getLayoutMap(): Promise<Map<string, string>> } }).keyboard?.getLayoutMap().then((m) => { layoutMap = m; }).catch(() => {});
export function labelFor(code: string): string {
  const c = layoutMap?.get(code); if (c) return c.length === 1 ? c.toUpperCase() : c;
  return keyLabel(code);
}
const ACTION_NAMES: Record<Action, [string, string]> = {
  up: ['Monter (avant)', 'Up (forward)'], down: ['Descendre (arrière)', 'Down (back)'], left: ['Gauche', 'Left'], right: ['Droite', 'Right'],
  fire: ['Tirer', 'Fire'], bomb: ['Bombe / Larguer', 'Bomb / Drop'], weaponNext: ['Arme suivante', 'Next weapon'], weaponPrev: ['Arme précédente', 'Previous weapon'],
  payload: ['Changer de charge', 'Switch payload'], altUp: ['Altitude haute', 'Climb'], altDown: ['Altitude basse', 'Descend'], special: ['Spécial', 'Special'], board: ['Aborder / Interagir', 'Board / Interact'], pause: ['Pause', 'Pause'],
};

export function openSettings(back?: () => void) {
  const render = () => {
    const bnd = getBindings();
    const n = showScreen(h(`<div class="screen"><div class="panel wide">
      <div class="topbar"><h2>⚙️ ${L('Réglages', 'Settings')}</h2><button data-a="close">✕</button></div>
      <h3>🔊 ${L('Son', 'Sound')}</h3>
      ${slider('master', L('Général', 'Master'))}${slider('music', L('Musique', 'Music'))}${slider('sfx', L('Effets', 'Effects'))}
      <label class="check"><input type="checkbox" data-k="muted" ${settings.muted ? 'checked' : ''}> ${L('Couper le son', 'Mute all')}</label>
      <h3>🎮 ${L('Jeu', 'Gameplay')}</h3>
      <div class="row"><label>${L('Langue', 'Language')} <select data-s="lang"><option value="fr" ${settings.lang === 'fr' ? 'selected' : ''}>Français</option><option value="en" ${settings.lang === 'en' ? 'selected' : ''}>English</option></select></label>
      <label>${L('Difficulté', 'Difficulty')} <select data-s="difficulty">${['casual', 'standard', 'ace'].map((d) => `<option value="${d}" ${settings.difficulty === d ? 'selected' : ''}>${({ casual: L('Décontracté', 'Casual'), standard: 'Standard', ace: L('As', 'Ace') } as Record<string, string>)[d]}</option>`).join('')}</select></label>
      <label>${L('Graphismes', 'Graphics')} <select data-s="quality">${['auto', 'low', 'medium', 'high'].map((d) => `<option value="${d}" ${settings.quality === d ? 'selected' : ''}>${({ auto: 'Auto', low: L('Bas', 'Low'), medium: L('Moyen', 'Medium'), high: L('Élevé', 'High') } as Record<string, string>)[d]}</option>`).join('')}</select></label>
      <label>${L('Tir auto', 'Auto-fire')} <select data-s="autoFire"><option value="null" ${settings.autoFire === null ? 'selected' : ''}>${L('Selon appareil', 'By device')}</option><option value="true" ${settings.autoFire === true ? 'selected' : ''}>${L('Oui', 'On')}</option><option value="false" ${settings.autoFire === false ? 'selected' : ''}>${L('Non', 'Off')}</option></select></label></div>
      <h3>♿ ${L('Accessibilité', 'Accessibility')}</h3>
      <label class="check"><input type="checkbox" data-k="reduceMotion" ${settings.reduceMotion ? 'checked' : ''}> ${L('Réduire les animations (secousses, pulsations)', 'Reduce motion (shake, pulses)')}</label>
      <label class="check"><input type="checkbox" data-k="flashLimiter" ${settings.flashLimiter ? 'checked' : ''}> ${L('Limiter les flashs lumineux', 'Limit flashes')}</label>
      <label class="check"><input type="checkbox" data-k="colorBlind" ${settings.colorBlind ? 'checked' : ''}> ${L('Aide daltonisme (formes ami/ennemi)', 'Colour-blind aid (friend/foe shapes)')}</label>
      <label class="check"><input type="checkbox" data-k="leftHanded" ${settings.leftHanded ? 'checked' : ''}> ${L('Boutons tactiles inversés (gaucher)', 'Mirror touch buttons (left-handed)')}</label>
      <label class="slider"><span>${L('Taille interface', 'HUD size')}</span><input type="range" min="0.8" max="1.4" step="0.05" value="${settings.hudScale}" data-hud><span>${settings.hudScale.toFixed(2)}</span></label>
      <h3>⌨️ ${L('Commandes clavier', 'Keyboard controls')}</h3>
      <p class="muted">${L('Touches liées à la position physique : ZQSD sur un clavier AZERTY.', 'Bound by physical position: ZQSD on an AZERTY keyboard.')}</p>
      <table class="keys">${ACTIONS.map((a) => `<tr><td>${L(...ACTION_NAMES[a])}</td><td>${bnd[a].map((c) => `<kbd>${esc(labelFor(c))}</kbd>`).join(' ')}</td><td><button class="small" data-remap="${a}">${L('Changer', 'Change')}</button></td></tr>`).join('')}</table>
      <div class="row" style="margin-top:6px"><button class="small" data-a="resetkeys">${L('Touches par défaut', 'Reset keys')}</button></div>
      <h3>💾 ${L('Sauvegarde', 'Save data')}</h3>
      <div class="row"><button class="small" data-a="export">${L('Exporter', 'Export')}</button><button class="small" data-a="import">${L('Importer', 'Import')}</button><button class="small danger" data-a="reset">${L('Tout effacer', 'Erase all')}</button></div>
      <textarea data-code rows="3" style="width:100%;margin-top:8px;display:none" placeholder="${L('Collez ici un code de sauvegarde…', 'Paste a save code here…')}"></textarea>
    </div></div>`));
    n.querySelectorAll<HTMLInputElement>('input[type=range][data-k]').forEach((el) => el.addEventListener('input', () => { updateSettings({ [el.dataset.k!]: +el.value } as never); (el.nextElementSibling as HTMLElement).textContent = (+el.value).toFixed(2); audio.sfx('click'); }));
    n.querySelectorAll<HTMLInputElement>('input[type=checkbox][data-k]').forEach((el) => el.addEventListener('change', () => { updateSettings({ [el.dataset.k!]: el.checked } as never); }));
    n.querySelector<HTMLInputElement>('input[data-hud]')!.addEventListener('input', (e) => { const v = +(e.target as HTMLInputElement).value; updateSettings({ hudScale: v }); ((e.target as HTMLElement).nextElementSibling as HTMLElement).textContent = v.toFixed(2); });
    n.querySelectorAll<HTMLSelectElement>('select[data-s]').forEach((el) => el.addEventListener('change', () => {
      const k = el.dataset.s!; let v: unknown = el.value; if (k === 'autoFire') v = el.value === 'null' ? null : el.value === 'true';
      updateSettings({ [k]: v } as never); if (k === 'lang') { document.documentElement.lang = settings.lang; closeScreen(); openSettings(back); }
    }));
    on(n, '[data-remap]', (_e, el) => remap(el.dataset.remap as Action, () => { closeScreen(); render(); }));
    on(n, 'button[data-a]', (_e, el) => {
      const a = el.dataset.a; const ta = n.querySelector<HTMLTextAreaElement>('[data-code]')!;
      if (a === 'close') { closeScreen(); back?.(); }
      else if (a === 'resetkeys') { updateSettings({ bindings: {} }); setBindings({}); closeScreen(); render(); }
      else if (a === 'export') { ta.style.display = 'block'; ta.value = exportSave(); ta.select(); navigator.clipboard?.writeText(ta.value).catch(() => {}); }
      else if (a === 'import') { if (ta.style.display === 'none') { ta.style.display = 'block'; ta.focus(); } else { alert(importSave(ta.value) ? L('Sauvegarde importée !', 'Save imported!') : L('Code invalide.', 'Invalid code.')); } }
      else if (a === 'reset') { if (confirm(L('Effacer toute la progression ?', 'Erase all progress?'))) { resetSave(); closeScreen(); back?.(); } }
    });
  };
  render();
}

function slider(key: 'master' | 'music' | 'sfx', label: string) {
  return `<label class="slider"><span>${label}</span><input type="range" min="0" max="1" step="0.05" value="${settings[key]}" data-k="${key}"><span>${Math.round(settings[key] * 100)}</span></label>`;
}

function remap(action: Action, done: () => void) {
  const m = h(`<div class="screen" style="z-index:30"><div class="panel tc"><h3>${L('Appuyez sur une touche…', 'Press a key…')}</h3><p class="muted">${L(ACTION_NAMES[action][0], ACTION_NAMES[action][1])} · Échap = ${L('annuler', 'cancel')}</p></div></div>`);
  document.getElementById('ui')!.appendChild(m);
  const onKey = (e: KeyboardEvent) => {
    e.preventDefault(); e.stopPropagation(); window.removeEventListener('keydown', onKey, true); m.remove();
    if (e.code !== 'Escape') {
      const cur = { ...getBindings() };
      for (const a of ACTIONS) if (a !== action) cur[a] = cur[a].filter((c) => c !== e.code); // steal key from others
      for (const a of ACTIONS) if (!cur[a].length) cur[a] = [...DEFAULT_BINDINGS[a]].filter((c) => c !== e.code);
      cur[action] = [e.code];
      const over: Partial<Record<Action, string[]>> = {}; for (const a of ACTIONS) if (JSON.stringify(cur[a]) !== JSON.stringify(DEFAULT_BINDINGS[a])) over[a] = cur[a];
      settings.bindings = over; saveSettings(); setBindings(over);
    }
    done();
  };
  window.addEventListener('keydown', onKey, true);
}
