// The eight creature tiers and their textures, drawn in code at runtime.
const TIERS = [
  { name: 'Sir Pebble',     r: 16, color: 0x9aa5b1, points: 2 },
  { name: 'Bubblegum Blob', r: 22, color: 0xff7eb6, points: 4 },
  { name: 'Croissant Cat',  r: 30, color: 0xf2b552, points: 8 },
  { name: 'Sneaker Frog',   r: 38, color: 0x6dd36a, points: 16 },
  { name: 'Toaster Owl',    r: 48, color: 0xb07cff, points: 32 },
  { name: 'Banana Bear',    r: 58, color: 0xffe14d, points: 64 },
  { name: 'Disco Shark',    r: 70, color: 0x45c4ff, points: 128 },
  { name: 'King Noodle',    r: 84, color: 0xff5a4d, points: 256 },
];
const MAX_TIER = TIERS.length - 1;
const KING_BONUS = 512;

function darken(c, f = 0.7) {
  const r = Math.floor(((c >> 16) & 255) * f);
  const g = Math.floor(((c >> 8) & 255) * f);
  const b = Math.floor((c & 255) * f);
  return (r << 16) | (g << 8) | b;
}

function randTier() {
  return Phaser.Math.Between(0, 3);
}

function makeTextures(scene) {
  TIERS.forEach((t, i) => {
    const key = 'tier' + i;
    if (scene.textures.exists(key)) return;
    const r = t.r;
    const s = r * 2 + 8;
    const cx = s / 2;
    const cy = s / 2;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // body
    g.fillStyle(darken(t.color), 1);
    g.fillCircle(cx, cy, r);
    g.fillStyle(t.color, 1);
    g.fillCircle(cx, cy, r - 3);
    // shine
    g.fillStyle(0xffffff, 0.28);
    g.fillCircle(cx - r * 0.35, cy - r * 0.42, r * 0.26);
    // eyes
    const ex = r * 0.33;
    const ey = -r * 0.1;
    const er = Math.max(3, r * 0.2);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(cx - ex, cy + ey, er);
    g.fillCircle(cx + ex, cy + ey, er);
    g.fillStyle(0x1b1b2f, 1);
    g.fillCircle(cx - ex + er * 0.25, cy + ey + er * 0.15, er * 0.55);
    g.fillCircle(cx + ex + er * 0.25, cy + ey + er * 0.15, er * 0.55);
    // mouth
    g.lineStyle(Math.max(2, r * 0.07), 0x1b1b2f, 1);
    g.beginPath();
    g.arc(cx, cy + r * 0.18, r * 0.28, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160), false);
    g.strokePath();
    // blush
    g.fillStyle(0xff4d6d, 0.35);
    g.fillCircle(cx - r * 0.58, cy + r * 0.18, r * 0.13);
    g.fillCircle(cx + r * 0.58, cy + r * 0.18, r * 0.13);
    // crown for the King
    if (i === MAX_TIER) {
      const cw = r * 0.7;
      const top = cy - r * 0.92;
      const base = cy - r * 0.55;
      g.fillStyle(0xffd23f, 1);
      g.fillPoints([
        { x: cx - cw / 2, y: base },
        { x: cx - cw / 2, y: top + r * 0.12 },
        { x: cx - cw / 4, y: base - r * 0.16 },
        { x: cx, y: top },
        { x: cx + cw / 4, y: base - r * 0.16 },
        { x: cx + cw / 2, y: top + r * 0.12 },
        { x: cx + cw / 2, y: base },
      ], true);
    }
    g.generateTexture(key, s, s);
    g.destroy();
  });
}
