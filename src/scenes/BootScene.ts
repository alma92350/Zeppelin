import Phaser from 'phaser';

/** M0: all art is drawn procedurally (placeholder). Swap for the real atlas later; keys stay the same. */
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create() {
    this.makeGround();
    this.makeShip();
    this.makeMisc();
    this.scene.start('Menu');
  }

  private gfx() { return this.make.graphics({ x: 0, y: 0 }, false); }

  private makeGround() {
    const S = 540;
    const g = this.gfx();
    const rnd = new Phaser.Math.RandomDataGenerator(['zeppelin-france']);
    g.fillStyle(0x7cc576).fillRect(0, 0, S, S);
    const fields = [0x8fd17f, 0xb8d96a, 0xe8d36a, 0x6fb86c, 0xc79ad8, 0xd9b38c, 0x9bd0a0];
    for (let y = 0; y < S; y += 90) {
      for (let x = 0; x < S; x += 90) {
        const w = 90 - 4, h = 90 - 4;
        g.fillStyle(rnd.pick(fields)).fillRect(x + 2, y + 2, w, h);
        // furrows
        g.lineStyle(2, 0x000000, 0.06);
        for (let i = 8; i < h; i += 10) g.lineBetween(x + 2, y + 2 + i, x + 2 + w, y + 2 + i);
      }
    }
    // seamless river (period = tile height)
    g.lineStyle(26, 0x3fa7e0, 1);
    g.beginPath();
    for (let y = -10; y <= S + 10; y += 6) {
      const x = 380 + 55 * Math.sin((y / S) * Math.PI * 2);
      y === -10 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.strokePath();
    g.lineStyle(8, 0x8fd6ff, 0.8);
    g.beginPath();
    for (let y = -10; y <= S + 10; y += 6) {
      const x = 380 + 55 * Math.sin((y / S) * Math.PI * 2);
      y === -10 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.strokePath();
    // red-roof hamlets
    for (let i = 0; i < 9; i++) {
      const x = rnd.between(20, 300), y = rnd.between(20, S - 30);
      g.fillStyle(0xf4ead5).fillRect(x, y, 16, 12);
      g.fillStyle(0xd9482b).fillTriangle(x - 2, y, x + 18, y, x + 8, y - 9);
    }
    g.generateTexture('ground', S, S);
    g.destroy();
  }

  private makeShip() {
    const W = 84, H = 200;
    const g = this.gfx();
    // fins
    g.fillStyle(0xb23a3a);
    g.fillTriangle(W / 2, H - 38, 2, H - 4, W / 2 - 6, H - 56);
    g.fillTriangle(W / 2, H - 38, W - 2, H - 4, W / 2 + 6, H - 56);
    g.fillStyle(0xd95f4a).fillTriangle(W / 2 - 4, H - 70, W / 2 + 4, H - 70, W / 2, H - 4);
    // envelope
    g.fillStyle(0xe9d8a6).fillEllipse(W / 2, H / 2 - 6, 64, 168);
    g.fillStyle(0xf7ecc8).fillEllipse(W / 2 - 8, H / 2 - 14, 22, 140);
    g.lineStyle(3, 0x8a6d3b, 0.9).strokeEllipse(W / 2, H / 2 - 6, 64, 168);
    // bands
    g.lineStyle(3, 0xc0562f, 0.9);
    for (const f of [0.28, 0.5, 0.72]) {
      const y = 6 + f * 168; const half = 32 * Math.sqrt(1 - Math.pow((f - 0.5) * 2, 2));
      g.lineBetween(W / 2 - half, y, W / 2 + half, y);
    }
    // gondola + engines
    g.fillStyle(0x6b4a2b).fillRoundedRect(W / 2 - 8, H / 2 + 14, 16, 34, 5);
    g.fillStyle(0x3a2a1a).fillRect(W / 2 - 2, H / 2 + 20, 4, 10);
    g.fillStyle(0x555555).fillRect(W / 2 - 40, H / 2 - 4, 8, 18).fillRect(W / 2 + 32, H / 2 - 4, 8, 18);
    g.generateTexture('ship', W, H);
    g.clear();
    // shadow
    g.fillStyle(0x000000, 0.28).fillEllipse(W / 2, H / 2, 62, 164);
    g.generateTexture('shadow', W, H);
    g.destroy();
  }

  private makeMisc() {
    let g = this.gfx();
    g.fillStyle(0xffe45c).fillRoundedRect(0, 0, 6, 18, 3);
    g.fillStyle(0xffffff).fillRect(2, 2, 2, 8);
    g.generateTexture('bullet', 6, 18);
    g.destroy();

    for (let v = 0; v < 3; v++) {
      g = this.gfx();
      const w = 220, h = 120;
      g.fillStyle(0xffffff, 0.85);
      const blobs = [[60, 70, 44], [105, 55, 52], [150, 72, 42], [95, 82, 40], [130, 85, 34]];
      blobs.forEach(([x, y, r]) => g.fillCircle(x + v * 6, y - v * 4, r - v * 3));
      g.fillStyle(0xcfe6ff, 0.5).fillCircle(100, 95, 30);
      g.generateTexture('cloud' + v, w, h);
      g.destroy();
    }

    g = this.gfx();
    g.fillStyle(0x16385c, 0.85).fillCircle(48, 48, 46);
    g.lineStyle(4, 0xffe9a8, 0.95).strokeCircle(48, 48, 44);
    g.generateTexture('btn', 96, 96);
    g.destroy();

    g = this.gfx();
    g.fillStyle(0x222222).fillCircle(7, 7, 7).fillStyle(0xffd23f).fillCircle(7, 4, 3);
    g.generateTexture('bombSprite', 14, 14);
    g.destroy();
  }
}
