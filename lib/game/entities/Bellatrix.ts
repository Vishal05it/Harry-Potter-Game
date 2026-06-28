import { Projectile } from '../Projectile';

export type BellatrixState = 'patrol' | 'shoot' | 'jump' | 'return';

export class Bellatrix {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  width = 48;
  height = 70;
  maxHp = 30;
  hp = 30;
  alive = true;
  state: BellatrixState = 'patrol';
  stateTimer = 0;
  shootTimer = 0;
  jumpTimer = 0;
  patrolDir = -1;
  animPhase = 0;
  hairPhase = 0;
  jumpTarget: { x: number; y: number } | null = null;
  jumpStartPos: { x: number; y: number } | null = null;
  jumpProgress = 0;
  hitFlash = 0;
  onJumpConnect: (() => void) | null = null;
  onLaugh: (() => void) | null = null;

  private readonly PATROL_SPEED = 95;
  private readonly JUMP_DURATION = 0.6;
  private readonly PATROL_RANGE = 180;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.baseX = x;
    this.baseY = y;
  }

  update(dt: number, playerX: number, playerY: number, canvasWidth: number): Projectile[] {
    this.animPhase += dt * 4;
    this.hairPhase += dt * 5;
    if (this.hitFlash > 0) this.hitFlash -= dt;

    const projectiles: Projectile[] = [];
    this.stateTimer += dt;
    this.shootTimer += dt;
    this.jumpTimer += dt;

    if (this.state === 'patrol') {
      this.x += this.patrolDir * this.PATROL_SPEED * dt;
      if (Math.abs(this.x - this.baseX) > this.PATROL_RANGE) this.patrolDir *= -1;

      if (this.shootTimer > 2.5) {
        this.shootTimer = 0;
        this.state = 'shoot';
        this.stateTimer = 0;
      }
      if (this.jumpTimer > 5 + Math.random() * 4) {
        this.jumpTimer = 0;
        this.state = 'jump';
        this.jumpStartPos = { x: this.x, y: this.y };
        this.jumpTarget = { x: playerX, y: playerY };
        this.jumpProgress = 0;
        if (this.onLaugh) this.onLaugh();
      }
    } else if (this.state === 'shoot') {
      if (this.stateTimer >= 0.5) {
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const speed = 7;
        projectiles.push(new Projectile(
          this.x - 28, this.y - 5,
          (dx / dist) * speed, (dy / dist) * speed,
          'enemy', '#ff1155', '#ff0044'
        ));
        this.state = 'patrol';
        this.stateTimer = 0;
      }
    } else if (this.state === 'jump') {
      if (this.jumpStartPos && this.jumpTarget) {
        this.jumpProgress = Math.min(1, this.jumpProgress + dt / this.JUMP_DURATION);
        const t = this.jumpProgress;
        const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        this.x = this.jumpStartPos.x + (this.jumpTarget.x - this.jumpStartPos.x) * ease;
        this.y = this.jumpStartPos.y + (this.jumpTarget.y - this.jumpStartPos.y) * ease - Math.sin(t * Math.PI) * 90;
        if (this.jumpProgress >= 1) { this.state = 'return'; this.stateTimer = 0; }
      }
    } else if (this.state === 'return') {
      const dx = this.baseX - this.x;
      const dy = this.baseY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 5) {
        const spd = 220 * dt;
        this.x += (dx / dist) * spd;
        this.y += (dy / dist) * spd;
      } else {
        this.state = 'patrol';
        this.stateTimer = 0;
      }
    }

    this.x = Math.max(canvasWidth * 0.38, Math.min(canvasWidth - 55, this.x));
    return projectiles;
  }

  takeDamage() {
    this.hp = Math.max(0, this.hp - 1);
    this.hitFlash = 0.15;
    if (this.hp <= 0) this.alive = false;
    return !this.alive;
  }

  isJumping(): boolean { return this.state === 'jump'; }

  draw(ctx: CanvasRenderingContext2D) {
    const cx = this.x;
    const cy = this.y + Math.sin(this.animPhase) * 2.5;

    ctx.save();
    if (this.hitFlash > 0) ctx.filter = 'brightness(4)';
    this.drawBody(ctx, cx, cy);
    ctx.restore();
    this.drawHealthBar(ctx, cx, cy);
    this.drawName(ctx, cx, cy);
  }

  private drawBody(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    // ── OUTER DARK AURA ──
    const auraAlpha = 0.1 + 0.07 * Math.sin(this.animPhase * 2);
    const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 45);
    aura.addColorStop(0, `rgba(160,0,90,${auraAlpha})`);
    aura.addColorStop(0.6, `rgba(80,0,50,${auraAlpha * 0.6})`);
    aura.addColorStop(1, 'transparent');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 45, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── WILD HAIR MASS (behind everything) ──
    // Main dark hair cloud
    ctx.fillStyle = '#060010';
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy - 28, 22, 24, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Wild hair strands — 12 strands in all directions
    const strands = [
      { dx: -20, dy: -22, len: 26, angle: -0.9, w: 3.0 },
      { dx: -15, dy: -28, len: 22, angle: -0.55, w: 2.8 },
      { dx: -8,  dy: -32, len: 20, angle: -0.2, w: 2.5 },
      { dx: 0,   dy: -33, len: 18, angle: 0.0,  w: 2.4 },
      { dx: 8,   dy: -31, len: 22, angle: 0.2,  w: 2.6 },
      { dx: 15,  dy: -26, len: 26, angle: 0.55, w: 2.8 },
      { dx: 22,  dy: -18, len: 22, angle: 0.9,  w: 2.6 },
      { dx: 26,  dy: -6,  len: 18, angle: 1.2,  w: 2.2 },
      { dx: 24,  dy: 4,   len: 14, angle: 1.4,  w: 2.0 },
      { dx: -24, dy: -4,  len: 16, angle: -1.3, w: 2.2 },
      { dx: -26, dy: 4,   len: 14, angle: -1.5, w: 2.0 },
      { dx: -10, dy: -35, len: 24, angle: -0.35, w: 2.0 },
    ];
    strands.forEach(({ dx, dy, len, angle, w }) => {
      const wave = Math.sin(this.hairPhase + angle * 1.3) * 5;
      const wave2 = Math.sin(this.hairPhase * 0.7 + angle) * 3;
      ctx.strokeStyle = `rgba(8,0,16,${0.85 + Math.random() * 0.15})`;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy + dy);
      ctx.bezierCurveTo(
        cx + dx + Math.cos(angle) * len * 0.45 + wave,
        cy + dy + Math.sin(angle) * len * 0.45 - 6 + wave2,
        cx + dx + Math.cos(angle) * len * 0.8 + wave * 1.2,
        cy + dy + Math.sin(angle) * len * 0.8 + wave2 * 0.8,
        cx + dx + Math.cos(angle) * len + wave * 1.5,
        cy + dy + Math.sin(angle) * len + wave2
      );
      ctx.stroke();
    });

    // ── DARK VICTORIAN DRESS / CORSET BODY ──
    const dressGrad = ctx.createLinearGradient(cx - 18, cy - 24, cx + 16, cy + 32);
    dressGrad.addColorStop(0, '#1e0028');
    dressGrad.addColorStop(0.3, '#150020');
    dressGrad.addColorStop(0.7, '#0c0016');
    dressGrad.addColorStop(1, '#06000c');
    ctx.fillStyle = dressGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 24);
    ctx.bezierCurveTo(cx - 18, cy - 10, cx - 16, cy + 12, cx - 10, cy + 32);
    ctx.lineTo(cx + 8, cy + 32);
    ctx.bezierCurveTo(cx + 14, cy + 12, cx + 15, cy - 10, cx + 11, cy - 24);
    ctx.closePath();
    ctx.fill();
    // Dress left edge highlight
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#aa0060';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 24);
    ctx.bezierCurveTo(cx - 17, cy - 10, cx - 15, cy + 10, cx - 9, cy + 32);
    ctx.lineTo(cx - 6, cy + 32);
    ctx.bezierCurveTo(cx - 12, cy + 10, cx - 14, cy - 10, cx - 9, cy - 24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Corset lacing (X-pattern in crimson)
    ctx.strokeStyle = 'rgba(200,0,80,0.65)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const rowY = cy - 20 + i * 6;
      ctx.beginPath();
      ctx.moveTo(cx - 5, rowY);
      ctx.lineTo(cx - 1, rowY + 3);
      ctx.moveTo(cx + 3, rowY);
      ctx.lineTo(cx - 1, rowY + 3);
      ctx.stroke();
    }
    // Dress hem detail
    ctx.strokeStyle = 'rgba(120,0,60,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 24);
    ctx.bezierCurveTo(cx - 18, cy - 10, cx - 16, cy + 12, cx - 10, cy + 32);
    ctx.stroke();

    // ── PALE FACE ──
    const faceGrad = ctx.createRadialGradient(cx - 3, cy - 32, 3, cx, cy - 30, 13);
    faceGrad.addColorStop(0, '#f0dcc8');
    faceGrad.addColorStop(0.5, '#d8c0a0');
    faceGrad.addColorStop(0.85, '#c0a888');
    faceGrad.addColorStop(1, '#a88860');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 30, 11.5, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Jawline definition
    ctx.fillStyle = 'rgba(100,50,20,0.15)';
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy - 22, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair framing face closely
    ctx.fillStyle = '#060010';
    ctx.beginPath();
    ctx.ellipse(cx - 12.5, cy - 29, 5.5, 13, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 13, cy - 28, 5, 12, 0.22, 0, Math.PI * 2);
    ctx.fill();

    // ── CRAZED WIDE EYES (unhinged) ──
    // Eye whites — unnaturally wide
    ctx.fillStyle = '#f8f4f0';
    ctx.beginPath();
    ctx.ellipse(cx - 4.2, cy - 30, 5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 4.2, cy - 30, 5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dark iris (nearly black, very dark)
    ctx.fillStyle = '#12000e';
    ctx.beginPath();
    ctx.arc(cx - 4.2, cy - 30, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4.2, cy - 30, 3.2, 0, Math.PI * 2);
    ctx.fill();
    // Pinpoint pupils
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(cx - 4.2, cy - 30, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4.2, cy - 30, 1.5, 0, Math.PI * 2);
    ctx.fill();
    // Manic glint
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(cx - 2.8, cy - 31.2, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 5.5, cy - 31.2, 0.9, 0, Math.PI * 2);
    ctx.fill();
    // Haunted under-eye circles
    ctx.fillStyle = 'rgba(90,0,50,0.4)';
    ctx.beginPath();
    ctx.ellipse(cx - 4.2, cy - 26.5, 4.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 4.2, cy - 26.5, 4.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── ARCHED MENACING EYEBROWS ──
    ctx.strokeStyle = '#08000e';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 35.5);
    ctx.quadraticCurveTo(cx - 4.5, cy - 38, cx - 0.5, cy - 35);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 0.5, cy - 35);
    ctx.quadraticCurveTo(cx + 4.5, cy - 38, cx + 9, cy - 35.5);
    ctx.stroke();

    // ── NOSE ──
    ctx.fillStyle = 'rgba(160,100,60,0.25)';
    ctx.beginPath();
    ctx.moveTo(cx - 1, cy - 27);
    ctx.bezierCurveTo(cx - 2.5, cy - 23, cx - 2.5, cy - 20, cx, cy - 19);
    ctx.bezierCurveTo(cx + 2.5, cy - 20, cx + 2.5, cy - 23, cx + 1, cy - 27);
    ctx.fill();

    // ── MANIC SMILE (wide, disturbing) ──
    ctx.strokeStyle = '#bb0040';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy - 25, 6, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.stroke();
    // Red lip tinge
    ctx.fillStyle = 'rgba(160,0,50,0.35)';
    ctx.beginPath();
    ctx.arc(cx, cy - 25, 6, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.lineTo(cx, cy - 24);
    ctx.closePath();
    ctx.fill();
    // Teeth glint
    ctx.fillStyle = 'rgba(250,245,240,0.7)';
    for (let i = 0; i < 5; i++) {
      const tx = cx - 4.5 + i * 2.2;
      ctx.fillRect(tx, cy - 24.5, 1.6, 2.5);
    }

    // ── WAND ARM (left, aggressive pointing pose) ──
    ctx.fillStyle = '#d0a888';
    ctx.beginPath();
    ctx.ellipse(cx - 17, cy - 9, 5.5, 10, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 20, cy - 16, 5, 0, Math.PI * 2);
    ctx.fill();
    // Fingers
    ctx.strokeStyle = '#b89060';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 22 + i * 1.5, cy - 17.5);
      ctx.lineTo(cx - 23 + i * 1.5, cy - 22);
      ctx.stroke();
    }

    // ── WAND ──
    ctx.strokeStyle = '#240e00';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 21, cy - 17);
    ctx.lineTo(cx - 40, cy - 9);
    ctx.stroke();
    // Wand grain
    ctx.strokeStyle = 'rgba(70,25,3,0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 25, cy - 16);
    ctx.lineTo(cx - 35, cy - 11);
    ctx.stroke();

    // ── WAND TIP — vivid pink glow ──
    const tipX = cx - 40;
    const tipY = cy - 9;
    const tipAlpha = 0.65 + 0.35 * Math.sin(this.animPhase * 3);
    ctx.save();
    ctx.shadowColor = '#ff0066';
    ctx.shadowBlur = 16;
    const wandGrad = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 16);
    wandGrad.addColorStop(0, `rgba(255, 20, 110, ${tipAlpha})`);
    wandGrad.addColorStop(0.35, `rgba(220, 0, 80, ${tipAlpha * 0.55})`);
    wandGrad.addColorStop(0.7, `rgba(150, 0, 50, ${tipAlpha * 0.25})`);
    wandGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = wandGrad;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawHealthBar(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    const bw = 95;
    const bh = 9;
    const bx = cx - bw / 2;
    const by = cy - this.height / 2 - 24;

    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
    ctx.fillStyle = '#1a001a';
    ctx.fillRect(bx, by, bw, bh);

    const pct = this.hp / this.maxHp;
    const col = pct > 0.6 ? '#cc00ff' : pct > 0.3 ? '#ff6600' : '#ff0033';
    ctx.fillStyle = col;
    ctx.fillRect(bx, by, bw * pct, bh);
    ctx.strokeStyle = '#660099';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = '#cc88ff';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.hp} / ${this.maxHp}`, cx, by - 2);
  }

  private drawName(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    ctx.save();
    ctx.fillStyle = '#dd44ff';
    ctx.font = 'bold 12px serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#aa00ff';
    ctx.shadowBlur = 8;
    ctx.fillText('Bellatrix Lestrange', cx, cy - this.height / 2 - 32);
    ctx.restore();
  }

  getBounds() {
    return {
      x: this.x - this.width * 0.4,
      y: this.y - this.height * 0.45,
      width: this.width * 0.8,
      height: this.height * 0.9,
    };
  }
}
