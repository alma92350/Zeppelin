import Phaser from 'phaser';
import { mk, polygonBlob, star, type G } from './draw';

/** Boss sprites face DOWN (toward the player). */
export function makeBossTextures(scene: Phaser.Scene) {
  mk(scene, 'boss_baron', 320, 240, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    g.fillStyle(0x6b2a2a).fillTriangle(cx - 130, cy - 70, cx - 90, cy - 10, cx - 140, cy + 10).fillTriangle(cx + 130, cy - 70, cx + 90, cy - 10, cx + 140, cy + 10);
    g.fillStyle(0x56606e).fillEllipse(cx, cy, 270, 150); g.fillStyle(0x7d8794).fillEllipse(cx - 20, cy - 12, 200, 90);
    g.lineStyle(5, 0x2b323c).strokeEllipse(cx, cy, 270, 150);
    g.lineStyle(4, 0xc4382f); for (const f of [-80, -30, 30, 80]) g.lineBetween(cx + f, cy - 60 * Math.sqrt(1 - Math.pow(f / 135, 2)), cx + f, cy + 60 * Math.sqrt(1 - Math.pow(f / 135, 2)));
    g.fillStyle(0x2b323c); for (let i = -4; i <= 4; i++) g.fillCircle(cx + i * 28, cy - 4, 3);
    for (const x of [-80, 0, 80]) { g.fillStyle(0x333a44).fillCircle(cx + x, cy + 52, 20); g.fillStyle(0xd23a3a).fillCircle(cx + x, cy + 52, 9); g.fillStyle(0x222).fillRect(cx + x - 3, cy + 56, 6, 24); }
    g.fillStyle(0xe8d9ae).fillRoundedRect(cx - 28, cy - 26, 56, 34, 6); g.fillStyle(0xd23a3a).fillRect(cx - 4, cy - 26, 8, 34);
    for (const x of [-150, 150]) { g.fillStyle(0x444).fillRoundedRect(cx + x - 8, cy - 30, 16, 60, 5); g.fillStyle(0xdddddd, 0.85).fillCircle(cx + x, cy + 32, 10); }
    g.fillStyle(0xffd23f).fillTriangle(cx - 12, cy + 80, cx + 12, cy + 80, cx, cy + 108);
  });
  mk(scene, 'boss_eagle', 340, 240, (g, w, h) => {
    const cx = w / 2, cy = h / 2 - 10;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const a = -0.15 + i * 0.12; const len = 160 - i * 8;
        g.fillStyle(i % 2 ? 0xc99a4b : 0xb08030).fillTriangle(cx, cy - 20 + i * 4, cx + s * len, cy - 70 + i * 22, cx + s * (len - 26), cy - 40 + i * 22 + 26 * a);
      }
      g.lineStyle(3, 0x6b4a2b).lineBetween(cx, cy - 10, cx + s * 150, cy - 70);
    }
    g.fillStyle(0x7d8794).fillEllipse(cx, cy + 10, 70, 130); g.fillStyle(0xaeb8c2).fillEllipse(cx - 8, cy, 28, 100);
    g.fillStyle(0xf2e2b8).fillCircle(cx, cy + 66, 30); g.fillStyle(0xffd23f).fillTriangle(cx - 14, cy + 78, cx + 14, cy + 78, cx, cy + 112);
    g.fillStyle(0xd23a3a).fillCircle(cx - 12, cy + 62, 5).fillCircle(cx + 12, cy + 62, 5);
    g.fillStyle(0x444).fillRect(cx - 34, cy + 20, 12, 24).fillRect(cx + 22, cy + 20, 12, 24);
  });
  mk(scene, 'boss_leviathan', 340, 260, (g, w, h) => {
    const cx = w / 2, cy = h / 2 - 10;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.05 + i * 0.15) ; const dir = Math.cos(a), dy = Math.sin(a);
      g.lineStyle(18, 0x1f6b6b).beginPath().moveTo(cx, cy);
      for (let t = 0; t <= 1; t += 0.1) g.lineTo(cx + dir * t * 150 + Math.sin(t * 6 + i) * 18, cy + dy * t * 110 + 40 * t);
      g.strokePath();
      g.lineStyle(8, 0x3fb8b8).beginPath().moveTo(cx, cy);
      for (let t = 0; t <= 1; t += 0.1) g.lineTo(cx + dir * t * 150 + Math.sin(t * 6 + i) * 18, cy + dy * t * 110 + 40 * t);
      g.strokePath();
    }
    g.fillStyle(0x1f4f5b).fillCircle(cx, cy, 78); g.fillStyle(0x2f8f96).fillCircle(cx - 8, cy - 8, 62); g.fillStyle(0x6fe0d8, 0.5).fillCircle(cx - 22, cy - 22, 26);
    g.fillStyle(0xffe97a).fillCircle(cx - 26, cy + 18, 14).fillCircle(cx + 26, cy + 18, 14); g.fillStyle(0x111).fillCircle(cx - 26, cy + 18, 6).fillCircle(cx + 26, cy + 18, 6);
    g.lineStyle(4, 0xd23a3a).beginPath().arc(cx, cy + 48, 22, 0.2, Math.PI - 0.2).strokePath();
  });
  mk(scene, 'boss_condor', 360, 250, (g, w, h) => {
    const cx = w / 2, cy = h / 2 - 10;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 8; i++) g.fillStyle(i % 2 ? 0x1b1e26 : 0x2a2f3a).fillTriangle(cx, cy - 20 + i * 3, cx + s * (172 - i * 4), cy - 80 + i * 24, cx + s * (150 - i * 4), cy - 44 + i * 24);
      g.fillStyle(0xffffff).fillTriangle(cx + s * 70, cy - 40, cx + s * 120, cy - 18, cx + s * 100, cy + 4);
    }
    g.fillStyle(0x20242c).fillEllipse(cx, cy + 10, 76, 140); g.fillStyle(0xffffff).fillCircle(cx, cy + 50, 34);
    g.fillStyle(0xd23a3a).fillCircle(cx, cy + 66, 24); g.fillStyle(0xffb020).fillTriangle(cx - 12, cy + 74, cx + 12, cy + 74, cx, cy + 108); g.fillStyle(0x222).fillTriangle(cx - 4, cy + 100, cx + 4, cy + 100, cx, cy + 112);
    g.fillStyle(0x111).fillCircle(cx - 10, cy + 62, 4).fillCircle(cx + 10, cy + 62, 4);
    g.fillStyle(0xd9822b).fillCircle(cx - 26, cy - 10, 10).fillCircle(cx + 26, cy - 10, 10); g.fillStyle(0x222).fillRect(cx - 28, cy - 6, 4, 18).fillRect(cx + 24, cy - 6, 4, 18);
  });
  mk(scene, 'boss_train', 300, 280, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    for (const s of [-1, 1]) { g.fillStyle(0x6b4a2b).fillTriangle(cx + s * 20, cy - 40, cx + s * 130, cy - 10, cx + s * 20, cy + 20); g.fillStyle(0x444).fillCircle(cx + s * 118, cy - 6, 11); g.fillStyle(0xddd, 0.8).fillCircle(cx + s * 118, cy - 6, 15); }
    g.fillStyle(0x4a8fd8).fillEllipse(cx, cy - 30, 120, 190); g.fillStyle(0x9fd3ff, 0.7).fillEllipse(cx - 20, cy - 46, 40, 120); g.lineStyle(4, 0x1f5f8b).strokeEllipse(cx, cy - 30, 120, 190);
    g.fillStyle(0x222).fillRoundedRect(cx - 40, cy + 10, 80, 120, 10); g.fillStyle(0xc4382f).fillRect(cx - 40, cy + 40, 80, 24); g.fillStyle(0xffd23f).fillRect(cx - 40, cy + 66, 80, 6);
    g.fillStyle(0x111).fillCircle(cx, cy + 36, 20); g.fillStyle(0xbbb, 0.8).fillCircle(cx, cy + 36, 10);
    g.fillStyle(0xffe97a).fillCircle(cx - 22, cy + 128, 8).fillCircle(cx + 22, cy + 128, 8);
    g.fillStyle(0xd23a3a).fillCircle(cx, cy + 90, 12);
  });
  void polygonBlob; void star; void (null as unknown as G);
}
