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
    this.score = 0;
    this.mergeQueue = [];
    this.best = Store.get();
    this.isOver = false;

    drawBackground(this);
    this.drawJar();
    this.buildWalls();
    this.buildHud();

    this.guide = this.add.graphics();
    this.preview = this.add.image(this.aimX, DROP_Y, 'tier' + this.currentTier).setAlpha(0.9);
    this.updatePreview();

    // input
    this.input.on('pointermove', (p) => { this.aimX = p.x; });
    this.input.on('pointerdown', (p) => { this.aimX = p.x; });
    this.input.on('pointerup', (p) => { this.aimX = p.x; this.drop(); });

    // collisions -> queue merges, processed in update()
    const onCollide = (ev) => {
      for (const pair of ev.pairs) {
        const a = pair.bodyA.gameObject;
        const b = pair.bodyB.gameObject;
        if (!a || !b || !this.creatures.has(a) || !this.creatures.has(b)) continue;
        if (a.getData('merging') || b.getData('merging')) continue;
        if (a.getData('tier') !== b.getData('tier')) continue;
        a.setData('merging', true);
        b.setData('merging', true);
        this.mergeQueue.push([a, b]);
      }
    };
    this.matter.world.on('collisionstart', onCollide);
    this.matter.world.on('collisionactive', onCollide);
    // Phaser may tear down the physics world before this runs, so guard it
    this.events.once('shutdown', () => {
      const world = this.matter && this.matter.world;
      if (!world) return;
      world.off('collisionstart', onCollide);
      world.off('collisionactive', onCollide);
    });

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

    this.dangerLine = this.add.graphics();
    this.dangerLine.lineStyle(3, 0xff4d4d, 1);
    for (let x = JAR.left; x < JAR.right; x += 18) {
      this.dangerLine.lineBetween(x, DANGER_Y, Math.min(x + 10, JAR.right), DANGER_Y);
    }
    this.dangerLine.setAlpha(0.6);
  }

  buildWalls() {
    const opts = { isStatic: true, friction: 0.05, label: 'wall' };
    const wallH = JAR.floor + 400;
    const wallY = JAR.floor - wallH / 2;
    this.matter.add.rectangle(JAR.left - 10, wallY, 20, wallH, opts);
    this.matter.add.rectangle(JAR.right + 10, wallY, 20, wallH, opts);
    this.matter.add.rectangle(W / 2, JAR.floor + 10, W, 20, opts);
  }

  buildHud() {
    const label = { fontFamily: 'Arial, sans-serif', fontSize: '13px', color: '#b9a8e0' };
    this.add.text(30, 14, 'SCORE', label);
    this.scoreText = this.add.text(30, 30, '0', { fontFamily: FONT, fontSize: '32px', color: '#ffffff' });
    this.add.text(170, 14, 'BEST', label);
    this.bestText = this.add.text(170, 30, String(this.best), { fontFamily: FONT, fontSize: '32px', color: '#ffe14d' });
    this.add.text(395, 14, 'NEXT', label).setOrigin(0.5, 0);
    this.add.circle(395, 56, 26, 0xffffff, 0.08).setStrokeStyle(2, 0xffffff, 0.3);
    this.nextImg = this.add.image(395, 56, 'tier' + this.nextTier);
  }

  updatePreview() {
    this.preview.setTexture('tier' + this.currentTier).setVisible(true);
    const nt = TIERS[this.nextTier];
    this.nextImg.setTexture('tier' + this.nextTier);
    this.nextImg.setScale(Math.min(1, 44 / (nt.r * 2 + 8)));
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
    if (this.isOver) return;
    this.spawn(this.currentTier, this.clampAim(), DROP_Y);
    this.canDrop = false;
    this.preview.setVisible(false);
    this.time.delayedCall(550, () => {
      if (this.isOver) return;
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

  addScore(points) {
    this.score += points;
    this.scoreText.setText(String(this.score));
    if (this.score > this.best) {
      this.best = this.score;
      this.bestText.setText(String(this.best));
    }
  }

  endGame() {
    if (this.isOver) return;
    this.isOver = true;
    this.preview.setVisible(false);
    this.guide.clear();
    const newBest = this.score > Store.get();
    if (newBest) Store.set(this.score);
    this.matter.world.pause();
    this.time.delayedCall(700, () => {
      this.scene.start('Over', { score: this.score, best: Math.max(this.score, Store.get()), newBest });
    });
  }

  update(time, delta) {
    if (this.isOver) return;

    // process merges queued by the collision handler
    while (this.mergeQueue.length) {
      const [a, b] = this.mergeQueue.shift();
      if (!a.active || !b.active) continue;
      const tier = a.getData('tier');
      const x = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      this.creatures.delete(a);
      this.creatures.delete(b);
      a.destroy();
      b.destroy();
      if (tier < MAX_TIER) {
        this.spawn(tier + 1, x, y);
        this.addScore(TIERS[tier + 1].points);
      } else {
        this.addScore(KING_BONUS);
      }
    }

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

    // game over: any landed creature touching the red line ends the game at once.
    // Creatures still falling from the drop point are ignored until they land.
    let near = false;
    for (const c of this.creatures) {
      const top = c.y - TIERS[c.getData('tier')].r;
      if (top < DANGER_Y + 40) near = true;
      if (time - c.getData('born') < 900) continue;
      const v = c.body.velocity;
      const landed = Math.abs(v.y) < 1.2 && Math.abs(v.x) < 1.2;
      if (landed && top <= DANGER_Y) { this.endGame(); return; }
    }
  }
}
