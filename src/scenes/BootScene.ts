import Phaser from 'phaser';
import { makeCommonTextures, ensureGround } from '../art/textures';
import { makeBossTextures } from '../art/bosses';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    makeCommonTextures(this);
    makeBossTextures(this);
    ensureGround(this, 'france');
    this.scene.start('Menu');
  }
}
