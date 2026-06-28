import { CharacterType } from '@/types/game';

export class Player {
  x: number;
  y: number;
  vx = 0;
  vy = 0;
  width = 52;
  height = 64;
  health = 100;
  maxHealth = 100;
  character: CharacterType;
  shootCooldown = 0;
  shootRate = 0.25;
  invincible = 0;
  bobPhase = 0;
  broomPhase = 0;
  wandGlow = 0;
  speed = 280;
  alive = true;
  hitFlash = 0;
  cloakPhase = 0;

  constructor(x: number, y: number, character: CharacterType) {
    this.x = x;
    this.y = y;
    this.character = character;
  }

  update(dt: number, keys: Set<string>, mouseVel?: { vx: number; vy: number }) {
    this.vx = 0;
    this.vy = 0;

    const hasArrowInput =
      keys.has('ArrowUp') || keys.has('ArrowDown') || keys.has('ArrowLeft') || keys.has('ArrowRight') ||
      keys.has('w') || keys.has('s') || keys.has('a') || keys.has('d');

    if (hasArrowInput) {
      if (keys.has('ArrowUp') || keys.has('w')) this.vy = -this.speed;
      if (keys.has('ArrowDown') || keys.has('s')) this.vy = this.speed;
      if (keys.has('ArrowLeft') || keys.has('a')) this.vx = -this.speed;
      if (keys.has('ArrowRight') || keys.has('d')) this.vx = this.speed;
    } else if (mouseVel) {
      this.vx = mouseVel.vx * this.speed;
      this.vy = mouseVel.vy * this.speed;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.invincible > 0) this.invincible -= dt;
    if (this.hitFlash > 0) this.hitFlash -= dt;

    this.bobPhase += dt * 2.5;
    this.broomPhase += dt * 4;
    this.cloakPhase += dt * 3;
    this.wandGlow = 0.6 + 0.4 * Math.sin(this.broomPhase);
  }

  constrain(minX: number, maxX: number, minY: number, maxY: number) {
    this.x = Math.max(minX + this.width / 2, Math.min(maxX - this.width / 2, this.x));
    this.y = Math.max(minY + this.height / 2, Math.min(maxY - this.height / 2, this.y));
  }

  takeDamage(amount: number) {
    if (this.invincible > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invincible = 1.5;
    this.hitFlash = 0.35;
    this.alive = this.health > 0;
    return true;
  }

  canShoot() { return this.shootCooldown <= 0; }

  shoot() {
    this.shootCooldown = this.shootRate;
    this.wandGlow = 1;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const bob = Math.sin(this.bobPhase) * 3.5;
    const cx = this.x;
    const cy = this.y + bob;

    const shouldFlash = this.hitFlash > 0 && Math.floor(this.hitFlash * 12) % 2 === 0;
    const shouldFade = this.invincible > 0 && this.hitFlash <= 0 && Math.floor(this.invincible * 8) % 2 === 0;

    if (shouldFlash || shouldFade) {
      ctx.save();
      ctx.globalAlpha = shouldFlash ? 0.3 : 0.5;
    }

    this.drawBroom(ctx, cx, cy);
    if (this.character === 'harry') {
      this.drawHarry(ctx, cx, cy);
    } else {
      this.drawDumbledore(ctx, cx, cy);
    }

    if (shouldFlash || shouldFade) ctx.restore();
  }

  private drawBroom(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    const broomY = cy + 16;
    const tilt = Math.sin(this.broomPhase) * 1.5;

    ctx.save();
    // Handle with wood grain gradient
    const handleGrad = ctx.createLinearGradient(cx - 34, broomY, cx + 36, broomY + 4);
    handleGrad.addColorStop(0, '#6a3010');
    handleGrad.addColorStop(0.2, '#9a5220');
    handleGrad.addColorStop(0.5, '#8a4418');
    handleGrad.addColorStop(0.8, '#7a3810');
    handleGrad.addColorStop(1, '#4a2008');
    ctx.fillStyle = handleGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 34, broomY - 2.5 + tilt);
    ctx.lineTo(cx + 38, broomY + 2.5 - tilt);
    ctx.lineTo(cx + 38, broomY + 6 - tilt);
    ctx.lineTo(cx - 34, broomY + 1.5 + tilt);
    ctx.closePath();
    ctx.fill();

    // Grain lines
    ctx.strokeStyle = 'rgba(45,18,4,0.45)';
    ctx.lineWidth = 0.6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 28 + i * 13, broomY - 1.5 + tilt);
      ctx.lineTo(cx - 22 + i * 13, broomY + 4 + tilt * 0.3);
      ctx.stroke();
    }

    // Binding
    const bindGrad = ctx.createLinearGradient(cx + 22, broomY - 2, cx + 32, broomY + 8);
    bindGrad.addColorStop(0, '#6a3815');
    bindGrad.addColorStop(1, '#3a1a06');
    ctx.fillStyle = bindGrad;
    ctx.fillRect(cx + 22, broomY - 2.5, 11, 9);
    ctx.fillStyle = '#9a5828';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(cx + 22, broomY - 2 + i * 1.4, 11, 0.7);
    }

    // Bristles
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const spread = (i - 6.5) * 3.2;
      const len = 16 + Math.abs(i - 6.5) * 1.4;
      ctx.strokeStyle = i % 2 === 0 ? '#9c7925' : '#7a5a12';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + 32, broomY + 2);
      ctx.quadraticCurveTo(cx + 37 + len * 0.25, broomY + spread * 0.3, cx + 38 + len, broomY + spread);
      ctx.stroke();
    }

    // Magic sparkle on broom
    const sparkAlpha = 0.18 + 0.14 * Math.sin(this.broomPhase * 2.2);
    ctx.fillStyle = `rgba(160, 210, 255, ${sparkAlpha})`;
    ctx.beginPath();
    ctx.arc(cx - 5, broomY + 1, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawHarry(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    ctx.save();

    // ── LEGS ──
    ctx.fillStyle = '#181828';
    ctx.beginPath();
    ctx.ellipse(cx - 7, cy + 23, 5.5, 10, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 24, 5, 9.5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // Shoes — dark leather
    ctx.fillStyle = '#0c0c14';
    ctx.beginPath();
    ctx.ellipse(cx - 8, cy + 31, 7, 3.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy + 32, 6.5, 3, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Shoe highlight
    ctx.fillStyle = 'rgba(50,50,80,0.3)';
    ctx.beginPath();
    ctx.ellipse(cx - 9, cy + 30, 4, 1.5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // ── HOGWARTS ROBES (body) ──
    const robeGrad = ctx.createLinearGradient(cx - 17, cy - 15, cx + 15, cy + 18);
    robeGrad.addColorStop(0, '#1e1e35');
    robeGrad.addColorStop(0.3, '#161628');
    robeGrad.addColorStop(0.7, '#0e0e1c');
    robeGrad.addColorStop(1, '#080812');
    ctx.fillStyle = robeGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 15);
    ctx.bezierCurveTo(cx - 18, cy - 7, cx - 17, cy + 9, cx - 11, cy + 19);
    ctx.lineTo(cx + 9, cy + 19);
    ctx.bezierCurveTo(cx + 14, cy + 9, cx + 13, cy - 7, cx + 3, cy - 15);
    ctx.closePath();
    ctx.fill();

    // Robe left edge highlight
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#4444aa';
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 15);
    ctx.bezierCurveTo(cx - 16, cy - 7, cx - 15, cy + 7, cx - 10, cy + 19);
    ctx.lineTo(cx - 7, cy + 19);
    ctx.bezierCurveTo(cx - 12, cy + 7, cx - 14, cy - 7, cx - 3, cy - 15);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Robe creases
    ctx.strokeStyle = 'rgba(50,50,100,0.5)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx - 1, cy - 13);
    ctx.bezierCurveTo(cx - 2, cy + 2, cx - 1, cy + 11, cx, cy + 19);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 4, cy - 11);
    ctx.bezierCurveTo(cx + 5, cy + 2, cx + 4, cy + 9, cx + 3, cy + 19);
    ctx.stroke();

    // Robe collar (white shirt visible)
    ctx.fillStyle = '#dddde0';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 13);
    ctx.lineTo(cx - 1, cy - 9);
    ctx.lineTo(cx + 1, cy - 9);
    ctx.lineTo(cx + 2, cy - 13);
    ctx.closePath();
    ctx.fill();

    // ── GRYFFINDOR TIE (red/gold) ──
    ctx.fillStyle = '#9a0000';
    ctx.beginPath();
    ctx.moveTo(cx - 2.5, cy - 12);
    ctx.lineTo(cx + 2.5, cy - 12);
    ctx.lineTo(cx + 1.5, cy + 3);
    ctx.lineTo(cx, cy + 5);
    ctx.lineTo(cx - 1.5, cy + 3);
    ctx.closePath();
    ctx.fill();
    // Gold stripes
    ctx.fillStyle = '#DAA520';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(cx - 2.2, cy - 11 + i * 3, 4.5, 0.9);
    }

    // ── LEFT ARM (holding broom) ──
    ctx.fillStyle = '#e8b080';
    ctx.beginPath();
    ctx.ellipse(cx - 13, cy, 5.5, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();

    // ── HEAD — oval with gradient shading ──
    const headGrad = ctx.createRadialGradient(cx - 4, cy - 25, 3, cx, cy - 22, 13);
    headGrad.addColorStop(0, '#ffd8a8');
    headGrad.addColorStop(0.45, '#f2b880');
    headGrad.addColorStop(0.75, '#d49050');
    headGrad.addColorStop(1, '#b87030');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 22, 11.5, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chin definition
    ctx.fillStyle = 'rgba(200,140,60,0.15)';
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy - 14, 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── EAR ──
    ctx.fillStyle = '#f2b880';
    ctx.beginPath();
    ctx.ellipse(cx - 11.5, cy - 22, 3.2, 4.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d49050';
    ctx.beginPath();
    ctx.ellipse(cx - 11.5, cy - 22, 1.6, 2.8, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // ── MESSY BLACK HAIR ──
    // Main hair mass (top of head)
    const hairGrad = ctx.createRadialGradient(cx - 2, cy - 30, 2, cx, cy - 27, 15);
    hairGrad.addColorStop(0, '#1e1005');
    hairGrad.addColorStop(0.5, '#0e0803');
    hairGrad.addColorStop(1, '#050401');
    ctx.fillStyle = hairGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 25);
    ctx.bezierCurveTo(cx - 14, cy - 34, cx - 7, cy - 40, cx, cy - 38);
    ctx.bezierCurveTo(cx + 7, cy - 40, cx + 14, cy - 34, cx + 12, cy - 25);
    ctx.bezierCurveTo(cx + 10, cy - 22, cx + 8, cy - 21, cx + 10, cy - 22);
    ctx.fill();

    // Front tuft (iconic messy front)
    ctx.fillStyle = '#120802';
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 30);
    ctx.bezierCurveTo(cx - 12, cy - 40, cx - 4, cy - 44, cx + 1, cy - 38);
    ctx.bezierCurveTo(cx + 4, cy - 44, cx + 11, cy - 41, cx + 8, cy - 30);
    ctx.fill();

    // Individual hair strands
    ctx.strokeStyle = '#1a0c02';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    // Stray strand up
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 36);
    ctx.bezierCurveTo(cx - 6, cy - 44, cx + 1, cy - 47, cx + 3, cy - 41);
    ctx.stroke();
    // Side strand left
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 27);
    ctx.bezierCurveTo(cx - 14, cy - 22, cx - 16, cy - 18, cx - 13, cy - 17);
    ctx.stroke();
    // Side strand right
    ctx.beginPath();
    ctx.moveTo(cx + 9, cy - 28);
    ctx.bezierCurveTo(cx + 13, cy - 23, cx + 14, cy - 19, cx + 12, cy - 18);
    ctx.stroke();
    // Top strand
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + 3, cy - 38);
    ctx.bezierCurveTo(cx + 7, cy - 45, cx + 2, cy - 48, cx - 2, cy - 43);
    ctx.stroke();

    // Sideburns
    ctx.fillStyle = '#120802';
    ctx.beginPath();
    ctx.ellipse(cx - 10.5, cy - 22, 3.2, 6.5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 10.5, cy - 22, 3, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // ── ROUND GLASSES ──
    ctx.strokeStyle = '#282828';
    ctx.lineWidth = 2.2;
    // Left lens
    ctx.beginPath();
    ctx.arc(cx - 4.5, cy - 22, 4.8, 0, Math.PI * 2);
    ctx.stroke();
    // Right lens
    ctx.beginPath();
    ctx.arc(cx + 4.5, cy - 22, 4.8, 0, Math.PI * 2);
    ctx.stroke();
    // Bridge
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 0.7, cy - 22.5);
    ctx.lineTo(cx + 0.7, cy - 22.5);
    ctx.stroke();
    // Temple arms
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 9.3, cy - 23);
    ctx.bezierCurveTo(cx - 11, cy - 22.5, cx - 12.5, cy - 21, cx - 12, cy - 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 9.3, cy - 23);
    ctx.bezierCurveTo(cx + 11, cy - 22.5, cx + 12.5, cy - 21, cx + 12, cy - 20);
    ctx.stroke();
    // Lens tint — blue-grey
    ctx.fillStyle = 'rgba(120,180,255,0.07)';
    ctx.beginPath();
    ctx.arc(cx - 4.5, cy - 22, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4.5, cy - 22, 4.8, 0, Math.PI * 2);
    ctx.fill();
    // Lens shine
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy - 24, 1.8, 0.9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy - 24, 1.8, 0.9, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // ── EYES (through glasses) ──
    ctx.fillStyle = '#3d2215';
    ctx.beginPath();
    ctx.arc(cx - 4.5, cy - 22, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4.5, cy - 22, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(cx - 4.5, cy - 22, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4.5, cy - 22, 1.4, 0, Math.PI * 2);
    ctx.fill();
    // Eye highlight
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(cx - 3.6, cy - 22.9, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 5.4, cy - 22.9, 0.7, 0, Math.PI * 2);
    ctx.fill();

    // ── LIGHTNING BOLT SCAR ──
    ctx.save();
    ctx.shadowColor = '#ff6600';
    ctx.shadowBlur = 7;
    ctx.strokeStyle = '#ee3300';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 1.5, cy - 32);
    ctx.lineTo(cx + 2, cy - 28.5);
    ctx.lineTo(cx - 1.5, cy - 25.5);
    ctx.lineTo(cx + 2, cy - 22.5);
    ctx.stroke();
    // Brighter inner scar
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffaa55';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();

    // ── WAND ARM (right, extended forward-upward) ──
    ctx.fillStyle = '#eab070';
    ctx.beginPath();
    ctx.ellipse(cx + 14, cy - 8, 5.5, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Hand
    ctx.fillStyle = '#f0b880';
    ctx.beginPath();
    ctx.arc(cx + 18, cy - 15, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Fingers wrapped around wand
    ctx.strokeStyle = '#d89858';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + 16 + i * 1.5, cy - 16.5);
      ctx.lineTo(cx + 15 + i * 1.5, cy - 21);
      ctx.stroke();
    }

    // ── WAND (holly wood) ──
    const wandGrad = ctx.createLinearGradient(cx + 18, cy - 15, cx + 40, cy - 24);
    wandGrad.addColorStop(0, '#7a5030');
    wandGrad.addColorStop(0.5, '#9a6840');
    wandGrad.addColorStop(1, '#604020');
    ctx.strokeStyle = '#7a4c28';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 18, cy - 15);
    ctx.lineTo(cx + 40, cy - 24);
    ctx.stroke();
    // Wood grain
    ctx.strokeStyle = 'rgba(160,100,40,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + 22, cy - 17);
    ctx.lineTo(cx + 30, cy - 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 28, cy - 19);
    ctx.lineTo(cx + 36, cy - 22);
    ctx.stroke();

    // ── WAND TIP GLOW (golden) ──
    const tipX = cx + 40;
    const tipY = cy - 24;
    ctx.save();
    ctx.shadowColor = '#ffaa00';
    ctx.shadowBlur = 12;
    const tipGrad = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 16);
    tipGrad.addColorStop(0, `rgba(255, 240, 100, ${this.wandGlow})`);
    tipGrad.addColorStop(0.3, `rgba(255, 180, 20, ${this.wandGlow * 0.7})`);
    tipGrad.addColorStop(0.65, `rgba(255, 100, 0, ${this.wandGlow * 0.3})`);
    tipGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = tipGrad;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffc0';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  private drawDumbledore(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    ctx.save();

    // ── LEGS (below broom) ──
    ctx.fillStyle = '#1e0838';
    ctx.beginPath();
    ctx.ellipse(cx - 7, cy + 23, 5.5, 10, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy + 24, 5, 9.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e041a';
    ctx.beginPath();
    ctx.ellipse(cx - 8, cy + 31, 7, 3.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 4, cy + 32, 6.5, 3, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // ── TALL POINTED WIZARD HAT ──
    // Hat shadow/base
    ctx.fillStyle = '#1a0030';
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy - 24);
    ctx.lineTo(cx - 1, cy - 55);
    ctx.lineTo(cx + 1, cy - 55);
    ctx.lineTo(cx + 14, cy - 24);
    ctx.closePath();
    ctx.fill();
    // Hat main
    const hatGrad = ctx.createLinearGradient(cx - 14, cy - 55, cx + 13, cy - 24);
    hatGrad.addColorStop(0, '#260050');
    hatGrad.addColorStop(0.4, '#1c0040');
    hatGrad.addColorStop(1, '#12002a');
    ctx.fillStyle = hatGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 24);
    ctx.lineTo(cx - 1, cy - 53);
    ctx.lineTo(cx + 1, cy - 53);
    ctx.lineTo(cx + 12, cy - 24);
    ctx.closePath();
    ctx.fill();
    // Hat sheen (left side catches light)
    ctx.fillStyle = 'rgba(140,70,220,0.22)';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 24);
    ctx.lineTo(cx - 1, cy - 53);
    ctx.lineTo(cx + 3, cy - 45);
    ctx.lineTo(cx - 3, cy - 24);
    ctx.closePath();
    ctx.fill();
    // Hat brim
    const brimGrad = ctx.createLinearGradient(cx - 17, cy - 24, cx + 16, cy - 19);
    brimGrad.addColorStop(0, '#1c0034');
    brimGrad.addColorStop(0.5, '#3c0064');
    brimGrad.addColorStop(1, '#1c0034');
    ctx.fillStyle = brimGrad;
    ctx.beginPath();
    ctx.ellipse(cx - 0.5, cy - 23.5, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(100,50,180,0.5)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // Hat band
    ctx.fillStyle = '#400080';
    ctx.fillRect(cx - 12, cy - 28, 23, 4);
    // Hat star and moon decorations
    ctx.fillStyle = 'rgba(220,175,45,0.85)';
    ctx.font = '8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', cx - 5, cy - 41);
    ctx.fillText('☾', cx + 5, cy - 33);
    ctx.font = '5px sans-serif';
    ctx.fillText('✦', cx - 2, cy - 48);
    ctx.fillText('·', cx + 3, cy - 30);

    // ── PURPLE ROBES ──
    const robeGrad = ctx.createLinearGradient(cx - 22, cy - 22, cx + 18, cy + 22);
    robeGrad.addColorStop(0, '#38085c');
    robeGrad.addColorStop(0.35, '#280448');
    robeGrad.addColorStop(0.7, '#1a0232');
    robeGrad.addColorStop(1, '#0e0118');
    ctx.fillStyle = robeGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 22);
    ctx.bezierCurveTo(cx - 22, cy - 12, cx - 24, cy + 10, cx - 16, cy + 22);
    ctx.lineTo(cx + 13, cy + 22);
    ctx.bezierCurveTo(cx + 21, cy + 10, cx + 20, cy - 12, cx + 5, cy - 22);
    ctx.closePath();
    ctx.fill();
    // Robe sheen on left
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#8844cc';
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 22);
    ctx.bezierCurveTo(cx - 20, cy - 12, cx - 22, cy + 8, cx - 14, cy + 22);
    ctx.lineTo(cx - 9, cy + 22);
    ctx.bezierCurveTo(cx - 17, cy + 8, cx - 18, cy - 12, cx - 3, cy - 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Robe star/moon patterns
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#e0b830';
    ctx.font = '7px sans-serif';
    ctx.textAlign = 'center';
    [[cx - 14, cy - 5], [cx + 10, cy - 9], [cx - 8, cy + 10], [cx + 12, cy + 6], [cx - 15, cy + 16]].forEach(([sx, sy]) => {
      ctx.fillText('✦', sx, sy);
    });
    ctx.restore();
    // Robe edge
    ctx.strokeStyle = 'rgba(130,60,220,0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 22);
    ctx.bezierCurveTo(cx - 22, cy - 12, cx - 24, cy + 10, cx - 16, cy + 22);
    ctx.stroke();

    // ── HEAD ──
    const headGrad = ctx.createRadialGradient(cx - 3, cy - 32, 3, cx, cy - 30, 12);
    headGrad.addColorStop(0, '#ecd8b8');
    headGrad.addColorStop(0.5, '#d8c0a0');
    headGrad.addColorStop(0.85, '#c0a882');
    headGrad.addColorStop(1, '#a89060');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 30, 11, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── DISTINCTIVE NOSE (long, slightly bulbous) ──
    ctx.fillStyle = '#c8a878';
    ctx.beginPath();
    ctx.moveTo(cx - 1.5, cy - 28);
    ctx.bezierCurveTo(cx - 3, cy - 24, cx - 3.5, cy - 20, cx - 2, cy - 18);
    ctx.bezierCurveTo(cx + 1, cy - 17, cx + 2.5, cy - 20, cx + 1.5, cy - 24);
    ctx.bezierCurveTo(cx + 1, cy - 26, cx + 1, cy - 28, cx - 1.5, cy - 28);
    ctx.fill();

    // ── WHITE HAIR (sides, flowing out from under hat) ──
    ctx.fillStyle = '#e5e5dd';
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy - 28, 4.5, 10, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 12, cy - 28, 4, 9.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Hair strands
    ctx.strokeStyle = '#d8d8d0';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 14 + i * 1.5, cy - 24);
      ctx.bezierCurveTo(cx - 16 + i, cy - 20, cx - 15 + i, cy - 18, cx - 13 + i, cy - 22);
      ctx.stroke();
    }

    // ── LONG WHITE BEARD (flowing down past body) ──
    const beardGrad = ctx.createLinearGradient(cx - 12, cy - 22, cx + 9, cy + 30);
    beardGrad.addColorStop(0, '#ececea');
    beardGrad.addColorStop(0.4, '#e0e0dc');
    beardGrad.addColorStop(0.75, '#d0d0cc');
    beardGrad.addColorStop(1, '#b8b8b4');
    ctx.fillStyle = beardGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 22);
    ctx.bezierCurveTo(cx - 15, cy - 8, cx - 18, cy + 12, cx - 10, cy + 30);
    ctx.bezierCurveTo(cx - 5, cy + 36, cx + 4, cy + 36, cx + 7, cy + 30);
    ctx.bezierCurveTo(cx + 14, cy + 12, cx + 12, cy - 8, cx + 8, cy - 22);
    ctx.closePath();
    ctx.fill();
    // Beard outer edge
    ctx.strokeStyle = 'rgba(180,180,175,0.4)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // Beard strand texture
    ctx.strokeStyle = '#c8c8c4';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 7 + i * 3.5, cy - 20);
      ctx.bezierCurveTo(cx - 8 + i * 3.5, cy, cx - 7 + i * 3.5, cy + 16, cx - 5 + i * 3.5, cy + 30);
      ctx.stroke();
    }

    // ── HALF-MOON SPECTACLES ──
    ctx.strokeStyle = '#9a8040';
    ctx.lineWidth = 1.8;
    // Bottom-half arcs (perched at nose)
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 31, 3.8, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 4, cy - 31, 3.8, 0, Math.PI);
    ctx.stroke();
    // Bridge
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 0.5, cy - 31.5);
    ctx.lineTo(cx + 0.5, cy - 31.5);
    ctx.stroke();
    // Temple arms
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - 7.8, cy - 31.5);
    ctx.bezierCurveTo(cx - 10, cy - 31, cx - 12, cy - 30, cx - 12, cy - 29);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 7.8, cy - 31.5);
    ctx.bezierCurveTo(cx + 10, cy - 31, cx + 12, cy - 30, cx + 12, cy - 29);
    ctx.stroke();
    // Lens tint
    ctx.fillStyle = 'rgba(180,200,255,0.06)';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 31, 3.8, 0, Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4, cy - 31, 3.8, 0, Math.PI);
    ctx.fill();

    // ── EYES (wise, kind) ──
    ctx.fillStyle = '#2a2060';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 33.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4, cy - 33.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 33.5, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4, cy - 33.5, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(cx - 3.2, cy - 34.2, 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4.8, cy - 34.2, 0.65, 0, Math.PI * 2);
    ctx.fill();

    // ── WAND ARM (right) ──
    ctx.fillStyle = '#d8c090';
    ctx.beginPath();
    ctx.ellipse(cx + 16, cy - 9, 5.5, 10.5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 19, cy - 17, 4.8, 0, Math.PI * 2);
    ctx.fill();
    // Fingers
    ctx.strokeStyle = '#c0a870';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + 17 + i * 1.5, cy - 19);
      ctx.lineTo(cx + 16 + i * 1.5, cy - 24);
      ctx.stroke();
    }

    // ── ELDER WAND (distinctive knob midway) ──
    ctx.strokeStyle = '#3a2005';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 20, cy - 18);
    ctx.lineTo(cx + 40, cy - 30);
    ctx.stroke();
    // Elder wand knob (signature feature)
    ctx.fillStyle = '#28180a';
    ctx.beginPath();
    ctx.arc(cx + 30, cy - 24, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a2c10';
    ctx.beginPath();
    ctx.arc(cx + 30, cy - 24, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Wand grain
    ctx.strokeStyle = 'rgba(90,50,8,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + 23, cy - 20);
    ctx.lineTo(cx + 34, cy - 27);
    ctx.stroke();

    // ── ELDER WAND TIP — purple glow ──
    const tipX = cx + 40;
    const tipY = cy - 30;
    ctx.save();
    ctx.shadowColor = '#8844ff';
    ctx.shadowBlur = 14;
    const tipGrad = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 18);
    tipGrad.addColorStop(0, `rgba(210, 160, 255, ${this.wandGlow})`);
    tipGrad.addColorStop(0.3, `rgba(150, 80, 240, ${this.wandGlow * 0.7})`);
    tipGrad.addColorStop(0.65, `rgba(80, 20, 180, ${this.wandGlow * 0.3})`);
    tipGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = tipGrad;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  getBounds() {
    return {
      x: this.x - this.width * 0.35,
      y: this.y - this.height * 0.45,
      width: this.width * 0.7,
      height: this.height * 0.9,
    };
  }

  getWandTip(): { x: number; y: number } {
    return {
      x: this.x + 40,
      y: this.y + (this.character === 'harry' ? -24 : -30),
    };
  }
}
