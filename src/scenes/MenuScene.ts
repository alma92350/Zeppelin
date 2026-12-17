import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../core/constants';
import { ensureShipTextures, shadowKey, shipTexKey } from '../art/ships';
import { save } from '../systems/save';
import { startMission } from '../ui/flow';
import { audio } from '../systems/audio';
import { t } from '../i18n';
import { bus } from '../core/bus';

/** Canvas backdrop for the menu layer; the actual menus are DOM screens (src/ui). */
export class MenuScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.TileSprite;
  constructor() { super('Menu'); }

  create() {
    this.bg = this.add.tileSprite(0, 0, GAME_W, GAME_H, 'ground_france').setOrigin(0);
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x0b2a4a, 0.35).setOrigin(0);
    ensureShipTextures(this, save.airship, save.livery);
    const shadow = this.add.image(GAME_W / 2 + 22, 600, shadowKey(save.airship)).setScale(1.5).setAlpha(0.7);
    const ship = this.add.image(GAME_W / 2, 570, shipTexKey(save.airship, save.livery)).setScale(1.5);
    this.tweens.add({ targets: [ship, shadow], y: '+=14', duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    bus.emit('menu:ready');
    // Fallback (no DOM hub yet / tests): click to start the first mission.
    if (new URLSearchParams(location.search).has('fallback') && !document.getElementById('ui')?.children.length) {
      const start = this.add.text(GAME_W / 2, 800, t('start'), { fontFamily: 'system-ui', fontSize: '28px', color: '#fff', stroke: '#0b2a4a', strokeThickness: 6 }).setOrigin(0.5);
      this.tweens.add({ targets: start, alpha: 0.35, duration: 800, yoyo: true, repeat: -1 });
      this.input.once('pointerdown', () => { audio.unlock(); startMission('fr_01'); });
      this.input.keyboard?.once('keydown', () => { audio.unlock(); startMission('fr_01'); });
    }
  }
  update(_t: number, dt: number) { this.bg.tilePositionY -= dt * 0.04; }
}
