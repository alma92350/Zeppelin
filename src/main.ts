import Phaser from 'phaser';
import './ui/styles.css';
import { GAME_H, GAME_W } from './core/constants';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { MissionScene } from './game/MissionScene';
import { BoardingScene } from './scenes/BoardingScene';
import { initFlow } from './ui/flow';
import './ui/hub';
import { openHome } from './ui/hub';
import { setGame } from './ui/helpers';
import { settings, onSettings } from './systems/settings';
import { setBindings } from './systems/bindings';
import { audio } from './systems/audio';
import { bus } from './core/bus';
import * as flow from './ui/flow';

const q = new URLSearchParams(location.search);
if (q.get('lang') === 'en' || q.get('lang') === 'fr') settings.lang = q.get('lang') as 'en' | 'fr';
document.documentElement.lang = settings.lang;

const applyAudio = () => { setBindings(settings.bindings); audio.setVolumes({ master: settings.master, music: settings.music, sfx: settings.sfx, muted: settings.muted }); };
applyAudio(); onSettings(applyAudio);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_W,
  height: GAME_H,
  backgroundColor: '#0b2a4a',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 3 },
  disableContextMenu: true,
  scene: [BootScene, MenuScene, MissionScene, BoardingScene],
});
initFlow(game); setGame(game);
let homeShown = false;
bus.on('menu:ready', () => { if (!homeShown) { homeShown = true; openHome(); } });
document.addEventListener('visibilitychange', () => (document.hidden ? audio.suspend() : audio.resume()));
(window as unknown as { __game: Phaser.Game; __flow: typeof flow }).__game = game;
(window as unknown as { __flow: typeof flow }).__flow = flow;
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !location.hostname.match(/^(localhost|127\.)/)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => undefined));
}
