import Phaser from 'phaser';
import './ui/styles.css';
import { GAME_H, GAME_W } from './core/constants';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { MissionScene } from './game/MissionScene';
import { initFlow } from './ui/flow';
import { settings, onSettings } from './systems/settings';
import { setBindings } from './systems/bindings';
import { audio } from './systems/audio';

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
  scene: [BootScene, MenuScene, MissionScene],
});
initFlow(game);
document.addEventListener('visibilitychange', () => (document.hidden ? audio.suspend() : audio.resume()));
(window as unknown as { __game: Phaser.Game }).__game = game;
