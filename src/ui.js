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

function makeButton(scene, x, y, label, color, onClick) {
  const bg = scene.add.rectangle(x, y, 230, 62, color).setStrokeStyle(4, 0xffffff, 0.9);
  const txt = scene.add.text(x, y, label, { fontFamily: FONT, fontSize: '26px', color: '#ffffff' }).setOrigin(0.5);
  bg.setInteractive({ useHandCursor: true });
  bg.on('pointerdown', () => { bg.setScale(0.95); txt.setScale(0.95); });
  bg.on('pointerout', () => { bg.setScale(1); txt.setScale(1); });
  bg.on('pointerup', () => {
    bg.setScale(1); txt.setScale(1);
    Sound.init();
    Sound.blip(440, 0.08, 'triangle', 0.1);
    onClick();
  });
  return { bg, txt };
}
