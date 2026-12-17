import Phaser from 'phaser';
import { makeCommonTextures, ensureGround } from '../art/textures';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    makeCommonTextures(this);
    ensureGround(this, 'france');
    this.scene.start('Menu');
  }
}
