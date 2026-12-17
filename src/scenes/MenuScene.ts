import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../main';
import { t } from '../i18n';

export class MenuScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.TileSprite;
  constructor() { super('Menu'); }

  create() {
    this.bg = this.add.tileSprite(0, 0, GAME_W, GAME_H, 'ground').setOrigin(0);
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x0b2a4a, 0.35).setOrigin(0);
    const shadow = this.add.image(GAME_W / 2 + 18, 560, 'shadow').setScale(1.4).setAlpha(0.7);
    const ship = this.add.image(GAME_W / 2, 520, 'ship').setScale(1.4);
    this.tweens.add({ targets: [ship, shadow], y: '+=14', duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    this.add.text(GAME_W / 2, 190, t('title'), {
      fontFamily: 'Georgia, "Times New Roman", serif', fontSize: '64px', color: '#fff3c4',
      stroke: '#7a3b12', strokeThickness: 10, fontStyle: 'bold',
    }).setOrigin(0.5);

    const start = this.add.text(GAME_W / 2, 800, t('start'), {
      fontFamily: 'system-ui, sans-serif', fontSize: '30px', color: '#ffffff',
      stroke: '#0b2a4a', strokeThickness: 6,
    }).setOrigin(0.5);
    this.tweens.add({ targets: start, alpha: 0.35, duration: 800, yoyo: true, repeat: -1 });

    // First user gesture: unlocks audio (later) and starts the mission.
    this.input.once('pointerdown', () => this.go());
    this.input.keyboard?.once('keydown', () => this.go());
  }

  private go() { this.scene.start('Mission'); }

  update(_t: number, dt: number) { this.bg.tilePositionY -= dt * 0.04; }
}
