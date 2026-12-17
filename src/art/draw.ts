import Phaser from 'phaser';
export type G = Phaser.GameObjects.Graphics;

export function mk(scene: Phaser.Scene, key: string, w: number, h: number, draw: (g: G, w: number, h: number) => void) {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  draw(g, w, h);
  g.generateTexture(key, w, h);
  g.destroy();
}

export const rgb = (c: number) => ({ r: (c >> 16) & 255, g: (c >> 8) & 255, b: c & 255 });
export function shade(c: number, f: number) {
  const { r, g, b } = rgb(c);
  const k = (v: number) => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
  return (k(r) << 16) | (k(g) << 8) | k(b);
}

/** Draw `fn` at y, y-S and y+S (and x wraps) so tiles repeat seamlessly. */
export function wrap(S: number, x: number, y: number, r: number, fn: (x: number, y: number) => void) {
  for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
    const X = x + dx, Y = y + dy;
    if (X + r < 0 || X - r > S || Y + r < 0 || Y - r > S) continue;
    fn(X, Y);
  }
}

export function polygonBlob(g: G, cx: number, cy: number, r: number, rnd: Phaser.Math.RandomDataGenerator, color: number, alpha = 1, n = 9, jitter = 0.35) {
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2; const rr = r * (1 - jitter / 2 + rnd.frac() * jitter);
    pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr));
  }
  g.fillStyle(color, alpha).fillPoints(pts, true);
}

export function star(g: G, cx: number, cy: number, R: number, r: number, color: number, outline?: number) {
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r : R;
    pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr));
  }
  g.fillStyle(color).fillPoints(pts, true);
  if (outline !== undefined) g.lineStyle(2, outline).strokePoints(pts, true);
}
