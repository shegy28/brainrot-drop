// Game bootstrap: Matter physics, responsive scaling and the scene list.
new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#1a1033',
  physics: { default: 'matter', matter: { gravity: { y: 1.1 }, debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [
    StartScene,
    GameScene,
    OverScene,
  ],
});
