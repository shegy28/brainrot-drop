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
    this.cursors = this.input.keyboard.createCursorKeys();
    this.input.keyboard.on('keydown-SPACE', () => this.drop());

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
    const num = (color) => ({ fontFamily: FONT, fontSize: '26px', color });
    this.add.text(24, 14, 'SCORE', label);
    this.scoreText = this.add.text(24, 30, '0', num('#ffffff'));
    this.add.text(130, 14, 'YOUR BEST', label);
    this.bestText = this.add.text(130, 30, String(this.best), num('#ffe14d'));
    this.add.text(250, 14, 'WORLD BEST', label);
    this.worldText = this.add.text(250, 30, WorldBest.label(), num('#6dd3ff'));
    this.add.text(410, 14, 'NEXT', label).setOrigin(0.5, 0);
    this.add.circle(410, 56, 26, 0xffffff, 0.08).setStrokeStyle(2, 0xffffff, 0.3);
    this.nextImg = this.add.image(410, 56, 'tier' + this.nextTier);

    // the world best loads in the background and updates the HUD when it arrives
    this.worldAtStart = WorldBest.value;
    const stop = WorldBest.onChange((v) => {
      if (this.worldAtStart === null) this.worldAtStart = v;
      this.worldText.setText(String(Math.max(v, this.score)));
    });
    this.events.once('shutdown', stop);
    WorldBest.load();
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
    Sound.init();
    this.spawn(this.currentTier, this.clampAim(), DROP_Y);
    Sound.blip(300, 0.06, 'triangle', 0.08);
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
    if (WorldBest.value !== null && this.score > WorldBest.value) {
      this.worldText.setText(String(this.score));
    }
  }

  mergeFx(x, y, tier, king) {
    const t = TIERS[tier];
    const ring = this.add.circle(x, y, t.r, t.color, 0).setStrokeStyle(4, 0xffffff, 0.9);
    this.tweens.add({ targets: ring, scale: 1.7, alpha: 0, duration: 380, onComplete: () => ring.destroy() });

    const label = king ? 'KING COMBO! +' + KING_BONUS : (tier >= 3 ? t.name + '! ' : '') + '+' + t.points;
    const txt = this.add.text(x, y - t.r, label, {
      fontFamily: FONT, fontSize: tier >= 3 || king ? '22px' : '18px', color: '#ffffff',
    }).setOrigin(0.5).setStroke('#2a0f45', 6);
    this.tweens.add({ targets: txt, y: txt.y - 50, alpha: 0, duration: 900, onComplete: () => txt.destroy() });

    Sound.blip(220 + tier * 90, 0.16, 'sine', 0.18);
    if (tier >= 4 || king) this.cameras.main.shake(180, 0.004 + 0.002 * (tier - 3));
  }

  endGame() {
    if (this.isOver) return;
    this.isOver = true;
    this.preview.setVisible(false);
    this.guide.clear();
    const newBest = this.score > Store.get();
    if (newBest) Store.set(this.score);
    const prevWorld = this.worldAtStart;
    const worldRecord = prevWorld !== null && this.score > prevWorld;
    WorldBest.submit(this.score);
    this.matter.world.pause();
    Sound.blip(160, 0.5, 'sawtooth', 0.12);
    this.cameras.main.flash(250, 255, 80, 80);
    this.time.delayedCall(700, () => {
      this.scene.start('Over', { score: this.score, best: Math.max(this.score, Store.get()), newBest, worldRecord });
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
        this.mergeFx(x, y, tier + 1, false);
      } else {
        this.addScore(KING_BONUS);
        this.mergeFx(x, y, tier, true);
      }
    }

    // keyboard aiming
    if (this.cursors.left.isDown) this.aimX = this.clampAim() - 6;
    if (this.cursors.right.isDown) this.aimX = this.clampAim() + 6;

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
    this.dangerLine.setAlpha(near ? 0.5 + 0.5 * Math.abs(Math.sin(time / 90)) : 0.6);
  }
}
