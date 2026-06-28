import { Projectile } from '../Projectile';
import { DeathEater } from './DeathEater';

export type VoldemortState = 'patrol' | 'shoot' | 'jump' | 'return' | 'summon';

export class Voldemort {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  width = 58;
  height = 85;
  maxHp = 45;
  hp = 45;
  alive = true;
  state: VoldemortState = 'patrol';
  stateTimer = 0;
  shootTimer = 0;
  jumpTimer = 0;
  summonTimer = 0;
  patrolDir = -1;
  animPhase = 0;
  jumpTarget: { x: number; y: number } | null = null;
  jumpStartPos: { x: number; y: number } | null = null;
  jumpProgress = 0;
  hitFlash = 0;
  rageMode = false;
  onLaugh: (() => void) | null = null;
  summonedEaters: DeathEater[] = [];

  private readonly PATROL_SPEED = 80;
  private readonly JUMP_DURATION = 0.7;
  private readonly PATROL_RANGE = 160;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.baseX = x;
    this.baseY = y;
  }

  update(dt: number, playerX: number, playerY: number, canvasWidth: number, canvasHeight: number): {
    projectiles: Projectile[];
    summonedEaters: DeathEater[];
    summonActive: boolean;
  } {
    this.animPhase += dt * 3;
    if (this.hitFlash > 0) this.hitFlash -= dt;
    this.rageMode = this.hp <= this.maxHp * 0.3;

    const projectiles: Projectile[] = [];
    const newSummonedEaters: DeathEater[] = [];
    let summonActive = false;
    const speedMult = this.rageMode ? 1.5 : 1;

    this.stateTimer += dt;
    this.shootTimer += dt;
    this.jumpTimer += dt;
    this.summonTimer += dt;

    if (this.state === 'summon') {
      summonActive = true;
      if (this.stateTimer > 5) {
        this.state = 'patrol';
        this.stateTimer = 0;
        this.summonedEaters = [];
      }
      this.summonedEaters = this.summonedEaters.filter(e => e.alive);
      for (const e of this.summonedEaters) e.update(dt, playerY);
      return { projectiles, summonedEaters: newSummonedEaters, summonActive };
    }

    if (this.state === 'patrol') {
      this.x += this.patrolDir * this.PATROL_SPEED * speedMult * dt;
      if (Math.abs(this.x - this.baseX) > this.PATROL_RANGE) this.patrolDir *= -1;

      const shootInterval = this.rageMode ? 1.5 : 2.5;
      if (this.shootTimer > shootInterval) {
        this.shootTimer = 0;
        this.state = 'shoot';
        this.stateTimer = 0;
      }

      const jumpInterval = this.rageMode ? 6 : 8;
      if (this.jumpTimer > jumpInterval + Math.random() * 4) {
        this.jumpTimer = 0;
        this.state = 'jump';
        this.jumpStartPos = { x: this.x, y: this.y };
        this.jumpTarget = { x: playerX, y: playerY };
        this.jumpProgress = 0;
      }

      if (this.summonTimer > 12 + Math.random() * 8) {
        this.summonTimer = 0;
        this.state = 'summon';
        this.stateTimer = 0;
        for (let i = 0; i < 3; i++) {
          const ey = 80 + Math.random() * (canvasHeight * 0.65);
          const eater = new DeathEater(canvasWidth + 50 + i * 150, ey, 340 + Math.random() * 90);
          newSummonedEaters.push(eater);
          this.summonedEaters.push(eater);
        }
      }
    } else if (this.state === 'shoot') {
      if (this.stateTimer >= 0.4) {
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const speed = this.rageMode ? 9 : 7;
        projectiles.push(new Projectile(
          this.x - 28, this.y - 18,
          (dx / dist) * speed, (dy / dist) * speed,
          'enemy', '#00ff44', '#00cc33'
        ));
        if (this.rageMode) {
          projectiles.push(new Projectile(
            this.x - 28, this.y - 18,
            (dx / dist) * speed * 1.1, ((dy / dist) + 0.35) * speed,
            'enemy', '#00ff44', '#00cc33'
          ));
        }
        this.state = 'patrol';
        this.stateTimer = 0;
      }
    } else if (this.state === 'jump') {
      if (this.jumpStartPos && this.jumpTarget) {
        this.jumpProgress = Math.min(1, this.jumpProgress + dt / this.JUMP_DURATION);
        const t = this.jumpProgress;
        const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        this.x = this.jumpStartPos.x + (this.jumpTarget.x - this.jumpStartPos.x) * ease;
        this.y = this.jumpStartPos.y + (this.jumpTarget.y - this.jumpStartPos.y) * ease - Math.sin(t * Math.PI) * 110;
        if (this.jumpProgress >= 1) { this.state = 'return'; this.stateTimer = 0; }
      }
    } else if (this.state === 'return') {
      const dx = this.baseX - this.x;
      const dy = this.baseY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 5) {
        const spd = 230 * dt * speedMult;
        this.x += (dx / dist) * spd;
        this.y += (dy / dist) * spd;
      } else {
        this.state = 'patrol';
        this.stateTimer = 0;
      }
    }

    this.x = Math.max(canvasWidth * 0.4, Math.min(canvasWidth - 60, this.x));

    this.summonedEaters = this.summonedEaters.filter(e => e.alive && e.x > -100);
    for (const e of this.summonedEaters) e.update(dt, playerY);

    return { projectiles, summonedEaters: newSummonedEaters, summonActive };
  }

  takeDamage() {
    this.hp = Math.max(0, this.hp - 1);
    this.hitFlash = 0.12;
    if (this.hp <= 0) this.alive = false;
    return !this.alive;
  }

  isJumping(): boolean { return this.state === 'jump'; }

  draw(ctx: CanvasRenderingContext2D) {
    for (const e of this.summonedEaters) {
      if (e.alive) e.draw(ctx);
    }

    const cx = this.x;
    const cy = this.y + Math.sin(this.animPhase) * 3;

    ctx.save();
    if (this.hitFlash > 0) ctx.filter = 'brightness(4)';
    this.drawBody(ctx, cx, cy);
    ctx.restore();

    this.drawHealthBar(ctx, cx, cy);
    this.drawName(ctx, cx, cy);
  }

  private drawBody(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    const sway = Math.sin(this.animPhase) * 5;
    const rage = this.rageMode;
    const breathe = Math.sin(this.animPhase * 0.7) * 2;

    // ── VOLDEMORT DARK AURA (large, ominous) ──
    const auraAmt = (0.08 + 0.06 * Math.sin(this.animPhase * 1.8)) * (rage ? 2.8 : 1);
    const auraCol1 = rage ? `rgba(0,240,60,${auraAmt})` : `rgba(0,160,50,${auraAmt})`;
    const auraCol2 = rage ? `rgba(0,180,40,${auraAmt * 0.5})` : `rgba(0,100,30,${auraAmt * 0.4})`;
    const aura = ctx.createRadialGradient(cx, cy, 14, cx, cy, 62);
    aura.addColorStop(0, auraCol1);
    aura.addColorStop(0.5, auraCol2);
    aura.addColorStop(1, 'transparent');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 68, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rage pulse ring
    if (rage) {
      ctx.save();
      ctx.globalAlpha = 0.18 + 0.14 * Math.sin(this.animPhase * 6);
      ctx.strokeStyle = '#ff3300';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 32, 50, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // ── DARK LORD ROBES ──
    const robeGrad = ctx.createLinearGradient(cx - 32, cy - 44, cx + 30, cy + 46);
    robeGrad.addColorStop(0, '#04001a');
    robeGrad.addColorStop(0.25, '#020012');
    robeGrad.addColorStop(0.6, '#01000a');
    robeGrad.addColorStop(1, '#010006');
    ctx.fillStyle = robeGrad;
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 44);
    ctx.bezierCurveTo(cx - 22 + sway * 0.8, cy - 30, cx - 32 + sway, cy + 10, cx - 22, cy + 46);
    ctx.lineTo(cx + 20, cy + 46);
    ctx.bezierCurveTo(cx + 30 - sway, cy + 10, cx + 24 - sway * 0.8, cy - 30, cx - 2, cy - 44);
    ctx.fill();
    // Robe edge — Avada Kedavra green shimmer
    ctx.strokeStyle = rage ? 'rgba(0,220,50,0.28)' : 'rgba(0,130,35,0.15)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Robe sheen on left
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#003300';
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 44);
    ctx.bezierCurveTo(cx - 20 + sway * 0.8, cy - 30, cx - 30 + sway, cy + 8, cx - 20, cy + 46);
    ctx.lineTo(cx - 14, cy + 46);
    ctx.bezierCurveTo(cx - 24 + sway, cy + 8, cx - 18 + sway * 0.8, cy - 30, cx - 4, cy - 44);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Robe collar / inner lining
    ctx.fillStyle = '#080806';
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 42);
    ctx.lineTo(cx - 2, cy - 22);
    ctx.lineTo(cx, cy - 20);
    ctx.lineTo(cx + 2, cy - 22);
    ctx.lineTo(cx + 7, cy - 42);
    ctx.fill();

    // Robe fold lines
    ctx.strokeStyle = 'rgba(0,30,10,0.35)';
    ctx.lineWidth = 0.8;
    for (let f = 0; f < 2; f++) {
      const fx = (f === 0 ? -10 : 8) + sway * 0.25;
      ctx.beginPath();
      ctx.moveTo(cx + fx, cy - 35);
      ctx.bezierCurveTo(cx + fx - 2, cy, cx + fx, cy + 18, cx + fx + 1, cy + 46);
      ctx.stroke();
    }

    // ── ELONGATED SKULL HEAD (very pale, greenish-white) ──
    // More elongated than a regular head — skull-like proportions
    const skinGrad = ctx.createRadialGradient(cx - 5, cy - 30, 4, cx, cy - 27, 16);
    skinGrad.addColorStop(0, '#d8e8c8');
    skinGrad.addColorStop(0.4, '#b8c8a8');
    skinGrad.addColorStop(0.75, '#98a888');
    skinGrad.addColorStop(1, '#788870');
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    // Elongated skull: wider at temples, narrower jaw
    ctx.moveTo(cx, cy - 46);
    ctx.bezierCurveTo(cx + 14, cy - 46, cx + 16, cy - 34, cx + 14, cy - 22);
    ctx.bezierCurveTo(cx + 10, cy - 12, cx + 5, cy - 8, cx, cy - 8);
    ctx.bezierCurveTo(cx - 5, cy - 8, cx - 10, cy - 12, cx - 14, cy - 22);
    ctx.bezierCurveTo(cx - 16, cy - 34, cx - 14, cy - 46, cx, cy - 46);
    ctx.fill();

    // Skull cranium highlight
    ctx.fillStyle = 'rgba(220,240,200,0.18)';
    ctx.beginPath();
    ctx.ellipse(cx - 4, cy - 42, 7, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Skull cheekbone definition
    ctx.fillStyle = 'rgba(60,80,40,0.22)';
    ctx.beginPath();
    ctx.ellipse(cx + 10, cy - 26, 5, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - 10, cy - 26, 5, 8, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Temple veins (disturbing detail)
    ctx.strokeStyle = 'rgba(50,70,30,0.35)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 44);
    ctx.bezierCurveTo(cx - 7, cy - 36, cx - 13, cy - 30, cx - 14, cy - 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy - 44);
    ctx.bezierCurveTo(cx + 6, cy - 38, cx + 11, cy - 32, cx + 13, cy - 26);
    ctx.stroke();

    // ── DEEP-SET SERPENTINE EYES ──
    const eyeCol = rage ? '#ff4400' : '#cc1a00';
    // Eye sockets (very deep set)
    ctx.fillStyle = 'rgba(20,35,10,0.6)';
    ctx.beginPath();
    ctx.ellipse(cx - 5.5, cy - 28, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 5.5, cy - 28, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Greenish-yellow eye whites
    ctx.fillStyle = '#c0d098';
    ctx.beginPath();
    ctx.ellipse(cx - 5.5, cy - 28, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 5.5, cy - 28, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Red iris — glowing
    ctx.save();
    ctx.shadowColor = eyeCol;
    ctx.shadowBlur = rage ? 18 : 10;
    ctx.fillStyle = eyeCol;
    ctx.beginPath();
    ctx.ellipse(cx - 5.5, cy - 28, 3.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 5.5, cy - 28, 3.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Vertical slit pupils (very snake-like)
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(cx - 5.5, cy - 28, 0.8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 5.5, cy - 28, 0.8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eye inner highlight
    ctx.fillStyle = `rgba(255,80,0,${rage ? 0.6 : 0.35})`;
    ctx.beginPath();
    ctx.arc(cx - 5.5, cy - 29.5, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 5.5, cy - 29.5, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // ── THIN BROWS (barely visible, menacing) ──
    ctx.strokeStyle = '#203010';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 33.5);
    ctx.lineTo(cx - 1.5, cy - 32.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 10, cy - 33.5);
    ctx.lineTo(cx + 1.5, cy - 32.5);
    ctx.stroke();

    // ── SNAKE-LIKE NOSTRILS (flat, no nose bridge) ──
    ctx.fillStyle = '#505840';
    ctx.beginPath();
    ctx.ellipse(cx - 3, cy - 21, 2.5, 3.5, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy - 21, 2.5, 3.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#161e0c';
    ctx.beginPath();
    ctx.ellipse(cx - 3, cy - 21, 1.3, 2.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy - 21, 1.3, 2.2, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // ── THIN LIPLESS MOUTH (sneer) ──
    ctx.strokeStyle = '#404830';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 14);
    ctx.quadraticCurveTo(cx, cy - 14.5, cx + 7, cy - 14);
    ctx.stroke();
    // Slight sneer on right
    ctx.beginPath();
    ctx.moveTo(cx + 4, cy - 14);
    ctx.lineTo(cx + 8, cy - 12.5);
    ctx.stroke();

    // ── SKELETAL WAND HAND ──
    ctx.fillStyle = '#a8b898';
    ctx.beginPath();
    ctx.ellipse(cx - 24, cy - 18, 5.5, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Long skeletal fingers (4)
    ctx.strokeStyle = '#90a080';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const fx = cx - 24 + (i - 1.5) * 3.2;
      const fLen = 7 + (i === 1 || i === 2 ? 1 : 0);
      ctx.beginPath();
      ctx.moveTo(fx, cy - 24);
      ctx.lineTo(fx, cy - 24 - fLen);
      ctx.stroke();
      // Knuckle
      ctx.fillStyle = '#b8c8a8';
      ctx.beginPath();
      ctx.arc(fx, cy - 24 - fLen * 0.45, 1.1, 0, Math.PI * 2);
      ctx.fill();
      // Second knuckle
      ctx.fillStyle = '#b0c0a0';
      ctx.beginPath();
      ctx.arc(fx, cy - 24 - fLen * 0.75, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // ── DEATH STICK / ELDER WAND ──
    ctx.strokeStyle = '#180e03';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 24);
    ctx.lineTo(cx - 50, cy - 33);
    ctx.stroke();
    // Elder wand knob (distinctive)
    ctx.fillStyle = '#0e0802';
    ctx.beginPath();
    ctx.arc(cx - 38, cy - 28.5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#261605';
    ctx.beginPath();
    ctx.arc(cx - 38, cy - 28.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // Wand grain
    ctx.strokeStyle = 'rgba(55,28,4,0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy - 25.5);
    ctx.lineTo(cx - 46, cy - 32);
    ctx.stroke();

    // ── AVADA KEDAVRA WAND TIP ──
    const tipX = cx - 50;
    const tipY = cy - 33;
    const tipAlpha = 0.75 + 0.25 * Math.sin(this.animPhase * 4);
    const tipSize = rage ? 20 : 14;
    ctx.save();
    ctx.shadowColor = '#00ff44';
    ctx.shadowBlur = rage ? 24 : 14;
    const pGlow = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, tipSize);
    pGlow.addColorStop(0, `rgba(100,255,120,${tipAlpha})`);
    pGlow.addColorStop(0.3, `rgba(0,220,60,${tipAlpha * 0.7})`);
    pGlow.addColorStop(0.65, `rgba(0,140,35,${tipAlpha * 0.35})`);
    pGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(tipX, tipY, tipSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = rage ? '#bbffcc' : '#ffffff';
    ctx.beginPath();
    ctx.arc(tipX, tipY, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Wand tip energy sparks (in rage mode)
    if (rage) {
      const sparkCount = 4;
      for (let s = 0; s < sparkCount; s++) {
        const sa = (s / sparkCount) * Math.PI * 2 + this.animPhase * 3;
        const sr = 8 + 4 * Math.sin(this.animPhase * 5 + s);
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = '#44ff66';
        ctx.beginPath();
        ctx.arc(tipX + Math.cos(sa) * sr, tipY + Math.sin(sa) * sr, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // ── BREATHING / HOVERING ANIMATION ──
    // Robe hem shimmer
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = rage ? '#004400' : '#002200';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 44 + breathe, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawHealthBar(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    const bw = 116;
    const bh = 12;
    const bx = cx - bw / 2;
    const by = cy - this.height / 2 - 32;

    ctx.fillStyle = 'rgba(0,0,0,0.88)';
    ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
    ctx.fillStyle = '#081808';
    ctx.fillRect(bx, by, bw, bh);

    const pct = this.hp / this.maxHp;
    const col = pct > 0.55 ? '#00ff44' : pct > 0.25 ? '#aaff00' : '#ff4400';
    ctx.fillStyle = col;
    ctx.fillRect(bx, by, bw * pct, bh);

    // Segment marks
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(bx + (bw / 9) * i, by);
      ctx.lineTo(bx + (bw / 9) * i, by + bh);
      ctx.stroke();
    }

    ctx.strokeStyle = '#006622';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = '#88ff99';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.hp} / ${this.maxHp}`, cx, by - 2);

    if (this.rageMode) {
      ctx.save();
      ctx.globalAlpha = 0.3 + 0.22 * Math.sin(this.animPhase * 5);
      ctx.strokeStyle = '#ff2200';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.restore();
    }
  }

  private drawName(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    ctx.save();
    const col = this.rageMode ? '#ff6600' : '#00ff44';
    ctx.fillStyle = col;
    ctx.font = 'bold 13px serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = col;
    ctx.shadowBlur = 12;
    ctx.fillText('Lord Voldemort', cx, cy - this.height / 2 - 40);
    if (this.rageMode) {
      ctx.fillStyle = '#ff4400';
      ctx.font = 'bold 10px serif';
      ctx.shadowColor = '#ff2200';
      ctx.fillText('⚡ ENRAGED ⚡', cx, cy - this.height / 2 - 54);
    }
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
