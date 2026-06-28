export class DeathEater {
  x: number;
  y: number;
  vx: number;
  vy = 0;
  width = 44;
  height = 60;
  maxHp: number;
  hp: number;
  alive = true;
  cloakPhase = 0;
  isGiant: boolean;
  hitFlash = 0;
  wobblePhase: number;
  scale: number;

  constructor(x: number, y: number, speed: number, isGiant = false, hp?: number) {
    this.x = x;
    this.y = y;
    this.isGiant = isGiant;
    this.vx = -speed;
    this.maxHp = hp ?? (isGiant ? 2 : 1);
    this.hp = this.maxHp;
    this.scale = isGiant ? 1.6 : 1;
    this.wobblePhase = Math.random() * Math.PI * 2;
  }

  update(dt: number, playerY: number) {
    this.cloakPhase += dt * 3.5;
    this.wobblePhase += dt * 2.5;

    const dy = playerY - this.y;
    const absDy = Math.abs(dy);
    const maxVy = this.isGiant ? 145 : 125;

    if (absDy > 8) {
      const targetVy = Math.sign(dy) * Math.min(absDy * 2.5, maxVy);
      this.vy += (targetVy - this.vy) * Math.min(dt * 5, 1);
    } else {
      this.vy *= 0.85;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt + Math.sin(this.wobblePhase) * 0.4 * dt * 60;

    if (this.hitFlash > 0) this.hitFlash -= dt;
  }

  takeDamage(amount = 1) {
    this.hp -= amount;
    this.hitFlash = 0.18;
    if (this.hp <= 0) this.alive = false;
    return !this.alive;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const cx = this.x;
    const cy = this.y;

    ctx.save();
    if (this.hitFlash > 0) ctx.filter = 'brightness(4)';

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(this.scale, this.scale);
    this.drawBody(ctx);
    ctx.restore();

    if (this.maxHp > 1) this.drawHealthBar(ctx, cx, cy);
    ctx.restore();
  }

  private drawBody(ctx: CanvasRenderingContext2D) {
    const sway = Math.sin(this.cloakPhase) * 5;
    const flutter = Math.sin(this.cloakPhase * 1.6) * 3;
    const breathe = Math.sin(this.cloakPhase * 0.8) * 1.5;

    // ── DARK AURA (drawn first, behind everything) ──
    const auraAlpha = 0.10 + 0.07 * Math.sin(this.cloakPhase * 2);
    const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 36);
    aura.addColorStop(0, `rgba(100,0,160,${auraAlpha * 1.4})`);
    aura.addColorStop(0.5, `rgba(60,0,100,${auraAlpha})`);
    aura.addColorStop(1, 'transparent');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── DARK HOOD ──
    ctx.fillStyle = '#020009';
    ctx.beginPath();
    ctx.moveTo(-13, -28);
    ctx.bezierCurveTo(-20, -42, -7, -48, 0, -46);
    ctx.bezierCurveTo(7, -48, 20, -42, 13, -28);
    ctx.fill();
    // Hood inner shadow
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.beginPath();
    ctx.ellipse(0, -37, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hood rim highlight
    ctx.strokeStyle = 'rgba(40,10,80,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-13, -28);
    ctx.bezierCurveTo(-20, -42, -7, -48, 0, -46);
    ctx.bezierCurveTo(7, -48, 20, -42, 13, -28);
    ctx.stroke();

    // ── LONG FLOWING CLOAK ──
    const cloakGrad = ctx.createLinearGradient(-22, -28, 22, 36);
    cloakGrad.addColorStop(0, '#04000e');
    cloakGrad.addColorStop(0.3, '#03000a');
    cloakGrad.addColorStop(0.7, '#020007');
    cloakGrad.addColorStop(1, '#010004');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(-13, -27);
    ctx.bezierCurveTo(-25 + sway * 0.8, -14, -26 + sway, 8, -20 + sway * 0.6, 32 + breathe);
    ctx.bezierCurveTo(-12 + sway * 0.3, 40, -5, 42, 0, 42);
    ctx.bezierCurveTo(5, 42, 12 - sway * 0.3, 40, 20 - sway * 0.6, 32 + breathe);
    ctx.bezierCurveTo(26 - sway, 8, 25 - sway * 0.8, -14, 13, -27);
    ctx.fill();
    // Cloak edge shimmer
    ctx.strokeStyle = 'rgba(70,20,130,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Billowing hem with flutter
    ctx.fillStyle = '#03000a';
    ctx.beginPath();
    ctx.moveTo(-20 + sway * 0.6, 32 + breathe);
    ctx.bezierCurveTo(-26 + sway + flutter, 40, -16 + sway * 0.5, 46, -8, 44);
    ctx.bezierCurveTo(-2, 42, 2, 42, 8, 44);
    ctx.bezierCurveTo(16 - sway * 0.5, 46, 26 - sway - flutter, 40, 20 - sway * 0.6, 32 + breathe);
    ctx.fill();

    // Cloak fold details
    ctx.strokeStyle = 'rgba(30,0,60,0.4)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 2; i++) {
      const foldX = (i === 0 ? -8 : 6) + sway * 0.3;
      ctx.beginPath();
      ctx.moveTo(foldX, -20);
      ctx.bezierCurveTo(foldX - 2, 0, foldX, 14, foldX + 1, 32);
      ctx.stroke();
    }

    // ── SKULL MASK ──
    // Mask shape (slightly wider at cheeks, narrower at jaw — more skull-like)
    const maskGrad = ctx.createRadialGradient(-4, -22, 2, 0, -20, 13);
    maskGrad.addColorStop(0, '#f5f2e6');
    maskGrad.addColorStop(0.5, '#e0ddd0');
    maskGrad.addColorStop(0.85, '#c8c4b5');
    maskGrad.addColorStop(1, '#b0ac9e');
    ctx.fillStyle = maskGrad;
    ctx.beginPath();
    ctx.moveTo(0, -33);
    ctx.bezierCurveTo(7, -33, 13, -28, 13, -22);
    ctx.bezierCurveTo(13, -16, 10, -11, 7, -9);
    ctx.bezierCurveTo(5, -8, 2, -7, 0, -7);
    ctx.bezierCurveTo(-2, -7, -5, -8, -7, -9);
    ctx.bezierCurveTo(-10, -11, -13, -16, -13, -22);
    ctx.bezierCurveTo(-13, -28, -7, -33, 0, -33);
    ctx.fill();
    // Mask outer outline
    ctx.strokeStyle = '#a8a498';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Age cracks and surface detail
    ctx.strokeStyle = 'rgba(90,88,80,0.35)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(-2, -32);
    ctx.bezierCurveTo(-1, -28, -3, -25, -2, -22);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5, -30);
    ctx.bezierCurveTo(6, -26, 4, -23, 5, -20);
    ctx.stroke();

    // Brow ridge (gives more skull-like appearance)
    ctx.fillStyle = '#e0ddd0';
    ctx.beginPath();
    ctx.ellipse(-5, -27, 4.5, 2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(5, -27, 4.5, 2, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // ── HOLLOW EYE SOCKETS (large, deep) ──
    ctx.fillStyle = '#050010';
    ctx.beginPath();
    ctx.ellipse(-4.5, -22, 4.5, 5.5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4.5, -22, 4.5, 5.5, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Purple glowing pupils — intense
    const leftGlowOuter = ctx.createRadialGradient(-4.5, -22, 0, -4.5, -22, 5);
    leftGlowOuter.addColorStop(0, 'rgba(180,0,255,0.9)');
    leftGlowOuter.addColorStop(0.4, 'rgba(120,0,180,0.65)');
    leftGlowOuter.addColorStop(0.8, 'rgba(60,0,100,0.3)');
    leftGlowOuter.addColorStop(1, 'transparent');
    ctx.fillStyle = leftGlowOuter;
    ctx.beginPath();
    ctx.ellipse(-4.5, -22, 4.5, 5.5, -0.15, 0, Math.PI * 2);
    ctx.fill();

    const rightGlowOuter = ctx.createRadialGradient(4.5, -22, 0, 4.5, -22, 5);
    rightGlowOuter.addColorStop(0, 'rgba(180,0,255,0.9)');
    rightGlowOuter.addColorStop(0.4, 'rgba(120,0,180,0.65)');
    rightGlowOuter.addColorStop(0.8, 'rgba(60,0,100,0.3)');
    rightGlowOuter.addColorStop(1, 'transparent');
    ctx.fillStyle = rightGlowOuter;
    ctx.beginPath();
    ctx.ellipse(4.5, -22, 4.5, 5.5, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Eye glow aura (bleeds outside socket)
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.18 * Math.sin(this.cloakPhase * 2.5);
    ctx.shadowColor = '#aa00ff';
    ctx.shadowBlur = 10;
    ctx.fillStyle = 'rgba(150,0,255,0.5)';
    ctx.beginPath();
    ctx.arc(-4.5, -22, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(4.5, -22, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ── NASAL BONE (no flesh, just bony ridge) ──
    ctx.fillStyle = '#d8d4c8';
    ctx.beginPath();
    ctx.moveTo(-2, -16);
    ctx.lineTo(-2.5, -12);
    ctx.lineTo(2.5, -12);
    ctx.lineTo(2, -16);
    ctx.closePath();
    ctx.fill();

    // ── RICTUS GRIN (skull teeth) ──
    ctx.fillStyle = '#f2eee0';
    const teethX = [-5.5, -3.5, -1.5, 0.5, 2.5, 4.5];
    for (const tx of teethX) {
      ctx.fillRect(tx, -11, 1.8, 4.5);
    }
    // Gum lines / gaps
    ctx.fillStyle = '#080012';
    ctx.fillRect(-6.2, -11, 13, 1); // top gum
    for (let i = 0; i < teethX.length - 1; i++) {
      ctx.fillRect(teethX[i] + 1.8, -10.5, 0.4, 3.5); // gaps between teeth
    }
    ctx.fillRect(-6.2, -8.5, 13, 1.2); // shadow under teeth

    // ── SKELETAL GLOVED HANDS ──
    ctx.fillStyle = '#040010';
    ctx.beginPath();
    ctx.ellipse(-17 + sway * 0.4, 6, 4.5, 7, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(17 - sway * 0.4, 6, 4.5, 7, 0.35, 0, Math.PI * 2);
    ctx.fill();
    // Long bony fingers (left hand)
    ctx.strokeStyle = '#1a0030';
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const fx = -17 + sway * 0.4 + (i - 1.5) * 2.8;
      const flen = 5 + (i === 0 || i === 3 ? -1 : 1);
      ctx.beginPath();
      ctx.moveTo(fx, 2);
      ctx.lineTo(fx, 2 - flen);
      ctx.stroke();
      // Knuckle bump
      ctx.fillStyle = '#200038';
      ctx.beginPath();
      ctx.arc(fx, 2 - flen * 0.5, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Right hand fingers
    for (let i = 0; i < 4; i++) {
      const fx = 17 - sway * 0.4 + (i - 1.5) * 2.8;
      const flen = 5 + (i === 0 || i === 3 ? -1 : 1);
      ctx.strokeStyle = '#1a0030';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(fx, 2);
      ctx.lineTo(fx, 2 - flen);
      ctx.stroke();
      ctx.fillStyle = '#200038';
      ctx.beginPath();
      ctx.arc(fx, 2 - flen * 0.5, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawHealthBar(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    const bw = 50 * this.scale;
    const bh = 5;
    const bx = cx - bw / 2;
    const by = cy - (this.height * this.scale) / 2 - 14;
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = '#2a0010';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#cc0022';
    ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), bh);
  }

  getBounds() {
    const s = this.scale;
    return {
      x: this.x - (this.width * s * 0.4),
      y: this.y - (this.height * s * 0.45),
      width: this.width * s * 0.8,
      height: this.height * s * 0.9,
    };
  }
}
