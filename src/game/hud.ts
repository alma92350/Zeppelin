import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../core/constants';
import { KINDS } from '../data/entities';
import { t, tt } from '../i18n';
import { settings } from '../systems/settings';
import type { Action } from '../systems/bindings';
import { keyLabel, getBindings } from '../systems/bindings';
import type { InputState } from '../systems/input';
import type { MissionScene } from './MissionScene';
import { evalObjective } from './runner';

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const stroke = { stroke: '#0b2a4a', strokeThickness: 4 };

export class Hud {
  private root: Phaser.GameObjects.Container;
  private g: Phaser.GameObjects.Graphics;
  private txt: Record<string, Phaser.GameObjects.Text> = {};
  private objTxt: Phaser.GameObjects.Text[] = [];
  private toastBox: Phaser.GameObjects.Container;
  private toastBg: Phaser.GameObjects.Rectangle; private toastTx: Phaser.GameObjects.Text; private toastWho: Phaser.GameObjects.Text;
  private toastT = 0;
  private buttons: { c: Phaser.GameObjects.Container; act: Action; label: Phaser.GameObjects.Text }[] = [];
  private warns: Phaser.GameObjects.Image[] = [];
  private vignette: Phaser.GameObjects.Rectangle;
  private hint: Phaser.GameObjects.Text;
  private bossBar = { name: '', pct: 0, show: false };
  private t = 0;

  constructor(private s: MissionScene) {
    const sc = settings.hudScale;
    this.root = s.add.container(0, 0).setDepth(50);
    this.g = s.add.graphics(); this.root.add(this.g);
    const mk = (k: string, x: number, y: number, size = 14, ox = 0, oy = 0) => { const tx = s.add.text(x, y, '', { fontFamily: FONT, fontSize: `${size}px`, color: '#fff', ...stroke }).setOrigin(ox, oy); this.txt[k] = tx; this.root.add(tx); return tx; };
    mk('hull', 10, 8, 11); mk('fuel', 10, 24, 11); mk('gas', 10, 40, 11); mk('ammo', 10, 56, 11);
    mk('stars', GAME_W - 10, 8, 20, 1, 0); mk('alt', GAME_W - 10, 34, 13, 1, 0); mk('wpn', GAME_W - 10, 52, 13, 1, 0); mk('pay', GAME_W - 10, 70, 13, 1, 0); mk('spc', GAME_W - 10, 88, 13, 1, 0);
    mk('prog', GAME_W / 2, 6, 11, 0.5, 0);
    for (let i = 0; i < 5; i++) { const o = s.add.text(10, 82 + i * 17, '', { fontFamily: FONT, fontSize: '13px', color: '#fff', ...stroke }); this.objTxt.push(o); this.root.add(o); }
    this.root.setScale(sc);

    this.toastBg = s.add.rectangle(0, 0, 440, 62, 0x0b2a4a, 0.85).setStrokeStyle(2, 0xffe9a8);
    this.toastWho = s.add.text(-200, -22, '', { fontFamily: FONT, fontSize: '12px', color: '#ffe9a8', fontStyle: 'bold' });
    this.toastTx = s.add.text(-200, -6, '', { fontFamily: FONT, fontSize: '15px', color: '#fff', wordWrap: { width: 410 } });
    this.toastBox = s.add.container(GAME_W / 2, 150, [this.toastBg, this.toastWho, this.toastTx]).setDepth(51).setVisible(false);

    this.vignette = s.add.rectangle(0, 0, GAME_W, GAME_H, 0xff0000, 0).setOrigin(0).setDepth(45);
    this.hint = s.add.text(GAME_W / 2, GAME_H - 24, '', { fontFamily: FONT, fontSize: '14px', color: '#fff', align: 'center', wordWrap: { width: GAME_W - 30 }, ...stroke }).setOrigin(0.5, 1).setDepth(50);
    for (let i = 0; i < 6; i++) this.warns.push(s.add.image(0, 0, 'warn').setDepth(49).setVisible(false).setScale(0.8));

    // touch buttons (positions mirrored for left-handed play)
    const mx = (x: number) => (settings.leftHanded ? GAME_W - x : x);
    const add = (x: number, y: number, label: string, act: Action, scale: number) => {
      const img = s.add.image(0, 0, 'btn').setScale(scale);
      const lab = s.add.text(0, 0, label, { fontFamily: FONT, fontSize: `${Math.round(17 * scale)}px`, color: '#ffe9a8', fontStyle: 'bold' }).setOrigin(0.5);
      const c = s.add.container(mx(x), y, [img, lab]).setDepth(55).setAlpha(0.78).setVisible(false);
      img.setInteractive();
      const on = () => { s.inp.virtual.add(act); c.setAlpha(1); };
      const off = () => { s.inp.virtual.delete(act); c.setAlpha(0.78); };
      img.on('pointerdown', on).on('pointerup', off).on('pointerout', off).on('pointerupoutside', off);
      this.buttons.push({ c, act, label: lab });
    };
    add(GAME_W - 78, GAME_H - 150, t('fire'), 'fire', 1.2);
    add(GAME_W - 190, GAME_H - 98, t('bomb'), 'bomb', 0.85);
    add(GAME_W - 58, GAME_H - 270, t('alt'), 'altUp', 0.6);
    add(GAME_W - 150, GAME_H - 215, t('spc'), 'special', 0.6);
    add(58, GAME_H - 190, t('wpn'), 'weaponNext', 0.6);
    add(58, GAME_H - 110, t('pay'), 'payload', 0.6);
    add(GAME_W - 270, GAME_H - 150, t('board'), 'board', 0.75);
  }

  toast(who: string, text: string) {
    if (!text) return;
    this.toastWho.setText(who ? who.toUpperCase() : ''); this.toastTx.setText(text);
    this.toastTx.y = who ? -6 : -14; this.toastBox.setVisible(true).setAlpha(1); this.toastT = 4.5;
  }
  setBoss(name: string, pct: number, show: boolean) { this.bossBar = { name, pct, show }; }

  update(dt: number, inp: InputState) {
    this.t += dt; const s = this.s; const sh = s.ship; const g = this.g; g.clear();
    const touch = inp.device === 'touch';
    // bars
    const bar = (y: number, pct: number, col: number, label: string) => {
      g.fillStyle(0x0b2a4a, 0.7).fillRoundedRect(58, y + 2, 112, 9, 4);
      g.fillStyle(col, 1).fillRoundedRect(59, y + 3, Math.max(0, 110 * Phaser.Math.Clamp(pct, 0, 1)), 7, 3);
      this.txt[label].setText({ hull: t('hull'), fuel: t('fuelL'), gas: t('gasL') }[label] ?? '');
    };
    const hp = sh.hull / sh.stats.maxHull;
    bar(8, hp, hp < 0.3 ? 0xff4a3a : 0xe8503a, 'hull');
    bar(24, sh.fuel / sh.stats.maxFuel, sh.fuel / sh.stats.maxFuel < 0.2 ? 0xffd23f : 0x2bb673, 'fuel');
    bar(40, sh.gas / sh.stats.maxGas, 0x5cb8f2, 'gas');
    const w = sh.weapon; const am = w === 'guns' ? sh.ammo.guns / sh.stats.ammo.guns : w === 'flak' ? sh.ammo.flak / sh.stats.ammo.flak : sh.ammo.missiles / sh.stats.ammo.missiles;
    bar(56, am, 0xffa63a, 'ammo'); this.txt.ammo.setText(t('ammoL'));
    // progress
    const m = s.mission; if (!m.endless) {
      const pr = Phaser.Math.Clamp(s.distance / m.length, 0, 1);
      g.fillStyle(0x0b2a4a, 0.7).fillRoundedRect(GAME_W / 2 - 90, 6, 180, 8, 4); g.fillStyle(0xffe9a8, 1).fillRoundedRect(GAME_W / 2 - 89, 7, 178 * pr, 6, 3);
      g.fillStyle(0xffffff, 1).fillCircle(GAME_W / 2 - 89 + 178 * pr, 10, 5);
      this.txt.prog.setText('');
    } else this.txt.prog.setText(`${Math.round(s.distance / 10)} m`).setY(4);
    // stars + multiplier
    const mult = s.multiplier();
    this.txt.stars.setText(`⭐ ${s.mstate.stars}${mult > 1 ? `  ×${mult.toFixed(2).replace(/0$/, '')}` : ''}`);
    this.txt.alt.setText(`${t('alt')}: ${sh.layer === 'high' ? '▲ ' + t('high') : '▼ ' + t('low')}`);
    this.txt.wpn.setText(`🔫 ${t('weapon_' + w)}${stackAmmo(sh, w)}`);
    this.txt.pay.setText(`${sh.payload === 'bomb' ? '💣' : sh.payload === 'supply' ? '📦' : '💧'} ${t('pay_' + sh.payload)} ${sh.payload === 'bomb' ? sh.ammo.bombs : sh.payload === 'supply' ? sh.supplies : sh.water}${sh.cargo ? `   🧍${sh.cargo}/${sh.stats.cargo}` : ''}`);
    const sp = sh.stats.special;
    this.txt.spc.setText(sp ? `${sh.shieldCd > 0 ? '⏳' : '✓'} ${t('special_' + sp)}${sh.shieldCd > 0 ? ' ' + Math.ceil(sh.shieldCd) : ''}` : '');
    // objectives
    const objs = m.objectives.filter((o) => o.type !== 'noCivilian');
    this.objTxt.forEach((tx, i) => {
      const o = objs[i]; if (!o) { tx.setText(''); return; }
      const p = evalObjective(o, s);
      const prog = o.type === 'reach' ? '' : o.type === 'protect' ? '' : ` ${p.cur}/${p.target}`;
      tx.setText(`${p.done ? '✔' : '▫'} ${tt(o.label)}${prog}`).setColor(p.done ? '#9dffb8' : '#ffffff');
    });
    // warnings (radar)
    let wi = 0; const range = 120 + sh.stats.radar * 90;
    for (const e of s.ents) {
      if (wi >= this.warns.length) break;
      if (e.dead || e.def.faction !== 'foe' || e.def.ground || e.y > 0 || e.y < -range) continue;
      const wn = this.warns[wi++]; wn.setVisible(true).setPosition(Phaser.Math.Clamp(e.x, 20, GAME_W - 20), 26 + 70 * (1 - Math.abs(e.y) / range)).setAlpha(0.5 + 0.5 * Math.sin(this.t * 14));
    }
    for (; wi < this.warns.length; wi++) this.warns[wi].setVisible(false);
    // friend health bars (liner / tanker)
    for (const e of s.ents) if (!e.dead && (e.kind === 'liner' || e.kind === 'tanker')) {
      const w = 90, x = e.x - w / 2, y = e.y - e.def.r - 14;
      g.fillStyle(0x0b2a4a, 0.75).fillRoundedRect(x, y, w, 8, 3); g.fillStyle(e.hp / e.maxHp < 0.35 ? 0xff4a3a : 0x2b9eff, 1).fillRoundedRect(x + 1, y + 1, (w - 2) * Math.max(0, e.hp / e.maxHp), 6, 2);
    }
    // low health vignette
    const low = hp < 0.25 && !s.ended;
    this.vignette.setAlpha(low ? (settings.flashLimiter || settings.reduceMotion ? 0.14 : 0.1 + 0.08 * Math.sin(this.t * 6)) : 0);
    // boss
    if (this.bossBar.show) {
      g.fillStyle(0x0b2a4a, 0.85).fillRoundedRect(GAME_W / 2 - 150, 122, 300, 12, 5);
      g.fillStyle(0xd23a3a, 1).fillRoundedRect(GAME_W / 2 - 148, 124, 296 * this.bossBar.pct, 8, 4);
    }
    // toast
    if (this.toastT > 0) { this.toastT -= dt; if (this.toastT <= 0.5) this.toastBox.setAlpha(this.toastT / 0.5); if (this.toastT <= 0) this.toastBox.setVisible(false); }
    // buttons / hints
    const showBtn = touch;
    this.buttons.forEach((b) => {
      let vis = showBtn;
      if (b.act === 'payload' && sh.payloads.length < 2) vis = false;
      if (b.act === 'weaponNext' && sh.stats.weapons.length < 2) vis = false;
      if (b.act === 'special' && !sh.stats.special) vis = false;
      if (b.act === 'board' && !s.boardTarget) vis = false;
      if (b.act === 'altUp') { b.label.setText(sh.altTarget === 1 ? '▼' : '▲'); }
      b.c.setVisible(vis);
    });
    // alt button: toggles
    const altBtn = this.buttons.find((b) => b.act === 'altUp');
    if (altBtn) { if (s.inp.virtual.has('altUp') && sh.altTarget === 1) { s.inp.virtual.delete('altUp'); s.inp.virtual.add('altDown'); } else if (!s.inp.virtual.has('altUp')) s.inp.virtual.delete('altDown'); }
    if (this.t < 7) {
      this.hint.setVisible(true).setAlpha(this.t > 5.5 ? (7 - this.t) / 1.5 : 1);
      this.hint.setText(inp.device === 'touch' ? t('hintTouch') : inp.device === 'mouse' ? t('hintMouse') : inp.device === 'gamepad' ? t('hintPad') : t('hintKeyboard'));
    } else this.hint.setVisible(false);
    void KINDS; void keyLabel; void getBindings;
  }
}
function stackAmmo(sh: MissionScene['ship'], w: string) { return w === 'flak' ? ` ${Math.floor(sh.ammo.flak)}` : w === 'missiles' ? ` ${Math.floor(sh.ammo.missiles)}` : ''; }
