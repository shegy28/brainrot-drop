// Shared visuals: the night-sky background and the menu buttons.
function drawBackground(scene) {
  const g = scene.add.graphics();
  g.fillGradientStyle(0x1a1033, 0x1a1033, 0x351d5c, 0x351d5c, 1);
  g.fillRect(0, 0, W, H);
  // a few faint stars
  g.fillStyle(0xffffff, 0.08);
  for (let i = 0; i < 40; i++) {
    g.fillCircle(Phaser.Math.Between(0, W), Phaser.Math.Between(0, H), Phaser.Math.Between(1, 2));
  }
  return g;
}
