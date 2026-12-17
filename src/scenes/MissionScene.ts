import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../main';
import { t } from '../i18n';
import { InputManager } from '../systems/input';

const MAX_SPEED = 260;      // px/s lateral/vertical ship speed
const INERTIA = 2.6;        // higher = snappier (lower = heavier ship)
const SCROLL_SPEED = 120;   // px/s world scroll
const FIRE_INTERVAL = 150;  // ms
const BOMB_COOLDOWN = 800;  // ms
const MARGIN_X = 46;

export class MissionScene extends Phaser.Scene {
  private inp!: InputManager;
  private bg!: Phaser.GameObjects.TileSprite;
  private ship!: Phaser.GameObjects.Image;
  private shadow!: Phaser.GameObjects.Image;
  private vel = new Phaser.Math.Vector2();
  private bullets!: Phaser.GameObjects.Group;
  private nextFire = 0;
  private nextBomb = 0;
  private nextCloud = 0;
  private hint!: Phaser.GameObjects.Text;
  private fps!: Phaser.GameObjects.Text;
  private autoTxt!: Phaser.GameObjects.Text;
  private btnFire!: Phaser.GameObjects.Container;
  private btnBomb!: Phaser.GameObjects.Container;
  private pausedOverlay!: Phaser.GameObjects.Container;
  private paused = false;

  constructor() { super('Mission'); }

  create() {
    this.paused = false;
    this.bg = this.add.tileSprite(0, 0, GAME_W, GAME_H, 'ground').setOrigin(0).setDepth(0);
    this.shadow = this.add.image(GAME_W / 2 + 16, GAME_H * 0.72 + 24, 'shadow').setDepth(1);
    this.ship = this.add.image(GAME_W / 2, GAME_H * 0.72, 'ship').setDepth(5);
    this.bullets = this.add.group({ defaultKey: 'bullet', maxSize: 80 });

    this.inp = new InputManager(this);
    this.buildHud();
    this.buildButtons();
    this.buildPause();
    this.spawnCloud(true);
  }

  // ---------- UI ----------
  private buildHud() {
    const style = { fontFamily: 'system-ui, sans-serif', fontSize: '17px', color: '#fff', stroke: '#0b2a4a', strokeThickness: 4 };
    this.hint = this.add.text(GAME_W / 2, 18, '', { ...style, align: 'center', wordWrap: { width: GAME_W - 24 } }).setOrigin(0.5, 0).setDepth(20);
    this.fps = this.add.text(8, GAME_H - 8, '', { ...style, fontSize: '13px' }).setOrigin(0, 1).setDepth(20);
    this.autoTxt = this.add.text(GAME_W - 10, GAME_H - 8, '', { ...style, fontSize: '15px' }).setOrigin(1, 1).setDepth(20)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => { this.inp.autoFire = !this.inp.autoFire; });
  }

  private makeButton(x: number, y: number, label: string, scale: number, set: (v: boolean) => void) {
    const img = this.add.image(0, 0, 'btn').setScale(scale);
    const txt = this.add.text(0, 0, label, { fontFamily: 'system-ui, sans-serif', fontSize: `${Math.round(18 * scale)}px`, color: '#ffe9a8', fontStyle: 'bold' }).setOrigin(0.5);
    const c = this.add.container(x, y, [img, txt]).setDepth(30).setAlpha(0.8);
    img.setInteractive();
    const on = () => { set(true); c.setAlpha(1); };
    const off = () => { set(false); c.setAlpha(0.8); };
    img.on('pointerdown', on).on('pointerup', off).on('pointerout', off).on('pointerupoutside', off);
    return c;
  }

  private buildButtons() {
    this.btnFire = this.makeButton(GAME_W - 80, GAME_H - 130, t('fire'), 1.15, (v) => (this.inp.btnFire = v));
    this.btnBomb = this.makeButton(GAME_W - 190, GAME_H - 80, t('bomb'), 0.8, (v) => (this.inp.btnBomb = v));
  }

  private buildPause() {
    const dim = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
    const a = this.add.text(GAME_W / 2, GAME_H / 2 - 20, t('paused'), { fontFamily: 'Georgia, serif', fontSize: '60px', color: '#fff3c4', stroke: '#7a3b12', strokeThickness: 8 }).setOrigin(0.5);
    const b = this.add.text(GAME_W / 2, GAME_H / 2 + 50, t('resume'), { fontFamily: 'system-ui, sans-serif', fontSize: '22px', color: '#fff' }).setOrigin(0.5);
    this.pausedOverlay = this.add.container(0, 0, [dim, a, b]).setDepth(100).setVisible(false);
    dim.on('pointerdown', () => this.setPaused(false));
    this.game.events.on(Phaser.Core.Events.BLUR, () => this.setPaused(true));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(Phaser.Core.Events.BLUR));
  }

  private setPaused(p: boolean) {
    this.paused = p;
    this.pausedOverlay.setVisible(p);
  }

  // ---------- gameplay ----------
  private spawnCloud(initial = false) {
    const n = initial ? 5 : 1;
    for (let i = 0; i < n; i++) {
      const c = this.add.image(
        Phaser.Math.Between(-60, GAME_W + 60),
        initial ? Phaser.Math.Between(0, GAME_H) : -120,
        'cloud' + Phaser.Math.Between(0, 2),
      ).setDepth(10).setAlpha(0.8).setScale(Phaser.Math.FloatBetween(0.8, 1.6));
      c.setData('speed', Phaser.Math.Between(220, 320));
      this.cloudList.push(c);
    }
  }
  private cloudList: Phaser.GameObjects.Image[] = [];

  private fireBullet() {
    const b = this.bullets.get(this.ship.x, this.ship.y - 90) as Phaser.GameObjects.Image | null;
    if (!b) return;
    b.setActive(true).setVisible(true).setDepth(4).setPosition(this.ship.x + Phaser.Math.Between(-4, 4), this.ship.y - 90);
  }

  private dropBomb() {
    const bomb = this.add.image(this.ship.x, this.ship.y, 'bombSprite').setDepth(3).setScale(1.6);
    this.tweens.add({
      targets: bomb, scale: 0.5, y: '+=60', alpha: 0.9, duration: 650, ease: 'Quad.in',
      onComplete: () => {
        const x = bomb.x, y = bomb.y; bomb.destroy();
        const ring = this.add.circle(x, y, 10, 0xffa63a, 0.9).setDepth(3);
        this.tweens.add({ targets: ring, scale: 7, alpha: 0, duration: 450, ease: 'Cubic.out', onComplete: () => ring.destroy() });
        this.cameras.main.shake(120, 0.004);
      },
    });
  }

  update(time: number, delta: number) {
    this.inp.shipPos = { x: this.ship.x, y: this.ship.y };
    const s = this.inp.read();
    if (s.pausePressed) this.setPaused(!this.paused);
    this.updateHud(s.device);
    if (this.paused) return;
    const dt = delta / 1000;

    // inertial steering
    const k = Math.min(1, dt * INERTIA);
    this.vel.x += (s.move.x * MAX_SPEED - this.vel.x) * k;
    this.vel.y += (s.move.y * MAX_SPEED - this.vel.y) * k;
    this.ship.x = Phaser.Math.Clamp(this.ship.x + this.vel.x * dt, MARGIN_X, GAME_W - MARGIN_X);
    this.ship.y = Phaser.Math.Clamp(this.ship.y + this.vel.y * dt, 110, GAME_H - 110);
    this.ship.setAngle(this.vel.x * 0.05);
    this.shadow.setPosition(this.ship.x + 16, this.ship.y + 24).setAngle(this.ship.angle);

    // scroll (faster when pushing forward)
    const scroll = SCROLL_SPEED * (1 - this.vel.y / (MAX_SPEED * 2.2));
    this.bg.tilePositionY -= scroll * dt;

    // clouds
    for (let i = this.cloudList.length - 1; i >= 0; i--) {
      const c = this.cloudList[i];
      c.y += (c.getData('speed') as number) * dt;
      if (c.y > GAME_H + 140) { c.destroy(); this.cloudList.splice(i, 1); }
    }
    if (time > this.nextCloud) { this.spawnCloud(); this.nextCloud = time + Phaser.Math.Between(900, 2200); }

    // weapons
    if (s.fire && time > this.nextFire) { this.fireBullet(); this.nextFire = time + FIRE_INTERVAL; }
    if (s.bomb && time > this.nextBomb) { this.dropBomb(); this.nextBomb = time + BOMB_COOLDOWN; }
    this.bullets.getChildren().forEach((o) => {
      const b = o as Phaser.GameObjects.Image;
      if (!b.active) return;
      b.y -= 720 * dt;
      if (b.y < -30) { this.bullets.killAndHide(b); b.setActive(false); }
    });
  }

  private updateHud(device: string) {
    const touch = device === 'touch';
    this.hint.setText(touch ? t('hintTouch') : device === 'mouse' ? t('hintMouse') : t('hintKeyboard'));
    this.btnFire.setVisible(touch);
    this.btnBomb.setVisible(touch);
    this.autoTxt.setVisible(touch).setText(`${t('autofire')}: ${this.inp.autoFire ? t('on') : t('off')}`);
    this.fps.setText(`${Math.round(this.game.loop.actualFps)} fps`);
  }
}
