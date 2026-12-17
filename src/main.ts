import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { MissionScene } from './scenes/MissionScene';

export const GAME_W = 540;
export const GAME_H = 960;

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

// Handy for debugging and e2e tests.
(window as unknown as { __game: Phaser.Game }).__game = game;
