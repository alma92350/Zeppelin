import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../core/constants';
import { bus } from '../core/bus';
import { audio } from '../systems/audio';
import { getBindings, isDown } from '../systems/bindings';
import { t } from '../i18n';

export type BoardKind = 'grapple' | 'corridor' | 'dock';
interface Data { kind: BoardKind; power: number; entId: number }
const FONT = 'system-ui, sans-serif';

/** Short action mini-games shown over the (paused) mission: grapple timing, corridor strike, rescue dock. */
export class BoardingScene extends Phaser.Scene {
  private d!: Data; private g!: Phaser.GameObjects.Graphics; private info!: Phaser.GameObjects.Text; private msg!: Phaser.GameObjects.Text;
  private keys = new Set<string>(); private down = false; private px = GAME_W / 2; private py = GAME_H / 2; private clickEdge = false;
  private t = 0; private done = false; private limit = 16;
  private p = 0; // progress 0..1
  private cur = 0.2; private zc = 0.5; private zh = 0.25; // grapple
  private guards: { x: number; y: number; life: number; hit: boolean }[] = []; private spawned = 0; private hits = 0; private nextSpawn = 0; private need = 5; private ch = { x: GAME_W / 2, y: 520 };
  private mx = GAME_W / 2; private tgt = GAME_W / 2; private band = 80; // dock
  private onKD = (e: KeyboardEvent) => { this.keys.add(e.code); if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); };
  private onKU = (e: KeyboardEvent) => this.keys.delete(e.code);

  constructor() { super('Boarding'); }
  init(d: Data) { this.d = d; }

  create() {
    this.done = false; this.t = 0; this.p = 0; this.keys.clear(); this.down = false;
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x061628, 0.88).setOrigin(0);
    this.g = this.add.graphics();
    const titles: Record<BoardKind, string> = { grapple: t('bGrapple'), corridor: t('bCorridor'), dock: t('bDock') };
    const hints: Record<BoardKind, string> = { grapple: t('bGrappleH'), corridor: t('bCorridorH'), dock: t('bDockH') };
    this.add.text(GAME_W / 2, 150, '⚓ ' + titles[this.d.kind], { fontFamily: 'Georgia, serif', fontSize: '38px', color: '#fff3c4', stroke: '#7a3b12', strokeThickness: 7 }).setOrigin(0.5);
    this.add.text(GAME_W / 2, 215, hints[this.d.kind], { fontFamily: FONT, fontSize: '19px', color: '#ffffff', align: 'center', wordWrap: { width: 460 }, stroke: '#0b2a4a', strokeThickness: 4 }).setOrigin(0.5);
    this.info = this.add.text(GAME_W / 2, 800, '', { fontFamily: FONT, fontSize: '22px', color: '#ffe9a8', stroke: '#0b2a4a', strokeThickness: 5 }).setOrigin(0.5);
    this.msg = this.add.text(GAME_W / 2, 480, '', { fontFamily: 'Georgia, serif', fontSize: '46px', color: '#ffffff', stroke: '#0b2a4a', strokeThickness: 8 }).setOrigin(0.5).setDepth(5);
    window.addEventListener('keydown', this.onKD); window.addEventListener('keyup', this.onKU);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { window.removeEventListener('keydown', this.onKD); window.removeEventListener('keyup', this.onKU); });
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { this.down = true; this.px = p.x; this.py = p.y; this.clickEdge = true; });
    this.input.on('pointerup', () => { this.down = false; });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => { this.px = p.x; this.py = p.y; });
    const pw = this.d.power;
    if (this.d.kind === 'grapple') { this.limit = 18; this.zh = Math.min(0.36, 0.2 + 0.03 * pw); }
    if (this.d.kind === 'corridor') { this.limit = 14; this.need = Math.max(4, 7 - Math.floor(pw / 2)); this.nextSpawn = 0.5; }
    if (this.d.kind === 'dock') { this.limit = 18; this.band = 72 + 8 * pw; }
    audio.sfx('grapple');
  }

  private fireHeld() { const b = getBindings(); return this.down || isDown(this.keys, 'fire', b) || this.keys.has('Enter'); }

  update(_time: number, delta: number) {
    if (this.done) return;
    const dt = Math.min(delta, 50) / 1000; this.t += dt; const g = this.g; g.clear();
    const b = getBindings();
    const horiz = (isDown(this.keys, 'right', b) ? 1 : 0) - (isDown(this.keys, 'left', b) ? 1 : 0);
    const vert = (isDown(this.keys, 'down', b) ? 1 : 0) - (isDown(this.keys, 'up', b) ? 1 : 0);
    g.fillStyle(0xfbf3dc, 0.08).fillRoundedRect(40, 250, 460, 520, 16);
    const left = Math.max(0, this.limit - this.t);

    if (this.d.kind === 'grapple') {
      this.zc = 0.5 + Math.sin(this.t * 0.9) * 0.28 + Math.sin(this.t * 2.3) * 0.07;
      this.cur = Phaser.Math.Clamp(this.cur + (this.fireHeld() ? 0.62 : -0.5) * dt, 0, 1);
      const inZone = Math.abs(this.cur - this.zc) < this.zh / 2;
      this.p = Phaser.Math.Clamp(this.p + (inZone ? dt / 7 : -dt / 12), 0, 1);
      const X = 235, Y = 300, W = 70, H = 400;
      g.fillStyle(0x16385c).fillRoundedRect(X, Y, W, H, 10); g.lineStyle(3, 0xffe9a8).strokeRoundedRect(X, Y, W, H, 10);
      g.fillStyle(0x2bb673, 0.85).fillRect(X + 3, Y + H - (this.zc + this.zh / 2) * H, W - 6, this.zh * H);
      const cy = Y + H - this.cur * H; g.fillStyle(inZone ? 0xffffff : 0xffa63a).fillTriangle(X - 18, cy - 14, X - 18, cy + 14, X + 6, cy);
      g.fillTriangle(X + W + 18, cy - 14, X + W + 18, cy + 14, X + W - 6, cy);
      this.bar(Y + H + 28, this.p);
    } else if (this.d.kind === 'corridor') {
      g.fillStyle(0x2b2b3a).fillRoundedRect(60, 290, 420, 400, 10); g.lineStyle(3, 0xffe9a8).strokeRoundedRect(60, 290, 420, 400, 10);
      g.lineStyle(1, 0xffffff, 0.08); for (let i = 1; i < 6; i++) { g.lineBetween(60 + i * 70, 290, 60 + i * 70, 690); g.lineBetween(60, 290 + i * 66, 480, 290 + i * 66); }
      this.nextSpawn -= dt;
      if (this.nextSpawn <= 0 && this.spawned < 10) { this.spawned++; this.nextSpawn = 1.05; this.guards.push({ x: Phaser.Math.Between(100, 440), y: Phaser.Math.Between(330, 650), life: 1.7, hit: false }); }
      if (this.input.activePointer.isDown === false) { /* keyboard crosshair */ }
      const usingKeys = horiz || vert; if (usingKeys) { this.ch.x = Phaser.Math.Clamp(this.ch.x + horiz * 330 * dt, 70, 470); this.ch.y = Phaser.Math.Clamp(this.ch.y + vert * 330 * dt, 300, 680); } else { this.ch.x += (this.px - this.ch.x) * Math.min(1, dt * 14); this.ch.y += (this.py - this.ch.y) * Math.min(1, dt * 14); }
      const strike = this.clickEdge || (this.keys.has('Space') && !this.spaceWas) || (this.keys.has('Enter') && !this.enterWas);
      this.spaceWas = this.keys.has('Space'); this.enterWas = this.keys.has('Enter');
      if (this.clickEdge) { this.ch.x = this.px; this.ch.y = this.py; }
      for (const gd of this.guards) {
        gd.life -= dt; if (gd.hit) continue;
        g.fillStyle(0xd23a3a, 0.9).fillCircle(gd.x, gd.y, 24); g.lineStyle(3, 0xffffff).strokeCircle(gd.x, gd.y, 24 + 8 * (gd.life / 1.7));
        if (strike && Math.hypot(gd.x - this.ch.x, gd.y - this.ch.y) < 40) { gd.hit = true; this.hits++; audio.sfx('pickup', this.hits); }
      }
      this.guards = this.guards.filter((q) => q.life > -0.3);
      g.lineStyle(3, 0xffe45c).strokeCircle(this.ch.x, this.ch.y, 22).lineBetween(this.ch.x - 30, this.ch.y, this.ch.x + 30, this.ch.y).lineBetween(this.ch.x, this.ch.y - 30, this.ch.x, this.ch.y + 30);
      this.p = Math.min(1, this.hits / this.need);
      this.bar(720, this.p);
      this.info.setText(`${this.hits}/${this.need}`);
      if (this.spawned >= 10 && this.guards.every((q) => q.life <= 0 || q.hit) && this.p < 1) { this.end(false); return; }
    } else {
      this.tgt = 270 + Math.sin(this.t * 1.25) * 150 + Math.sin(this.t * 2.9) * 45;
      if (horiz) this.mx = Phaser.Math.Clamp(this.mx + horiz * 330 * dt, 70, 470); else if (this.input.activePointer.isDown || this.down) this.mx += (this.px - this.mx) * Math.min(1, dt * 10);
      const ok = Math.abs(this.mx - this.tgt) < this.band / 2;
      this.p = Phaser.Math.Clamp(this.p + (ok ? dt / 5 : -dt / 8), 0, 1);
      g.fillStyle(0x16385c).fillRoundedRect(60, 440, 420, 90, 10); g.lineStyle(3, 0xffe9a8).strokeRoundedRect(60, 440, 420, 90, 10);
      g.fillStyle(0x2bb673, 0.7).fillRect(this.tgt - this.band / 2, 446, this.band, 78); g.lineStyle(3, 0xffffff).lineBetween(this.tgt, 440, this.tgt, 530);
      g.fillStyle(ok ? 0xffffff : 0xffa63a).fillTriangle(this.mx - 16, 570, this.mx + 16, 570, this.mx, 534);
      g.fillStyle(0xffd23f).fillCircle(this.tgt, 410, 22); g.fillStyle(0xffffff).fillCircle(this.mx, 600, 16);
      this.bar(700, this.p);
    }
    this.clickEdge = false;
    if (this.d.kind !== 'corridor') this.info.setText(`${Math.ceil(left)} s`);
    if (this.p >= 1) { this.end(true); return; }
    if (left <= 0) this.end(false);
  }
  private spaceWas = false; private enterWas = false;

  private bar(y: number, p: number) {
    this.g.fillStyle(0x16385c).fillRoundedRect(90, y, 360, 22, 8); this.g.fillStyle(0x2bb673).fillRoundedRect(92, y + 2, 356 * p, 18, 6); this.g.lineStyle(3, 0xffe9a8).strokeRoundedRect(90, y, 360, 22, 8);
  }

  private end(ok: boolean) {
    this.done = true; this.msg.setText(ok ? t('bWin') : t('bFail')).setColor(ok ? '#9dffb8' : '#ff9a8a');
    audio.sfx(ok ? 'board' : 'hit');
    this.time.delayedCall(1100, () => { bus.emit('boarding:done', { success: ok, kind: this.d.kind, entId: this.d.entId }); this.scene.stop(); });
  }
}
