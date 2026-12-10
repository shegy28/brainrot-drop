// Title screen with the evolution ladder of creatures and the Play button.
class StartScene extends Phaser.Scene {
  constructor() { super('Start'); }

  create() {
    makeTextures(this);
    drawBackground(this);

    this.add.text(W / 2, 120, 'BRAINROT', { fontFamily: FONT, fontSize: '58px', color: '#ff7eb6' })
      .setOrigin(0.5).setStroke('#2a0f45', 10);
    this.add.text(W / 2, 182, 'DROP', { fontFamily: FONT, fontSize: '64px', color: '#ffe14d' })
      .setOrigin(0.5).setStroke('#2a0f45', 10);

    this.add.text(W / 2, 252, 'Drop the creatures. Match two to merge.\nReach the King Noodle!', {
      fontFamily: 'Arial, sans-serif', fontSize: '18px', color: '#e8dcff', align: 'center', lineSpacing: 6,
    }).setOrigin(0.5);

    // evolution ladder
    let x = 26;
    const y = 350;
    TIERS.forEach((t, i) => {
      const size = 22 + i * 3.2;
      const img = this.add.image(x + size / 2, y, 'tier' + i);
      img.setDisplaySize(size, size);
      this.tweens.add({ targets: img, y: y - 8, duration: 500 + i * 60, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      x += size + 8;
    });
    this.add.text(W / 2, 400, 'Sir Pebble  ->  ...  ->  King Noodle', {
      fontFamily: 'Arial, sans-serif', fontSize: '15px', color: '#b9a8e0',
    }).setOrigin(0.5);

    makeButton(this, W / 2, 500, 'PLAY', 0xff5aa5, () => this.scene.start('Game'));

    this.add.text(W / 2, 572, 'Your best: ' + Store.get(), { fontFamily: FONT, fontSize: '20px', color: '#ffe14d' }).setOrigin(0.5);
    const world = this.add.text(W / 2, 600, 'World best: ' + WorldBest.label(), { fontFamily: FONT, fontSize: '20px', color: '#6dd3ff' }).setOrigin(0.5);
    const stop = WorldBest.onChange((v) => world.setText('World best: ' + v));
    this.events.once('shutdown', stop);
    WorldBest.load();
    this.add.text(W / 2, 650, 'Mouse / touch to aim, click / tap to drop\nArrow keys + Space also work', {
      fontFamily: 'Arial, sans-serif', fontSize: '15px', color: '#b9a8e0', align: 'center', lineSpacing: 4,
    }).setOrigin(0.5);
  }
}
