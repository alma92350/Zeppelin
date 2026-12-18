import Phaser from 'phaser';
import { mk, polygonBlob, shade, star, wrap, type G } from './draw';

/** All entity art is procedural (placeholder-grade but colourful). Keys stay stable if replaced by an atlas. */
export function makeCommonTextures(scene: Phaser.Scene) {
  const S = scene;

  // ---------- planes (face UP) ----------
  const plane = (g: G, w: number, h: number, o: { body: number; wing: number; accent: number; kind: 'bi' | 'jet' | 'bomber' | 'ace' }) => {
    const cx = w / 2, cy = h / 2;
    if (o.kind === 'jet') {
      g.fillStyle(o.wing).fillTriangle(cx, cy - 22, cx - 30, cy + 18, cx + 30, cy + 18);
      g.fillStyle(o.accent).fillTriangle(cx, cy + 6, cx - 14, cy + 24, cx + 14, cy + 24);
      g.fillStyle(o.body).fillEllipse(cx, cy, 14, 52);
      g.fillStyle(0x9ad7ff).fillEllipse(cx, cy - 8, 8, 14);
      g.fillStyle(0xffa63a).fillCircle(cx, cy + 26, 4);
      return;
    }
    if (o.kind === 'bomber') {
      g.fillStyle(o.wing).fillRoundedRect(cx - 54, cy - 12, 108, 22, 6);
      g.fillStyle(o.accent).fillRect(cx - 54, cy - 12, 12, 22).fillRect(cx + 42, cy - 12, 12, 22);
      g.fillStyle(o.body).fillEllipse(cx, cy, 20, 78);
      g.fillStyle(o.wing).fillRoundedRect(cx - 22, cy + 28, 44, 10, 3);
      for (const x of [-38, -18, 18, 38]) { g.fillStyle(0x333333).fillRoundedRect(cx + x - 4, cy - 22, 8, 16, 2); g.fillStyle(0xdddddd, 0.8).fillCircle(cx + x, cy - 22, 5); }
      g.fillStyle(0x9ad7ff).fillEllipse(cx, cy - 22, 9, 12);
      return;
    }
    // biplane / ace
    g.fillStyle(shade(o.wing, -0.2)).fillRoundedRect(cx - 28, cy - 6, 56, 11, 3);
    g.fillStyle(o.wing).fillRoundedRect(cx - 28, cy - 14, 56, 11, 3);
    g.lineStyle(1.5, 0x333333).lineBetween(cx - 20, cy - 14, cx - 20, cy + 5).lineBetween(cx + 20, cy - 14, cx + 20, cy + 5);
    g.fillStyle(o.accent).fillRect(cx - 28, cy - 14, 6, 11).fillRect(cx + 22, cy - 14, 6, 11);
    g.fillStyle(o.body).fillEllipse(cx, cy, 13, 46);
    g.fillStyle(o.wing).fillRoundedRect(cx - 11, cy + 16, 22, 7, 2);
    g.fillStyle(o.accent).fillTriangle(cx, cy + 12, cx - 3, cy + 22, cx + 3, cy + 22);
    g.fillStyle(0x222222).fillCircle(cx, cy - 23, 4);
    g.lineStyle(2, 0xdddddd, 0.7).lineBetween(cx - 14, cy - 23, cx + 14, cy - 23);
    g.fillStyle(0xffe9b0).fillCircle(cx, cy - 2, 3.5);
  };
  mk(S, 'biplane', 70, 62, (g, w, h) => plane(g, w, h, { body: 0xc4382f, wing: 0xe85d3f, accent: 0xfff2c2, kind: 'bi' }));
  mk(S, 'ace', 70, 62, (g, w, h) => plane(g, w, h, { body: 0x222222, wing: 0xf2c21b, accent: 0x222222, kind: 'ace' }));
  mk(S, 'bandit', 70, 62, (g, w, h) => plane(g, w, h, { body: 0x8a4b1f, wing: 0xd9822b, accent: 0x3a2a1a, kind: 'bi' }));
  mk(S, 'desert', 70, 62, (g, w, h) => plane(g, w, h, { body: 0x7a6a3a, wing: 0xcdb36a, accent: 0x5a2f1a, kind: 'ace' }));
  mk(S, 'jet', 70, 70, (g, w, h) => plane(g, w, h, { body: 0x5b6b7d, wing: 0x8fa3b8, accent: 0xd23a3a, kind: 'jet' }));
  mk(S, 'bomber', 120, 100, (g, w, h) => plane(g, w, h, { body: 0x55603a, wing: 0x7d8a52, accent: 0xd23a3a, kind: 'bomber' }));
  mk(S, 'ally', 70, 62, (g, w, h) => plane(g, w, h, { body: 0x2b78c9, wing: 0x59b0f0, accent: 0xffffff, kind: 'bi' }));
  mk(S, 'allyjet', 70, 70, (g, w, h) => plane(g, w, h, { body: 0x2b78c9, wing: 0x8fd0ff, accent: 0xffffff, kind: 'jet' }));

  // ---------- armed blimps / airships ----------
  const airship = (g: G, w: number, h: number, env: number, hi: number, acc: number, o: { guns?: boolean; skull?: boolean; sails?: boolean } = {}) => {
    const cx = w / 2, cy = h / 2;
    g.fillStyle(acc).fillTriangle(cx, h - 30, cx - 24, h - 4, cx - 5, h - 44).fillTriangle(cx, h - 30, cx + 24, h - 4, cx + 5, h - 44);
    g.fillStyle(env).fillEllipse(cx, cy - 4, w * 0.62, h * 0.82);
    g.fillStyle(hi, 0.8).fillEllipse(cx - 8, cy - 8, w * 0.22, h * 0.66);
    g.lineStyle(3, shade(env, -0.5)).strokeEllipse(cx, cy - 4, w * 0.62, h * 0.82);
    g.fillStyle(0x3a2a1a).fillRoundedRect(cx - 7, cy + 10, 14, 26, 4);
    if (o.guns) { g.fillStyle(0x222222).fillCircle(cx - 20, cy + 6, 5).fillCircle(cx + 20, cy + 6, 5).fillRect(cx - 21, cy + 6, 2, 12).fillRect(cx + 19, cy + 6, 2, 12); }
    if (o.skull) { g.fillStyle(0xf4f4f4).fillCircle(cx, cy - 6, 11).fillRect(cx - 6, cy + 2, 12, 6); g.fillStyle(0x111111).fillCircle(cx - 4, cy - 8, 3).fillCircle(cx + 4, cy - 8, 3); }
  };
  mk(S, 'gunship', 90, 120, (g, w, h) => airship(g, w, h, 0x6b7a3a, 0x9cb065, 0x3b4a1c, { guns: true }));
  mk(S, 'pirate', 100, 150, (g, w, h) => airship(g, w, h, 0x34343f, 0x5a5a6c, 0xaa2222, { guns: true, skull: true }));
  mk(S, 'tanker', 110, 190, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    airship(g, w, h, 0x4aa3e0, 0xb7e3ff, 0x1f5f8b);
    g.fillStyle(0xffffff).fillRect(cx - 14, cy - 30, 28, 8).fillStyle(0xd23a3a).fillRect(cx - 14, cy - 22, 28, 6);
    g.fillStyle(0x1f5f8b).fillRoundedRect(cx - 5, h - 12, 10, 12, 3); // hose port
  });
  mk(S, 'liner', 130, 230, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    g.fillStyle(0xd9482b).fillTriangle(cx, h - 34, cx - 36, h - 4, cx - 5, h - 56).fillTriangle(cx, h - 34, cx + 36, h - 4, cx + 5, h - 56);
    g.fillStyle(0xf2e8d0).fillEllipse(cx, cy - 6, 84, h * 0.88);
    g.fillStyle(0xffffff, 0.7).fillEllipse(cx - 14, cy - 12, 26, h * 0.72);
    g.lineStyle(3, 0x2b4fb8).strokeEllipse(cx, cy - 6, 84, h * 0.88);
    g.fillStyle(0x2b4fb8).fillRect(cx - 42, cy - 4, 84, 8);
    g.fillStyle(0x9ad7ff).fillRoundedRect(cx - 14, cy + 26, 28, 54, 6);
    for (let i = 0; i < 5; i++) g.fillStyle(0xffffff).fillRect(cx - 10, cy + 31 + i * 10, 20, 5);
  });

  // ---------- balloons (hot-air) ----------
  const balloon = (g: G, w: number, h: number, c1: number, c2: number) => {
    const cx = w / 2, cy = h / 2 - 4; const R = 26;
    g.fillStyle(0x8b5a2b).fillRoundedRect(cx - 7, cy + 18, 14, 14, 3);
    for (let i = 0; i < 8; i++) g.fillStyle(i % 2 ? c1 : c2).slice(cx, cy, R, (i / 8) * Math.PI * 2, ((i + 1) / 8) * Math.PI * 2).fillPath();
    g.fillStyle(0xffffff, 0.22).fillEllipse(cx - 9, cy - 11, 16, 10);
    g.lineStyle(2, 0x222222, 0.5).strokeCircle(cx, cy, R);
  };
  const bal: [string, number, number][] = [['balloon0', 0xe8503a, 0xfff0c0], ['balloon1', 0x3a8ee8, 0xfff0c0], ['balloon2', 0x6bd16b, 0xfff17a], ['balloon3', 0xc95bd1, 0xffe0f0]];
  bal.forEach(([k, a, b]) => mk(S, k, 64, 72, (g, w, h) => balloon(g, w, h, a, b)));
  mk(S, 'wballoon', 36, 50, (g) => { g.fillStyle(0xffffff).fillCircle(18, 18, 14); g.fillStyle(0xd23a3a).fillCircle(18, 18, 5); g.lineStyle(2, 0x777777).lineBetween(18, 32, 18, 46); g.fillStyle(0xffd23f).fillRect(14, 40, 8, 8); });
  mk(S, 'stranded', 64, 72, (g, w, h) => { balloon(g, w, h, 0x999999, 0xcccccc); g.fillStyle(0xffffff, 0.7).fillCircle(32, 32, 26); g.lineStyle(3, 0xffd23f).strokeCircle(32, 32, 30); });

  // ---------- birds ----------
  const bird = (g: G, w: number, h: number, col: number, belly: number, span: number, flap: number) => {
    const cx = w / 2, cy = h / 2;
    for (const s of [-1, 1]) {
      g.fillStyle(col).fillTriangle(cx, cy - 4, cx + s * span, cy - 4 + flap, cx + s * span * 0.8, cy + 8 + flap);
      g.fillStyle(shade(col, -0.25)).fillTriangle(cx, cy - 2, cx + s * span * 0.55, cy + flap * 0.5, cx + s * span * 0.45, cy + 8 + flap * 0.5);
    }
    g.fillStyle(belly).fillEllipse(cx, cy + 2, 10, 20);
    g.fillStyle(col).fillCircle(cx, cy - 10, 5);
    g.fillStyle(0xffb020).fillTriangle(cx - 2, cy - 14, cx + 2, cy - 14, cx, cy - 20);
  };
  const species: [string, number, number, number][] = [['goose', 0x8a8f99, 0xf2f2f2, 22], ['gull', 0xf4f4f4, 0xffffff, 24], ['eagle', 0x6b4a2b, 0xf2e2b8, 36], ['condor', 0x20242c, 0xffffff, 46]];
  species.forEach(([k, c, b, sp]) => { mk(S, k + '0', 100, 60, (g, w, h) => bird(g, w, h, c, b, sp, -6)); mk(S, k + '1', 100, 60, (g, w, h) => bird(g, w, h, c, b, sp, 8)); });

  // ---------- ground units (decorated top-down) ----------
  mk(S, 'aa', 44, 44, (g) => { g.fillStyle(0x6b6b50).fillCircle(22, 22, 19); g.lineStyle(3, 0x4a4a38).strokeCircle(22, 22, 19); g.fillStyle(0x3a3a3a).fillCircle(22, 22, 8); g.fillRect(20, 2, 4, 20); g.fillStyle(0xd23a3a).fillCircle(22, 22, 3); });
  mk(S, 'battery', 70, 70, (g) => { g.fillStyle(0x59593f).fillRoundedRect(4, 4, 62, 62, 10); g.lineStyle(3, 0x3a3a28).strokeRoundedRect(4, 4, 62, 62, 10); for (const [x, y] of [[20, 20], [50, 20], [35, 48]]) { g.fillStyle(0x333333).fillCircle(x, y, 8); g.fillRect(x - 2, y - 18, 4, 16); } });
  mk(S, 'ship', 56, 130, (g) => { g.fillStyle(0x6e7a86).fillTriangle(28, 4, 6, 40, 50, 40).fillRect(6, 40, 44, 78).fillRoundedRect(6, 108, 44, 18, 5); g.fillStyle(0xc9d3dc).fillRect(12, 52, 32, 50); g.fillStyle(0x3a4650).fillCircle(28, 28, 8).fillRect(26, 6, 4, 22).fillRect(14, 60, 28, 14).fillCircle(28, 90, 7); g.fillStyle(0xffffff, 0.6).fillRect(10, 118, 36, 4); });
  mk(S, 'sub', 40, 110, (g) => { g.fillStyle(0x22303c).fillEllipse(20, 55, 36, 104); g.fillStyle(0x3b4f60).fillEllipse(16, 55, 10, 90); g.fillStyle(0x2b3d4b).fillRoundedRect(12, 42, 16, 26, 4); g.fillStyle(0xd23a3a).fillCircle(20, 50, 3); });
  mk(S, 'bridge', 200, 54, (g) => { g.fillStyle(0x7a6a55).fillRect(0, 12, 200, 30); g.fillStyle(0x4a4034).fillRect(0, 12, 200, 4).fillRect(0, 38, 200, 4); g.fillStyle(0x3a3226).fillRect(30, 6, 10, 42).fillRect(160, 6, 10, 42); g.lineStyle(2, 0xffe9b0, 0.8).lineBetween(0, 27, 200, 27); });
  mk(S, 'camp', 90, 80, (g) => { for (const [x, y, c] of [[24, 24, 0xc9b37a], [60, 30, 0xb59c60], [40, 58, 0xc9b37a]] as const) { g.fillStyle(c).fillTriangle(x, y - 16, x - 18, y + 14, x + 18, y + 14); g.lineStyle(2, 0x5a4a2a).strokeTriangle(x, y - 16, x - 18, y + 14, x + 18, y + 14); } g.fillStyle(0xd23a3a).fillRect(44, 4, 3, 14).fillRect(47, 4, 12, 7); });
  mk(S, 'radar', 54, 54, (g) => { g.fillStyle(0x58606a).fillCircle(27, 27, 24); g.fillStyle(0xaeb8c2).fillEllipse(27, 27, 40, 14); g.lineStyle(2, 0x333333).strokeCircle(27, 27, 24); g.fillStyle(0xd23a3a).fillCircle(27, 27, 4); });
  mk(S, 'train', 40, 150, (g) => { g.fillStyle(0x3a3a3a).fillRoundedRect(4, 4, 32, 60, 6); g.fillStyle(0xc4382f).fillRect(8, 12, 24, 20); g.fillStyle(0x222222).fillCircle(20, 22, 6); for (let i = 0; i < 2; i++) { g.fillStyle(0x7a5a3a).fillRoundedRect(6, 70 + i * 40, 28, 34, 3); g.fillStyle(0x4a3a24).fillRect(10, 76 + i * 40, 20, 22); } });
  mk(S, 'truck', 30, 52, (g) => { g.fillStyle(0x2b78c9).fillRoundedRect(3, 3, 24, 16, 3); g.fillStyle(0xf0f0f0).fillRoundedRect(3, 20, 24, 28, 3); g.fillStyle(0x9ad7ff).fillRect(7, 6, 16, 6); });
  mk(S, 'lighthouse', 60, 60, (g) => { g.fillStyle(0x8a8a82).fillCircle(30, 30, 26); g.fillStyle(0xf2f2f2).fillCircle(30, 30, 14); g.fillStyle(0xd23a3a).fillCircle(30, 30, 9); g.fillStyle(0xffe97a).fillCircle(30, 30, 4); });
  mk(S, 'hut', 60, 54, (g) => { g.fillStyle(0xe8dcc2).fillRoundedRect(4, 14, 50, 36, 3); g.fillStyle(0x9b5a3a).fillTriangle(0, 18, 58, 18, 29, 0); g.fillStyle(0x6b3a2a).fillRect(24, 34, 10, 16); });
  mk(S, 'village', 120, 100, (g) => { const h = (x: number, y: number, roof: number) => { g.fillStyle(0xf4ead5).fillRect(x, y, 28, 22); g.fillStyle(roof).fillTriangle(x - 3, y, x + 31, y, x + 14, y - 14); }; h(10, 24, 0xd9482b); h(60, 18, 0xb85c38); h(34, 58, 0xc4382f); h(80, 60, 0xd9482b); g.fillStyle(0x6bb86c).fillCircle(60, 52, 6).fillCircle(10, 70, 8); });
  mk(S, 'person', 20, 24, (g) => { g.fillStyle(0xffd23f).fillCircle(10, 5, 4); g.fillStyle(0xe8503a).fillRect(6, 9, 8, 10); g.lineStyle(2, 0xe8503a).lineBetween(6, 10, 1, 4).lineBetween(14, 10, 19, 4); });
  mk(S, 'safe', 150, 110, (g) => { g.fillStyle(0xf2f2f2).fillRoundedRect(4, 4, 142, 102, 12); g.lineStyle(5, 0x2bb673).strokeRoundedRect(4, 4, 142, 102, 12); g.fillStyle(0x2bb673).fillRect(40, 32, 12, 46).fillRect(98, 32, 12, 46).fillRect(40, 51, 70, 10); });
  mk(S, 'fire0', 64, 64, (g) => { g.fillStyle(0x3a2a1a, 0.5).fillCircle(32, 36, 28); g.fillStyle(0xe8503a).fillTriangle(32, 4, 8, 48, 56, 48); g.fillStyle(0xffa63a).fillTriangle(32, 16, 16, 48, 48, 48); g.fillStyle(0xffe97a).fillTriangle(32, 28, 24, 48, 40, 48); });
  mk(S, 'fire1', 64, 64, (g) => { g.fillStyle(0x3a2a1a, 0.5).fillCircle(32, 36, 28); g.fillStyle(0xe8503a).fillTriangle(24, 8, 6, 48, 52, 48); g.fillStyle(0xffa63a).fillTriangle(34, 14, 14, 48, 50, 48); g.fillStyle(0xffe97a).fillTriangle(30, 26, 22, 48, 40, 48); });
  mk(S, 'lake', 200, 150, (g) => { const r = new Phaser.Math.RandomDataGenerator(['lake']); polygonBlob(g, 100, 75, 70, r, 0x2f8fd8, 1, 11, 0.4); polygonBlob(g, 100, 75, 56, r, 0x5cb8f2, 0.8, 11, 0.4); });
  mk(S, 'poi', 90, 90, (g) => { g.lineStyle(4, 0xffd23f).strokeCircle(45, 45, 40); g.lineStyle(2, 0xffffff, 0.9).strokeCircle(45, 45, 30); g.fillStyle(0xffd23f).fillCircle(45, 45, 6); g.lineStyle(3, 0xffd23f).lineBetween(45, 2, 45, 14).lineBetween(45, 76, 45, 88).lineBetween(2, 45, 14, 45).lineBetween(76, 45, 88, 45); });
  mk(S, 'ring', 150, 40, (g) => { g.lineStyle(7, 0xffd23f).strokeEllipse(75, 20, 140, 28); g.lineStyle(3, 0xffffff, 0.8).strokeEllipse(75, 20, 120, 20); });
  mk(S, 'dropzone', 100, 100, (g) => { g.lineStyle(5, 0x2bb673).strokeCircle(50, 50, 44); g.lineStyle(3, 0xffffff, 0.9).strokeCircle(50, 50, 30); g.fillStyle(0x2bb673, 0.5).fillCircle(50, 50, 16); });
  mk(S, 'whale', 150, 90, (g) => { g.fillStyle(0xffd23f).fillEllipse(70, 45, 110, 44); g.fillTriangle(120, 45, 148, 20, 148, 70); g.fillStyle(0xffe97a).fillEllipse(60, 52, 70, 20); g.fillStyle(0x222222).fillCircle(32, 40, 3); });

  // ---------- hazards ----------
  mk(S, 'peak', 160, 160, (g) => { const c = 80; g.fillStyle(0x000000, 0.18).fillCircle(c + 8, c + 10, 68); g.fillStyle(0x7d7f88).fillCircle(c, c, 66); g.fillStyle(0x9a9ca6).fillCircle(c - 6, c - 6, 50); g.fillStyle(0xcfd2da).fillCircle(c - 10, c - 10, 34); g.fillStyle(0xffffff).fillCircle(c - 12, c - 12, 20); g.lineStyle(2, 0x5a5c66, 0.7).strokeCircle(c, c, 66).strokeCircle(c, c, 50); g.lineStyle(2, 0x5a5c66, 0.6).lineBetween(c + 4, c + 4, c + 40, c + 50).lineBetween(c + 4, c + 4, c - 30, c + 52); });
  mk(S, 'mesa', 170, 130, (g) => { const r = new Phaser.Math.RandomDataGenerator(['mesa']); g.fillStyle(0x000000, 0.18); polygonBlob(g, 92, 70, 60, r, 0x000000, 0.18, 10, 0.4); polygonBlob(g, 85, 62, 60, r, 0xb5532f, 1, 10, 0.4); polygonBlob(g, 82, 58, 46, r, 0xd9783f, 1, 10, 0.4); polygonBlob(g, 80, 56, 30, r, 0xe8a05a, 1, 9, 0.3); });
  mk(S, 'iceberg', 150, 130, (g) => { const r = new Phaser.Math.RandomDataGenerator(['ice']); polygonBlob(g, 80, 70, 56, r, 0x8fd0e8, 0.7, 9, 0.4); polygonBlob(g, 72, 60, 48, r, 0xe8f6ff, 1, 9, 0.4); polygonBlob(g, 68, 54, 28, r, 0xffffff, 1, 8, 0.3); });
  mk(S, 'island', 190, 150, (g) => { const r = new Phaser.Math.RandomDataGenerator(['isl']); polygonBlob(g, 95, 75, 78, r, 0xf2dc9b, 1, 12, 0.3); polygonBlob(g, 95, 75, 62, r, 0x6bb86c, 1, 12, 0.35); polygonBlob(g, 95, 75, 34, r, 0x4a9a52, 1, 10, 0.3); g.fillStyle(0x2f7a3a).fillCircle(80, 68, 9).fillCircle(110, 84, 8); });
  mk(S, 'storm', 280, 200, (g) => { g.fillStyle(0x3a3f55, 0.9); for (const [x, y, r] of [[80, 120, 60], [140, 90, 72], [200, 125, 58], [140, 140, 66]]) g.fillCircle(x, y, r); g.fillStyle(0x59607c, 0.9).fillCircle(120, 80, 44).fillCircle(180, 100, 40); g.lineStyle(4, 0xffe97a).beginPath().moveTo(140, 90).lineTo(126, 130).lineTo(146, 130).lineTo(130, 176).strokePath(); });
  mk(S, 'fogpuff', 260, 200, (g) => { g.fillStyle(0xdfe8ee, 0.55); for (const [x, y, r] of [[80, 110, 70], [140, 90, 84], [200, 115, 66], [140, 140, 70]]) g.fillCircle(x, y, r); });
  mk(S, 'dust', 260, 200, (g) => { g.fillStyle(0xd9a05a, 0.5); for (const [x, y, r] of [[80, 110, 70], [140, 90, 84], [200, 115, 66], [140, 140, 70]]) g.fillCircle(x, y, r); });
  mk(S, 'gust', 160, 160, (g) => { g.lineStyle(4, 0xffffff, 0.6); for (let i = 0; i < 5; i++) { const y = 30 + i * 24; g.beginPath().moveTo(20, y).lineTo(120, y).strokePath(); g.fillStyle(0xffffff, 0.6).fillTriangle(120, y - 8, 120, y + 8, 140, y); } });
  mk(S, 'thermal', 120, 120, (g) => { g.lineStyle(3, 0xffffff, 0.7); for (let i = 0; i < 3; i++) g.strokeCircle(60, 60, 18 + i * 14); g.fillStyle(0xffffff, 0.25).fillCircle(60, 60, 18); });
  mk(S, 'windarrow', 60, 80, (g) => { g.fillStyle(0xffffff, 0.35).fillTriangle(30, 76, 4, 36, 56, 36).fillRect(22, 6, 16, 34); });
  mk(S, 'cloud', 220, 120, (g) => { g.fillStyle(0xffffff, 0.88); for (const [x, y, r] of [[60, 70, 44], [105, 55, 52], [150, 72, 42], [95, 82, 40], [130, 85, 34]]) g.fillCircle(x, y, r); g.fillStyle(0xcfe6ff, 0.5).fillCircle(100, 95, 30); });
  mk(S, 'cloudS', 120, 70, (g) => { g.fillStyle(0xffffff, 0.8); for (const [x, y, r] of [[34, 40, 24], [60, 30, 28], [86, 42, 22]]) g.fillCircle(x, y, r); });

  // ---------- pickups ----------
  const orb = (g: G, c: number, ring: number) => { g.fillStyle(c, 0.25).fillCircle(20, 20, 20); g.fillStyle(0xffffff).fillCircle(20, 20, 14); g.lineStyle(3, ring).strokeCircle(20, 20, 14); };
  mk(S, 'star1', 40, 40, (g) => { star(g, 20, 21, 17, 8, 0xffd23f, 0xb8860b); });
  mk(S, 'star5', 44, 44, (g) => { star(g, 22, 23, 20, 9, 0xffa63a, 0x9a5a00); g.fillStyle(0xffffff, 0.5).fillCircle(16, 16, 4); });
  mk(S, 'star25', 56, 56, (g) => { g.fillStyle(0xffd23f, 0.3).fillCircle(28, 28, 28); star(g, 28, 30, 25, 11, 0xff6b3a, 0x8a2a00); g.fillStyle(0xffffff, 0.6).fillCircle(21, 21, 5); });
  mk(S, 'repair', 40, 40, (g) => { orb(g, 0xe8503a, 0xe8503a); g.fillStyle(0xe8503a).fillRect(17, 10, 6, 20).fillRect(10, 17, 20, 6); });
  mk(S, 'fuelcan', 40, 40, (g) => { orb(g, 0x2bb673, 0x2bb673); g.fillStyle(0x2bb673).fillRoundedRect(12, 12, 14, 17, 3).fillRect(22, 9, 6, 5); });
  mk(S, 'ammo', 40, 40, (g) => { orb(g, 0xffa63a, 0xffa63a); g.fillStyle(0xc17a1a).fillRect(14, 10, 4, 20).fillRect(21, 10, 4, 20); g.fillStyle(0xffd23f).fillRect(14, 10, 4, 6).fillRect(21, 10, 4, 6); });
  mk(S, 'shieldp', 40, 40, (g) => { orb(g, 0x3a8ee8, 0x3a8ee8); g.fillStyle(0x3a8ee8).fillTriangle(10, 12, 30, 12, 20, 32); });
  mk(S, 'magnetp', 40, 40, (g) => { orb(g, 0xc95bd1, 0xc95bd1); g.lineStyle(5, 0xc95bd1).beginPath().arc(20, 22, 8, Math.PI, 0, false).strokePath().lineBetween(12, 22, 12, 30).lineBetween(28, 22, 28, 30); });
  mk(S, 'multi', 40, 40, (g) => { orb(g, 0xffd23f, 0xb8860b); g.lineStyle(4, 0xb8860b).lineBetween(12, 12, 28, 28).lineBetween(28, 12, 12, 28); });
  mk(S, 'mystery', 44, 52, (g) => { g.fillStyle(0xffffff).fillCircle(22, 20, 18); g.fillStyle(0xc95bd1).slice(22, 20, 18, 0, Math.PI, false).fillPath(); g.fillStyle(0x8b5a2b).fillRect(17, 38, 10, 10); g.fillStyle(0xffd23f).fillCircle(22, 18, 9); g.fillStyle(0x222222).fillRect(20, 12, 4, 8).fillRect(20, 22, 4, 4); });
  mk(S, 'golden', 48, 48, (g) => { g.fillStyle(0xffd23f, 0.4).fillCircle(24, 24, 24); g.lineStyle(5, 0xffd23f).strokeCircle(24, 24, 15); g.lineStyle(2, 0xffffff).strokeCircle(24, 24, 20); star(g, 24, 25, 10, 5, 0xffffff); });
  mk(S, 'medal', 40, 40, (g) => { g.fillStyle(0xd23a3a).fillRect(12, 0, 6, 14).fillRect(22, 0, 6, 14); g.fillStyle(0xffd23f).fillCircle(20, 26, 12); g.lineStyle(2, 0xb8860b).strokeCircle(20, 26, 12); });

  // ---------- projectiles & fx ----------
  mk(S, 'bullet', 6, 18, (g) => { g.fillStyle(0xffe45c).fillRoundedRect(0, 0, 6, 18, 3); g.fillStyle(0xffffff).fillRect(2, 2, 2, 8); });
  mk(S, 'pellet', 10, 10, (g) => { g.fillStyle(0xffb347).fillCircle(5, 5, 5); g.fillStyle(0xffffff).fillCircle(4, 4, 2); });
  mk(S, 'ebullet', 16, 16, (g) => { g.fillStyle(0xff5a3a, 0.4).fillCircle(8, 8, 8); g.fillStyle(0xff3a2a).fillCircle(8, 8, 5); g.fillStyle(0xffffff).fillCircle(7, 7, 2); });
  mk(S, 'missile', 12, 34, (g) => { g.fillStyle(0xeeeeee).fillRoundedRect(2, 6, 8, 22, 3); g.fillStyle(0xd23a3a).fillTriangle(6, 0, 2, 8, 10, 8); g.fillTriangle(2, 24, 0, 34, 6, 28).fillTriangle(10, 24, 12, 34, 6, 28); });
  mk(S, 'bombSprite', 18, 24, (g) => { g.fillStyle(0x222222).fillEllipse(9, 13, 14, 20); g.fillStyle(0x555555).fillRect(7, 0, 4, 6); g.fillStyle(0xffd23f).fillRect(5, 16, 8, 3); });
  mk(S, 'crate', 28, 28, (g) => { g.fillStyle(0xc99a4b).fillRect(2, 8, 24, 18); g.lineStyle(2, 0x6b4a2b).strokeRect(2, 8, 24, 18).lineBetween(2, 8, 26, 26).lineBetween(26, 8, 2, 26); g.fillStyle(0xf4f4f4).fillCircle(14, 5, 6); g.fillStyle(0xd23a3a).fillRect(12, 3, 4, 4); });
  mk(S, 'water', 20, 24, (g) => { g.fillStyle(0x3fa7e0).fillCircle(10, 14, 9).fillTriangle(10, 0, 2, 12, 18, 12); g.fillStyle(0xffffff, 0.6).fillCircle(7, 12, 3); });
  mk(S, 'spark', 16, 16, (g) => { g.fillStyle(0xffffff, 0.25).fillCircle(8, 8, 8); g.fillStyle(0xffffff).fillCircle(8, 8, 4); });
  mk(S, 'smoke', 64, 64, (g) => { g.fillStyle(0xdddddd, 0.7); for (const [x, y, r] of [[22, 34, 18], [40, 28, 20], [32, 42, 16]]) g.fillCircle(x, y, r); });
  mk(S, 'shieldfx', 200, 260, (g) => { g.lineStyle(5, 0x66c8ff, 0.9).strokeEllipse(100, 130, 180, 240); g.fillStyle(0x66c8ff, 0.18).fillEllipse(100, 130, 180, 240); });
  mk(S, 'turret', 14, 22, (g) => { g.fillStyle(0x333333).fillCircle(7, 14, 6); g.fillStyle(0x666666).fillRect(5, 0, 4, 14); });
  mk(S, 'hose', 40, 120, (g) => { g.fillStyle(0x66e0ff, 0.22).fillTriangle(20, 0, 0, 120, 40, 120); g.lineStyle(3, 0x66e0ff, 0.8).lineBetween(20, 0, 2, 120).lineBetween(20, 0, 38, 120); });
  mk(S, 'btn', 96, 96, (g) => { g.fillStyle(0x16385c, 0.85).fillCircle(48, 48, 46); g.lineStyle(4, 0xffe9a8, 0.95).strokeCircle(48, 48, 44); });
  mk(S, 'crater', 120, 120, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    g.fillStyle(0x1a1209, 0.25).fillCircle(cx, cy, 58); g.fillStyle(0x1a1209, 0.35).fillCircle(cx + 2, cy + 2, 48);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; g.fillStyle(0x2a1d10, 0.5).fillTriangle(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30, cx + Math.cos(a + 0.12) * 56, cy + Math.sin(a + 0.12) * 56, cx + Math.cos(a - 0.12) * 54, cy + Math.sin(a - 0.12) * 54); }
    g.fillStyle(0x8a6a45).fillEllipse(cx, cy, 70, 64);
    g.fillStyle(0x3b2a18).fillEllipse(cx + 2, cy + 3, 58, 52); g.fillStyle(0x1b1209).fillEllipse(cx + 3, cy + 5, 40, 34);
    g.lineStyle(3, 0xb89868, 0.9).beginPath().arc(cx, cy, 33, Math.PI * 1.05, Math.PI * 1.85).strokePath();
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = 38 + (i % 3) * 5; g.fillStyle(i % 2 ? 0x5a4630 : 0x7a6040).fillCircle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2 + (i % 3)); }
  });
  mk(S, 'debris', 8, 8, (g) => { g.fillStyle(0x5a4630).fillRect(0, 0, 8, 8); g.fillStyle(0x8a6a45).fillRect(0, 0, 4, 4); });
  mk(S, 'marker_foe', 20, 20, (g) => { g.fillStyle(0xff3a2a).fillTriangle(10, 18, 1, 2, 19, 2); g.lineStyle(2, 0xffffff).strokeTriangle(10, 18, 1, 2, 19, 2); });
  mk(S, 'marker_friend', 20, 20, (g) => { g.fillStyle(0x2b9eff).fillCircle(10, 10, 8); g.lineStyle(2, 0xffffff).strokeCircle(10, 10, 8); });
  mk(S, 'marker_neutral', 20, 20, (g) => { g.fillStyle(0xffd23f).fillRect(3, 3, 14, 14); g.lineStyle(2, 0xffffff).strokeRect(3, 3, 14, 14); });
  mk(S, 'warn', 30, 30, (g) => { g.fillStyle(0xff3a2a).fillTriangle(15, 2, 1, 28, 29, 28); g.fillStyle(0xffffff).fillRect(13, 10, 4, 10).fillRect(13, 22, 4, 4); });
}

/** Menu/ground-tile art by region. Tiles are 540×540 and repeat vertically. */
/** House positions in each 540px ground tile, recorded when the art is drawn, so they can be lit at night. */
export const GROUND_LIGHTS: Record<string, { x: number; y: number }[]> = {};

export function ensureGround(scene: Phaser.Scene, region: string) {
  const key = 'ground_' + region;
  if (scene.textures.exists(key)) return key;
  const S = 540;
  const rnd = new Phaser.Math.RandomDataGenerator(['zeppelin-' + region]);
  const lights: { x: number; y: number }[] = GROUND_LIGHTS[region] = [];
  const lt = (x: number, y: number) => { lights.push({ x, y }); };
  mk(scene, key, S, S, (g) => {
    switch (region.replace(/^p_/, '')) { // peaceful editions of the world regions reuse their ground art
      case 'france': {
        g.fillStyle(0x7cc576).fillRect(0, 0, S, S);
        const fields = [0x8fd17f, 0xb8d96a, 0xe8d36a, 0x6fb86c, 0xc79ad8, 0xd9b38c, 0x9bd0a0];
        for (let y = 0; y < S; y += 90) for (let x = 0; x < S; x += 90) {
          g.fillStyle(rnd.pick(fields)).fillRect(x + 2, y + 2, 86, 86);
          g.lineStyle(2, 0x000000, 0.06);
          for (let i = 8; i < 86; i += 10) g.lineBetween(x + 2, y + 2 + i, x + 88, y + 2 + i);
        }
        const river = (lw: number, c: number, a: number) => { g.lineStyle(lw, c, a).beginPath(); for (let y = -10; y <= S + 10; y += 6) { const x = 380 + 55 * Math.sin((y / S) * Math.PI * 2); y === -10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath(); };
        river(26, 0x3fa7e0, 1); river(8, 0x8fd6ff, 0.8);
        for (let i = 0; i < 9; i++) { const x = rnd.between(20, 300), y = rnd.between(20, S - 30); lt(x + 8, y + 6); g.fillStyle(0xf4ead5).fillRect(x, y, 16, 12); g.fillStyle(0xd9482b).fillTriangle(x - 2, y, x + 18, y, x + 8, y - 9); }
        break;
      }
      case 'alps': {
        g.fillStyle(0xe6f0f7).fillRect(0, 0, S, S);
        for (let i = 0; i < 22; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(30, 80); wrap(S, x, y, r, (X, Y) => polygonBlob(g, X, Y, r, rnd, i % 3 ? 0x8d97a8 : 0xb8c2d2, 0.9, 8, 0.5)); }
        for (let i = 0; i < 14; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(20, 50); wrap(S, x, y, r, (X, Y) => polygonBlob(g, X, Y, r, rnd, 0xffffff, 0.95, 8, 0.5)); }
        // green valley strip + river
        g.lineStyle(70, 0x7fb96a, 0.9).beginPath(); for (let y = -10; y <= S + 10; y += 6) { const x = 150 + 60 * Math.sin((y / S) * Math.PI * 2); y === -10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath();
        g.lineStyle(14, 0x5cb8f2, 1).beginPath(); for (let y = -10; y <= S + 10; y += 6) { const x = 150 + 60 * Math.sin((y / S) * Math.PI * 2); y === -10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath();
        for (let i = 0; i < 40; i++) { const x = 150 + 60 * Math.sin((rnd.between(0, S) / S) * Math.PI * 2) + rnd.between(-36, 36), y = rnd.between(0, S); g.fillStyle(0x2f7a3a).fillTriangle(x, y - 9, x - 6, y + 5, x + 6, y + 5); }
        for (let i = 0; i < 4; i++) { const x = rnd.between(260, 500), y = rnd.between(0, S); wrap(S, x, y, 50, (X, Y) => { polygonBlob(g, X, Y, 36, rnd, 0x3fa7e0, 0.95, 9, 0.3); polygonBlob(g, X, Y, 24, rnd, 0x7fd0ff, 0.9, 9, 0.3); }); }
        break;
      }
      case 'atlantic': {
        g.fillStyle(0x1f6fb5).fillRect(0, 0, S, S);
        for (let i = 0; i < 30; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(60, 140); wrap(S, x, y, r, (X, Y) => g.fillStyle(i % 2 ? 0x2a80c9 : 0x185f9f, 0.5).fillCircle(X, Y, r)); }
        for (let i = 0; i < 70; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); wrap(S, x, y, 40, (X, Y) => { g.lineStyle(3, 0xcdeaff, 0.65).beginPath().arc(X, Y, 14, Math.PI * 1.1, Math.PI * 1.9).strokePath(); g.lineStyle(3, 0xcdeaff, 0.45).beginPath().arc(X + 22, Y + 6, 10, Math.PI * 1.1, Math.PI * 1.9).strokePath(); }); }
        break;
      }
      case 'andes': {
        g.fillStyle(0xc98a55).fillRect(0, 0, S, S);
        for (let i = 0; i < 26; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(40, 110); wrap(S, x, y, r, (X, Y) => polygonBlob(g, X, Y, r, rnd, rnd.pick([0xb8774a, 0xd9a06a, 0xa5683f, 0xe0b27c]), 0.9, 9, 0.5)); }
        for (let i = 0; i < 6; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); wrap(S, x, y, 60, (X, Y) => { polygonBlob(g, X, Y, 46, rnd, 0x2ab5b0, 0.95, 10, 0.3); polygonBlob(g, X, Y, 32, rnd, 0x6fe0d8, 0.9, 10, 0.3); }); }
        for (let i = 0; i < 5; i++) { const x = rnd.between(0, S - 120), y = rnd.between(0, S - 100); g.fillStyle(0x5aa05a, 0.85); for (let k = 0; k < 6; k++) g.fillRect(x, y + k * 12, 110 - k * 8, 8); }
        for (let i = 0; i < 16; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); wrap(S, x, y, 20, (X, Y) => polygonBlob(g, X, Y, 18, rnd, 0xffffff, 0.9, 7, 0.5)); }
        break;
      }
      case 'canyon': {
        g.fillStyle(0xd9783f).fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 30) { g.fillStyle(rnd.pick([0xc4632f, 0xe8914f, 0xb5532f, 0xd9a05a]), 0.65).fillRect(0, y, S, 14 + rnd.between(0, 14)); }
        for (let i = 0; i < 30; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(30, 90); wrap(S, x, y, r, (X, Y) => polygonBlob(g, X, Y, r, rnd, rnd.pick([0xb5532f, 0xc4632f, 0xe8a05a]), 0.5, 8, 0.5)); }
        g.lineStyle(46, 0x8a4524, 1).beginPath(); for (let y = -10; y <= S + 10; y += 6) { const x = 270 + 90 * Math.sin((y / S) * Math.PI * 2); y === -10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath();
        g.lineStyle(22, 0x2f8f96, 1).beginPath(); for (let y = -10; y <= S + 10; y += 6) { const x = 270 + 90 * Math.sin((y / S) * Math.PI * 2); y === -10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath();
        g.lineStyle(6, 0x8fe0e0, 0.7).beginPath(); for (let y = -10; y <= S + 10; y += 6) { const x = 270 + 90 * Math.sin((y / S) * Math.PI * 2); y === -10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath();
        for (let i = 0; i < 40; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); g.fillStyle(0x6b9a4a, 0.8).fillCircle(x, y, rnd.between(2, 4)); }
        break;
      }
      case 'germany': {
        g.fillStyle(0x3f7d3a).fillRect(0, 0, S, S);
        for (let i = 0; i < 26; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(40, 90); wrap(S, x, y, r, (X, Y) => polygonBlob(g, X, Y, r, rnd, rnd.pick([0x2d6b34, 0x245a2c, 0x34763a]), 0.95, 10, 0.35)); }
        for (let i = 0; i < 9; i++) { const x = rnd.between(0, 440), y = rnd.between(0, 480); g.fillStyle(rnd.pick([0xa6d46a, 0xd9d37a, 0x8fc15f])).fillRect(x, y, rnd.between(50, 90), rnd.between(36, 60)); }
        for (let i = 0; i < 160; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); g.fillStyle(0x1d4a26, 0.9).fillTriangle(x, y - 9, x - 6, y + 4, x + 6, y + 4); }
        const rh = (lw: number, c: number, a: number) => { g.lineStyle(lw, c, a).beginPath(); for (let y = -10; y <= S + 10; y += 6) { const x = 170 + 70 * Math.sin((y / S) * Math.PI * 2); y === -10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath(); };
        rh(30, 0x4a8fb8, 1); rh(10, 0x9ad4ee, 0.7);
        for (let i = 0; i < 8; i++) { const x = rnd.between(260, 500), y = rnd.between(20, S - 30); lt(x + 8, y + 6); g.fillStyle(0xf0e3c8).fillRect(x, y, 16, 12); g.fillStyle(0xb53a2a).fillTriangle(x - 2, y, x + 18, y, x + 8, y - 9); g.lineStyle(1, 0x5a3a1a, 0.8).lineBetween(x, y + 6, x + 16, y + 6); }
        break;
      }
      case 'poland': {
        g.fillStyle(0xe6c75a).fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 60) for (let x = 0; x < S; x += 90) { g.fillStyle(rnd.pick([0xf0d66a, 0xd9b84a, 0x9fc65a, 0xe8c34f, 0xbfd070])).fillRect(x + 2, y + 2, 86, 56); g.lineStyle(2, 0x000000, 0.05); for (let i = 6; i < 56; i += 9) g.lineBetween(x + 2, y + 2 + i, x + 88, y + 2 + i); }
        for (let i = 0; i < 5; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); wrap(S, x, y, 70, (X, Y) => { polygonBlob(g, X, Y, 52, rnd, 0x3a8fd0, 0.97, 11, 0.4); polygonBlob(g, X, Y, 38, rnd, 0x5cb4ec, 0.9, 10, 0.3); }); }
        for (let i = 0; i < 70; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); g.fillStyle(0x5f9a3a, 0.9).fillCircle(x, y, rnd.between(3, 6)); }
        for (let i = 0; i < 7; i++) { const x = rnd.between(10, 500), y = rnd.between(20, S - 30); lt(x + 8, y + 6); g.fillStyle(0xf4ead5).fillRect(x, y, 16, 12); g.fillStyle(0xc2362b).fillTriangle(x - 2, y, x + 18, y, x + 8, y - 9); }
        break;
      }
      case 'russia': {
        g.fillStyle(0x6f9a4a).fillRect(0, 0, S, S);
        for (let i = 0; i < 24; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(40, 100); wrap(S, x, y, r, (X, Y) => polygonBlob(g, X, Y, r, rnd, rnd.pick([0x5f8a3f, 0x8aa84a, 0xb5a24a, 0x4d7a3a]), 0.9, 10, 0.35)); }
        for (let i = 0; i < 110; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); g.fillStyle(0xf2f0e0, 0.9).fillRect(x, y - 6, 2, 10); g.fillStyle(0x3d7a35).fillCircle(x + 1, y - 8, 4); }
        const vg = (lw: number, c: number, a: number) => { g.lineStyle(lw, c, a).beginPath(); for (let y = -10; y <= S + 10; y += 6) { const x = 300 + 110 * Math.sin((y / S) * Math.PI * 2 + 1); y === -10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath(); };
        vg(46, 0x3b78b0, 1); vg(16, 0x8fc4ee, 0.7);
        for (let i = 0; i < 6; i++) { const x = rnd.between(20, 240), y = rnd.between(20, S - 30); lt(x + 9, y + 7); g.fillStyle(0xe8dcc0).fillRect(x, y, 18, 14); g.fillStyle(0x6b4a2b).fillTriangle(x - 2, y, x + 20, y, x + 9, y - 9); g.fillStyle(0xffd23f).fillCircle(x + 9, y - 12, 4); }
        break;
      }
      case 'siberia': {
        g.fillStyle(0xdfe8ee).fillRect(0, 0, S, S);
        for (let i = 0; i < 14; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(40, 100); wrap(S, x, y, r, (X, Y) => polygonBlob(g, X, Y, r, rnd, rnd.pick([0xc9d8e2, 0xeef4f8, 0xb4c8d6]), 0.9, 9, 0.4)); }
        for (let i = 0; i < 260; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); g.fillStyle(rnd.pick([0x1f4d3a, 0x2b6246, 0x173f2e]), 0.95).fillTriangle(x, y - 12, x - 7, y + 5, x + 7, y + 5); g.fillStyle(0xffffff, 0.85).fillTriangle(x, y - 12, x - 3, y - 4, x + 3, y - 4); }
        for (let i = 0; i < 3; i++) { const x = rnd.between(120, 420), y = rnd.between(0, S); wrap(S, x, y, 90, (X, Y) => { polygonBlob(g, X, Y, 70, rnd, 0x9fd0e8, 0.97, 12, 0.3); polygonBlob(g, X, Y, 54, rnd, 0xcfeaf6, 0.9, 11, 0.25); g.lineStyle(2, 0xffffff, 0.7).lineBetween(X - 30, Y - 10, X + 20, Y + 14); }); }
        break;
      }
      case 'vladivostok': {
        g.fillStyle(0x2a7fc0).fillRect(0, 0, S, S);
        for (let i = 0; i < 24; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(50, 120); wrap(S, x, y, r, (X, Y) => g.fillStyle(i % 2 ? 0x3590d0 : 0x2370ae, 0.5).fillCircle(X, Y, r)); }
        const edge = (y: number) => 300 + 70 * Math.sin((y / S) * Math.PI * 2) + 22 * Math.sin((y / S) * Math.PI * 6);
        g.fillStyle(0x5f9a5a).beginPath().moveTo(0, -10); for (let y = -10; y <= S + 10; y += 6) g.lineTo(edge(y), y); g.lineTo(0, S + 10).closePath().fillPath();
        g.lineStyle(8, 0xf2e6b8, 1).beginPath(); for (let y = -10; y <= S + 10; y += 6) { y === -10 ? g.moveTo(edge(y), y) : g.lineTo(edge(y), y); } g.strokePath();
        for (let i = 0; i < 24; i++) { const y = rnd.between(0, S), x = rnd.between(10, Math.max(20, edge(y) - 40)); polygonBlob(g, x, y, rnd.between(20, 50), rnd, rnd.pick([0x4d8a4d, 0x6fae62, 0x3f7a45]), 0.9, 9, 0.35); }
        for (let i = 0; i < 40; i++) { const y = rnd.between(0, S), x = rnd.between(120, Math.max(130, edge(y) - 16)); if (i % 2 === 0) lt(x + 6, y + 6); g.fillStyle(rnd.pick([0xcfd6dc, 0xb8c0c8, 0xe6dcc4])).fillRect(x, y, rnd.between(10, 18), rnd.between(10, 16)); g.fillStyle(0xb5483a).fillRect(x, y, 5, 4); }
        for (let i = 0; i < 50; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); if (x > edge(y) + 14) { g.lineStyle(3, 0xcdeaff, 0.6).beginPath().arc(x, y, 12, Math.PI * 1.1, Math.PI * 1.9).strokePath(); } }
        break;
      }
      case 'riviera': {
        g.fillStyle(0x3fb4d8).fillRect(0, 0, S, S);
        for (let i = 0; i < 20; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(50, 120); wrap(S, x, y, r, (X, Y) => g.fillStyle(i % 2 ? 0x4cc4e6 : 0x2fa0c8, 0.45).fillCircle(X, Y, r)); }
        const edge = (y: number) => 250 + 60 * Math.sin((y / S) * Math.PI * 2) + 18 * Math.sin((y / S) * Math.PI * 7);
        g.fillStyle(0xf2d9a0).beginPath().moveTo(S + 10, -10); for (let y = -10; y <= S + 10; y += 6) g.lineTo(edge(y), y); g.lineTo(S + 10, S + 10).closePath().fillPath();
        g.lineStyle(10, 0xbfeef5, 0.9).beginPath(); for (let y = -10; y <= S + 10; y += 6) { y === -10 ? g.moveTo(edge(y) - 4, y) : g.lineTo(edge(y) - 4, y); } g.strokePath();
        for (let i = 0; i < 26; i++) { const y = rnd.between(0, S), x = rnd.between(edge(y) + 30, S + 10); wrap(S, x, y, 40, (X, Y) => polygonBlob(g, X, Y, rnd.between(24, 48), rnd, rnd.pick([0x6fae62, 0x8cc070, 0x57a05a]), 0.95, 9, 0.35)); }
        for (let i = 0; i < 40; i++) { const y = rnd.between(0, S), x = rnd.between(edge(y) + 20, S - 10); if (i % 2 === 0) lt(x + 6, y + 6); g.fillStyle(rnd.pick([0xf6ead2, 0xf4c9a0, 0xfff4e0])).fillRect(x, y, rnd.between(10, 18), rnd.between(10, 14)); g.fillStyle(0xd4553a).fillRect(x, y, 14, 3); }
        for (let i = 0; i < 14; i++) { const y = rnd.between(0, S), x = rnd.between(edge(y) + 4, edge(y) + 26); g.fillStyle(0x2f8f4a).fillCircle(x, y, 5); g.fillStyle(0xf4f4f0).fillRect(x - 1, y - 1, 2, 2); }
        for (let i = 0; i < 28; i++) { const x = rnd.between(0, Math.max(10, 200)), y = rnd.between(0, S); if (x < edge(y) - 30) { g.fillStyle(0xffffff).fillEllipse(x, y, 14, 5); g.fillStyle(rnd.pick([0xff5a4a, 0x2f6fd0, 0xffd23f])).fillRect(x - 3, y - 1, 6, 2); } }
        break;
      }
      case 'tulips': {
        g.fillStyle(0x7cc576).fillRect(0, 0, S, S);
        const cols = [0xe84a7f, 0xf2c230, 0xe8652f, 0xffffff, 0xb04fd0, 0xd93a3a];
        for (let y = 0; y < S; y += 64) for (let x = 0; x < S; x += 96) { const c = rnd.pick(cols); g.fillStyle(c, 0.95).fillRect(x + 2, y + 2, 90, 58); g.lineStyle(2, 0x000000, 0.08); for (let i = 5; i < 58; i += 7) g.lineBetween(x + 2, y + 2 + i, x + 92, y + 2 + i); }
        const canal = (lw: number, c: number, a: number) => { g.lineStyle(lw, c, a).beginPath(); for (let y = -10; y <= S + 10; y += 6) { const x = 140 + 50 * Math.sin((y / S) * Math.PI * 2 + 0.5); y === -10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath(); };
        canal(22, 0x4a9ed8, 1); canal(7, 0xa8dcff, 0.7);
        for (let i = 0; i < 6; i++) { const x = rnd.between(260, 500), y = rnd.between(20, S - 40); lt(x + 8, y + 6); g.fillStyle(0xf4ead5).fillRect(x, y, 14, 14); g.fillStyle(0x8a5a3a).fillTriangle(x - 2, y, x + 16, y, x + 7, y - 9); g.lineStyle(2, 0xd4b88a).lineBetween(x + 7, y + 4, x + 22, y - 12).lineBetween(x + 7, y + 4, x - 8, y - 12); }
        for (let i = 0; i < 6; i++) { const x = rnd.between(160, 520), y = rnd.between(0, S); g.fillStyle(0x4aa05a).fillCircle(x, y, rnd.between(3, 5)); }
        break;
      }
      case 'aegean': {
        g.fillStyle(0x1fa0d0).fillRect(0, 0, S, S);
        for (let i = 0; i < 26; i++) { const x = rnd.between(0, S), y = rnd.between(0, S), r = rnd.between(50, 120); wrap(S, x, y, r, (X, Y) => g.fillStyle(i % 2 ? 0x30b4e0 : 0x1a8cc0, 0.5).fillCircle(X, Y, r)); }
        for (let i = 0; i < 4; i++) { const x = rnd.between(60, S - 60), y = rnd.between(0, S), r = rnd.between(60, 110); wrap(S, x, y, r, (X, Y) => { polygonBlob(g, X, Y, r + 12, rnd, 0x8fe4f0, 0.8, 12, 0.3); polygonBlob(g, X, Y, r, rnd, 0xe8dcc0, 0.98, 12, 0.35); polygonBlob(g, X, Y, r * 0.7, rnd, rnd.pick([0xa8b878, 0xc4b890]), 0.98, 11, 0.4); for (let k = 0; k < 9; k++) { const hx = X + rnd.between(-r * 0.5, r * 0.5), hy = Y + rnd.between(-r * 0.5, r * 0.5); if (k % 2 === 0) lt(hx + 5, hy + 5); g.fillStyle(0xffffff).fillRect(hx, hy, rnd.between(9, 15), rnd.between(8, 12)); g.fillStyle(0x2f6fd0).fillRect(hx + 2, hy - 2, 6, 3); } }); }
        for (let i = 0; i < 50; i++) { const x = rnd.between(0, S), y = rnd.between(0, S); g.lineStyle(3, 0xffffff, 0.55).beginPath().arc(x, y, 11, Math.PI * 1.1, Math.PI * 1.9).strokePath(); }
        break;
      }
      default: g.fillStyle(0x7cc576).fillRect(0, 0, S, S);
    }
  });
  return key;
}
