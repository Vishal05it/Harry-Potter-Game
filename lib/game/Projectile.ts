export type ProjectileOwner = 'player' | 'enemy';

export class Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  owner: ProjectileOwner;
  color: string;
  glowColor: string;
  width = 18;
  height = 6;
  alive = true;
  trail: { x: number; y: number }[] = [];
  time = 0;

  constructor(x: number, y: number, vx: number, vy: number, owner: ProjectileOwner, color: string, glowColor: string) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.owner = owner;
    this.color = color;
    this.glowColor = glowColor;
  }

  update(dt: number, canvasWidth: number, canvasHeight: number) {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 8) this.trail.shift();

    this.x += this.vx * dt * 60;
    this.y += this.vy * dt * 60;
    this.time += dt;

    if (
      this.x < -50 ||
      this.x > canvasWidth + 50 ||
      this.y < -50 ||
      this.y > canvasHeight + 50
    ) {
      this.alive = false;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!this.alive) return;

    for (let i = 0; i < this.trail.length; i++) {
      const t = this.trail[i];
      const alpha = (i / this.trail.length) * 0.4;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.ellipse(t.x, t.y, this.width * 0.5 * (i / this.trail.length), this.height * 0.4, Math.atan2(this.vy, this.vx), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.shadowColor = this.glowColor;
    ctx.shadowBlur = 15;

    const angle = Math.atan2(this.vy, this.vx);
    ctx.translate(this.x, this.y);
    ctx.rotate(angle);

    const gradient = ctx.createLinearGradient(-this.width / 2, 0, this.width / 2, 0);
    gradient.addColorStop(0, 'transparent');
    gradient.addColorStop(0.3, this.color);
    gradient.addColorStop(0.7, '#ffffff');
    gradient.addColorStop(1, this.color);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 0, this.width * 0.15, this.height * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  getBounds() {
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height / 2,
      width: this.width,
      height: this.height,
    };
  }
}
