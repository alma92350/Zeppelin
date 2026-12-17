import Phaser from 'phaser';
import { airshipById } from '../data/airships';
import { LIVERIES } from '../data/upgrades';
import { mk, shade, type G } from './draw';

type Liv = (typeof LIVERIES)[number];

/** Procedural, livery-aware airship sprites (facing up). Cached per (ship, livery). */
export function shipTexKey(shipId: string, livery: string) { return `ship_${shipId}_${livery}`; }
export function shadowKey(shipId: string) { return `shadow_${shipId}`; }

export function ensureShipTextures(scene: Phaser.Scene, shipId: string, liveryId: string) {
  const def = airshipById(shipId);
  const liv = LIVERIES.find((l) => l.id === liveryId) ?? LIVERIES[0];
  const { w, h } = def.tex;
  mk(scene, shipTexKey(shipId, liv.id), w, h, (g) => drawShip(g, def.gen, w, h, liv));
  mk(scene, shadowKey(shipId), w, h, (g) => {
    g.fillStyle(0x000000, 0.28);
    for (const b of def.body) g.fillCircle(w / 2 + b.x, h / 2 + b.y, b.r * 0.95);
    if (def.gen >= 1 && def.gen <= 3) g.fillEllipse(w / 2, h / 2, w * 0.7, h * 0.8);
  });
}

function envelope(g: G, cx: number, cy: number, rw: number, rh: number, liv: Liv, bands = 3) {
  g.fillStyle(liv.env).fillEllipse(cx, cy, rw * 2, rh * 2);
  g.fillStyle(liv.hi).fillEllipse(cx - rw * 0.28, cy - rh * 0.05, rw * 0.7, rh * 1.7);
  if ((liv as { stripe?: number }).stripe) {
    g.fillStyle((liv as { stripe?: number }).stripe!, 0.9).fillRect(cx - 4, cy - rh * 0.9, 8, rh * 1.8);
  }
  g.lineStyle(3, shade(liv.accent, -0.3), 0.95).strokeEllipse(cx, cy, rw * 2, rh * 2);
  g.lineStyle(3, liv.accent, 0.9);
  for (let i = 1; i <= bands; i++) {
    const f = i / (bands + 1); const y = cy - rh + f * rh * 2; const half = rw * Math.sqrt(1 - Math.pow((f - 0.5) * 2, 2));
    g.lineBetween(cx - half, y, cx + half, y);
  }
}
function fins(g: G, cx: number, yBase: number, span: number, len: number, liv: Liv) {
  g.fillStyle(shade(liv.accent, -0.1));
  g.fillTriangle(cx, yBase, cx - span, yBase + len, cx - 6, yBase - len * 0.5);
  g.fillTriangle(cx, yBase, cx + span, yBase + len, cx + 6, yBase - len * 0.5);
  g.fillStyle(liv.accent).fillTriangle(cx - 4, yBase - len * 0.6, cx + 4, yBase - len * 0.6, cx, yBase + len);
}
function pod(g: G, x: number, y: number, s = 1) {
  g.fillStyle(0x4a4a4a).fillRoundedRect(x - 4 * s, y - 8 * s, 8 * s, 18 * s, 3);
  g.fillStyle(0xdddddd, 0.9).fillCircle(x, y - 9 * s, 5 * s);
  g.fillStyle(0x222222).fillCircle(x, y - 9 * s, 1.6 * s);
}
function gondola(g: G, x: number, y: number, len: number) {
  g.fillStyle(0x6b4a2b).fillRoundedRect(x - 8, y, 16, len, 5);
  g.fillStyle(0x9ad7ff, 0.9).fillRect(x - 5, y + 3, 10, 6);
}

function drawShip(g: G, gen: number, w: number, h: number, liv: Liv) {
  const cx = w / 2, cy = h / 2;
  switch (gen) {
    case 0: { // Montgolfière
      const R = 36;
      g.lineStyle(2, 0x5a3b1c).lineBetween(cx - 12, cy + 22, cx - 26, cy + 4).lineBetween(cx + 12, cy + 22, cx + 26, cy + 4);
      g.fillStyle(0x8b5a2b).fillRoundedRect(cx - 12, cy + 22, 24, 22, 4);
      g.fillStyle(0xc99a4b).fillRect(cx - 12, cy + 28, 24, 4);
      // sectors
      const n = 8;
      for (let i = 0; i < n; i++) {
        g.fillStyle(i % 2 ? liv.env : liv.accent).slice(cx, cy - 20, R, (i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2, false).fillPath();
      }
      g.fillStyle(0xffffff, 0.2).fillEllipse(cx - 12, cy - 32, 20, 12);
      g.lineStyle(3, shade(liv.accent, -0.4)).strokeCircle(cx, cy - 20, R);
      break;
    }
    case 1: { // blimp
      fins(g, cx, h - 30, 26, 22, liv);
      envelope(g, cx, cy - 6, 24, 62, liv, 2);
      gondola(g, cx, cy + 10, 22);
      pod(g, cx - 28, cy + 8, 0.8); pod(g, cx + 28, cy + 8, 0.8);
      break;
    }
    case 2: { // zeppelin
      fins(g, cx, h - 40, 38, 32, liv);
      envelope(g, cx, cy - 6, 32, 84, liv, 4);
      gondola(g, cx, cy + 16, 34);
      pod(g, cx - 40, cy - 2); pod(g, cx + 40, cy - 2); pod(g, cx - 38, cy + 34, 0.9); pod(g, cx + 38, cy + 34, 0.9);
      g.lineStyle(2, 0x555555).lineBetween(cx - 32, cy, cx - 40, cy - 2).lineBetween(cx + 32, cy, cx + 40, cy - 2);
      break;
    }
    case 3: { // steampunk
      // sails
      g.fillStyle(0xf2e2b8, 0.95).fillTriangle(cx - 56, cy - 10, cx - 30, cy - 40, cx - 30, cy + 30);
      g.fillStyle(0xf2e2b8, 0.95).fillTriangle(cx + 56, cy - 10, cx + 30, cy - 40, cx + 30, cy + 30);
      g.lineStyle(2, 0x6b4a2b).strokeTriangle(cx - 56, cy - 10, cx - 30, cy - 40, cx - 30, cy + 30).strokeTriangle(cx + 56, cy - 10, cx + 30, cy - 40, cx + 30, cy + 30);
      fins(g, cx, h - 34, 34, 30, liv);
      envelope(g, cx, cy - 6, 36, 88, liv, 5);
      // rivet plates
      g.fillStyle(0x6b4a2b, 0.6);
      for (let y = -60; y <= 60; y += 20) { g.fillCircle(cx - 22, cy + y, 2); g.fillCircle(cx + 22, cy + y, 2); }
      gondola(g, cx, cy + 22, 40);
      g.fillStyle(0x3a2a1a).fillRect(cx - 3, cy - 20, 6, 14); // chimney
      g.fillStyle(0xbbbbbb, 0.7).fillCircle(cx, cy - 24, 5);
      g.fillStyle(0xc99a4b).fillCircle(cx - 52, cy + 18, 9).fillCircle(cx + 52, cy + 18, 9);
      g.lineStyle(2, 0x6b4a2b).strokeCircle(cx - 52, cy + 18, 9).strokeCircle(cx + 52, cy + 18, 9);
      break;
    }
    case 4: { // catamaran
      g.fillStyle(0x6b4a2b).fillRoundedRect(cx - 46, cy - 12, 92, 40, 6);
      g.fillStyle(0xc99a4b).fillRect(cx - 40, cy - 6, 80, 5).fillRect(cx - 40, cy + 14, 80, 5);
      for (const sx of [-1, 1]) {
        fins(g, cx + sx * 40, h - 30, 22, 22, liv);
        envelope(g, cx + sx * 40, cy - 4, 28, 86, liv, 4);
        pod(g, cx + sx * 40 + sx * 26, cy + 8, 0.9);
      }
      g.fillStyle(0xe8d9ae).fillRoundedRect(cx - 14, cy - 6, 28, 26, 4);
      g.fillStyle(0x9ad7ff).fillRect(cx - 9, cy - 2, 18, 6);
      break;
    }
    case 5: { // carrier
      g.fillStyle(shade(liv.accent, -0.15));
      g.fillTriangle(cx, h - 50, cx - 52, h - 4, cx - 8, h - 90);
      g.fillTriangle(cx, h - 50, cx + 52, h - 4, cx + 8, h - 90);
      envelope(g, cx, cy - 6, 62, 112, liv, 6);
      g.fillStyle(0x4b4b55).fillRoundedRect(cx - 34, cy - 70, 68, 120, 6); // flight deck
      g.lineStyle(2, 0xffffff, 0.9).lineBetween(cx, cy - 64, cx, cy + 44);
      g.lineStyle(2, 0xffd23f, 0.9).strokeRect(cx - 20, cy - 40, 40, 26);
      g.fillStyle(0xe8d9ae).fillRoundedRect(cx + 20, cy + 6, 12, 28, 3); // tower
      for (const [px, py] of [[-70, -30], [70, -30], [-70, 40], [70, 40]]) pod(g, cx + px, cy + py, 1.1);
      g.fillStyle(0x66e0ff).fillCircle(cx - 12, cy + 24, 4).fillCircle(cx - 4, cy + 24, 4);
      break;
    }
    default: { // solar frigate
      fins(g, cx, h - 40, 30, 34, liv);
      envelope(g, cx, cy - 6, 36, 104, liv, 6);
      g.fillStyle(0x1f3b78, 0.95).fillEllipse(cx, cy - 10, 44, 150);
      g.lineStyle(1, 0x7fb7ff, 0.8);
      for (let y = -64; y <= 64; y += 14) g.lineBetween(cx - 20, cy - 10 + y, cx + 20, cy - 10 + y);
      g.lineBetween(cx, cy - 80, cx, cy + 60);
      gondola(g, cx, cy + 36, 38);
      g.fillStyle(0x66e0ff).fillCircle(cx - 22, cy + 70, 6).fillCircle(cx + 22, cy + 70, 6);
      g.fillStyle(0x66e0ff, 0.25).fillCircle(cx - 22, cy + 70, 11).fillCircle(cx + 22, cy + 70, 11);
      g.fillStyle(0x4a4a4a).fillRoundedRect(cx - 50, cy - 16, 8, 22, 3).fillRoundedRect(cx + 42, cy - 16, 8, 22, 3);
      break;
    }
  }
}
