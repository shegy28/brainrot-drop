// Game over screen: final score, best score and restart options.
class OverScene extends Phaser.Scene {
  constructor() { super('Over'); }

  init(data) {
    this.final = data.score || 0;
    this.best = data.best || 0;
    this.newBest = !!data.newBest;
  }

  create() {
    makeTextures(this);
    drawBackground(this);
    this.add.text(W / 2, 150, 'GAME OVER', { fontFamily: FONT, fontSize: '52px', color: '#ff5a4d' })
      .setOrigin(0.5).setStroke('#2a0f45', 10);
    this.add.image(W / 2, 260, 'tier' + MAX_TIER).setScale(0.9);
    this.add.text(W / 2, 370, 'Score', { fontFamily: 'Arial, sans-serif', fontSize: '18px', color: '#b9a8e0' }).setOrigin(0.5);
    this.add.text(W / 2, 405, String(this.final), { fontFamily: FONT, fontSize: '48px', color: '#ffffff' }).setOrigin(0.5);
    this.add.text(W / 2, 460, 'Best: ' + this.best, { fontFamily: FONT, fontSize: '22px', color: '#ffe14d' }).setOrigin(0.5);
    if (this.newBest) {
      const nb = this.add.text(W / 2, 498, 'NEW BEST!', { fontFamily: FONT, fontSize: '24px', color: '#6dd36a' }).setOrigin(0.5);
      this.tweens.add({ targets: nb, scale: 1.15, duration: 400, yoyo: true, repeat: -1 });
    }
    makeButton(this, W / 2, 580, 'PLAY AGAIN', 0xff5aa5, () => this.scene.start('Game'));
    makeButton(this, W / 2, 665, 'MENU', 0x7a4fd0, () => this.scene.start('Start'));
  }
}
