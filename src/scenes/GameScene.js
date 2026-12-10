// The main play scene: the jar, dropping, merging, scoring and the fail line.
class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    makeTextures(this);
    this.matter.world.resume();
    this.matter.world.engine.positionIterations = 10;
    this.matter.world.engine.velocityIterations = 8;

    this.creatures = new Set();
    this.canDrop = false;
    this.aimX = W / 2;
    this.currentTier = randTier();
    this.nextTier = randTier();

    drawBackground(this);
    this.drawJar();
    this.buildWalls();

    this.guide = this.add.graphics();
    this.preview = this.add.image(this.aimX, DROP_Y, 'tier' + this.currentTier).setAlpha(0.9);
    this.updatePreview();

    // input
    this.input.on('pointermove', (p) => { this.aimX = p.x; });
    this.input.on('pointerdown', (p) => { this.aimX = p.x; });
    this.input.on('pointerup', (p) => { this.aimX = p.x; this.drop(); });

    // short delay so the Play click does not drop a creature
    this.time.delayedCall(300, () => { this.canDrop = true; });
  }

  drawJar() {
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.05);
    g.fillRect(JAR.left, JAR.top, JAR.right - JAR.left, JAR.floor - JAR.top);
    g.lineStyle(6, 0xffffff, 0.35);
    g.beginPath();
    g.moveTo(JAR.left - 3, JAR.top);
    g.lineTo(JAR.left - 3, JAR.floor + 3);
    g.lineTo(JAR.right + 3, JAR.floor + 3);
    g.lineTo(JAR.right + 3, JAR.top);
    g.strokePath();
  }

  buildWalls() {
    const opts = { isStatic: true, friction: 0.05, label: 'wall' };
    const wallH = JAR.floor + 400;
    const wallY = JAR.floor - wallH / 2;
    this.matter.add.rectangle(JAR.left - 10, wallY, 20, wallH, opts);
    this.matter.add.rectangle(JAR.right + 10, wallY, 20, wallH, opts);
    this.matter.add.rectangle(W / 2, JAR.floor + 10, W, 20, opts);
  }

  updatePreview() {
    this.preview.setTexture('tier' + this.currentTier).setVisible(true);
  }

  spawn(tier, x, y) {
    const t = TIERS[tier];
    const c = this.matter.add.image(x, y, 'tier' + tier, null, {
      shape: { type: 'circle', radius: t.r },
      restitution: 0.15,
      friction: 0.02,
      frictionAir: 0.01,
      density: 0.0015,
      label: 'creature',
    });
    c.setData('tier', tier);
    c.setData('born', this.time.now);
    c.setData('merging', false);
    this.creatures.add(c);
    return c;
  }

  drop() {
    if (!this.canDrop) return;
    this.spawn(this.currentTier, this.clampAim(), DROP_Y);
    this.canDrop = false;
    this.preview.setVisible(false);
    this.time.delayedCall(550, () => {
      this.currentTier = this.nextTier;
      this.nextTier = randTier();
      this.updatePreview();
      this.canDrop = true;
    });
  }

  clampAim() {
    const r = TIERS[this.currentTier].r;
    return Phaser.Math.Clamp(this.aimX, JAR.left + r + 2, JAR.right - r - 2);
  }

  update(time, delta) {
    // preview + guide line
    const ax = this.clampAim();
    this.preview.x = ax;
    this.guide.clear();
    if (this.canDrop) {
      const r = TIERS[this.currentTier].r;
      this.guide.lineStyle(2, 0xffffff, 0.22);
      for (let yy = DROP_Y + r + 6; yy < JAR.floor; yy += 16) {
        this.guide.lineBetween(ax, yy, ax, Math.min(yy + 8, JAR.floor));
      }
    }
  }
}
