import { CharacterType } from '@/types/game';
import { Background } from './Background';
import { AudioManager } from './AudioManager';
import { ParticleSystem } from './ParticleSystem';
import { Projectile } from './Projectile';
import { Player } from './entities/Player';
import { DeathEater } from './entities/DeathEater';
import { Bellatrix } from './entities/Bellatrix';
import { Voldemort } from './entities/Voldemort';

export type GameEngineState = 'playing' | 'level-complete' | 'game-over' | 'win';

export interface GameStats {
  health: number;
  score: number;
  level: number;
  state: GameEngineState;
  enemiesKilled: number;
  bossHp?: number;
  bossMaxHp?: number;
  isSummonActive?: boolean;
  isRageMode?: boolean;
  killsThisLevel?: number;
  killsRequired?: number;
}

function rectsOverlap(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private background: Background;
  private audio: AudioManager;
  private particles: ParticleSystem;
  private player: Player;
  private enemies: DeathEater[] = [];
  private bellatrix: Bellatrix | null = null;
  private voldemort: Voldemort | null = null;
  private projectiles: Projectile[] = [];
  private keys = new Set<string>();
  private mousePos = { x: 0, y: 0 };
  private mouseVel = { vx: 0, vy: 0 };
  private lastMousePos = { x: 0, y: 0 };
  private animFrame = 0;
  private lastTime = 0;
  private state: GameEngineState = 'playing';
  private level: number;
  private score = 0;
  private enemiesKilled = 0;
  private killsThisLevel = 0;
  private killsRequired = 10;
  private spawnTimer = 0;
  private spawnInterval: number;
  private levelCompleteTimer = 0;
  private character: CharacterType;
  private onStatsUpdate: (stats: GameStats) => void;

  constructor(
    canvas: HTMLCanvasElement,
    level: number,
    character: CharacterType,
    onStatsUpdate: (stats: GameStats) => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.level = level;
    this.character = character;
    this.onStatsUpdate = onStatsUpdate;
    this.background = new Background(canvas.width, canvas.height);
    this.audio = new AudioManager();
    this.particles = new ParticleSystem();

    const startX = 100;
    const startY = canvas.height * 0.45;
    this.player = new Player(startX, startY, character);

    this.spawnInterval = this.getSpawnInterval();
    this.background.setSpeed(this.getLevelBgSpeed());
    this.initLevel();
  }

  private getLevelBgSpeed(): number {
    return [2, 3, 2.5, 3.5][this.level - 1] ?? 2;
  }

  private getSpawnInterval(): number {
    return [1.2, 2.0, 999, 999][this.level - 1] ?? 2;
  }

  private initLevel() {
    this.enemies = [];
    this.projectiles = [];
    this.killsThisLevel = 0;

    if (this.level === 1) {
      this.killsRequired = 50;
      for (let i = 0; i < 5; i++) {
        const y = 80 + Math.random() * (this.canvas.height * 0.65);
        const speed = 320 + Math.random() * 110;
        const xOff = i * 180;
        this.enemies.push(new DeathEater(this.canvas.width + 40 + xOff, y, speed, false, 2));
      }
    } else if (this.level === 2) {
      this.killsRequired = 20;
      for (let i = 0; i < 3; i++) {
        const y = 80 + Math.random() * (this.canvas.height * 0.6);
        const speed = 420 + Math.random() * 120;
        const xOff = i * 250;
        this.enemies.push(new DeathEater(this.canvas.width + 60 + xOff, y, speed, true, 3));
      }
    } else if (this.level === 3) {
      const bx = this.canvas.width - 80;
      const by = this.canvas.height * 0.4;
      this.bellatrix = new Bellatrix(bx, by);
      this.bellatrix.onLaugh = () => this.audio.playBellatrixLaugh();
    } else if (this.level === 4) {
      const vx = this.canvas.width - 100;
      const vy = this.canvas.height * 0.4;
      this.voldemort = new Voldemort(vx, vy);
      this.voldemort.onLaugh = () => this.audio.playVoldemortLaugh();
    }
  }

  private spawnDeathEater() {
    const y = 100 + Math.random() * (this.canvas.height * 0.65);
    const speed = 320 + Math.random() * 110;
    this.enemies.push(new DeathEater(this.canvas.width + 40, y, speed, false, 2));
  }

  private spawnGiantDeathEater() {
    const y = 100 + Math.random() * (this.canvas.height * 0.6);
    const speed = 420 + Math.random() * 120;
    this.enemies.push(new DeathEater(this.canvas.width + 60, y, speed, true, 3));
  }

  init() {
    this.audio.init();
    this.audio.startLevelMusic(this.level);
    this.bindEvents();
    this.loop(performance.now());
  }

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    this.canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys.add(e.key);
    this.audio.resume();
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) {
      e.preventDefault();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key);
  };

  private onMouseMove = (e: MouseEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    this.mousePos.x = (e.clientX - rect.left) * scaleX;
    this.mousePos.y = (e.clientY - rect.top) * scaleY;

    const dx = this.mousePos.x - this.player.x;
    const dy = this.mousePos.y - this.player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const deadzone = 30;
    if (dist > deadzone) {
      const maxDist = 300;
      const t = Math.min((dist - deadzone) / maxDist, 1);
      this.mouseVel.vx = (dx / dist) * t;
      this.mouseVel.vy = (dy / dist) * t;
    } else {
      this.mouseVel.vx = 0;
      this.mouseVel.vy = 0;
    }
    this.lastMousePos = { ...this.mousePos };
  };

  private onMouseDown = (e: MouseEvent) => {
    if (e.button !== 0) return;
    this.audio.resume();
    this.tryShoot();
  };

  private tryShoot() {
    if (this.state !== 'playing') return;
    if (!this.player.canShoot()) return;
    this.player.shoot();

    const tip = this.player.getWandTip();
    const color = this.character === 'harry' ? '#ffd700' : '#aa66ff';
    const glow = this.character === 'harry' ? '#ffaa00' : '#8844ff';
    this.projectiles.push(new Projectile(tip.x, tip.y, 12, 0, 'player', color, glow));
    this.audio.playShoot(this.character);
    this.particles.emitMagic(tip.x, tip.y, color);
  }

  private loop = (timestamp: number) => {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    if (this.state === 'playing') {
      this.update(dt);
    } else if (this.state === 'level-complete') {
      this.levelCompleteTimer -= dt;
      if (this.levelCompleteTimer <= 0) {
        this.state = 'win';
      }
    }

    this.render();
    this.emitStats();
    this.animFrame = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    this.background.update(dt);
    this.particles.update(dt);

    const hasArrows = this.keys.has('ArrowUp') || this.keys.has('ArrowDown') ||
      this.keys.has('ArrowLeft') || this.keys.has('ArrowRight') ||
      this.keys.has('w') || this.keys.has('s') || this.keys.has('a') || this.keys.has('d');

    this.player.update(dt, this.keys, hasArrows ? undefined : this.mouseVel);

    const groundY = this.background.getGroundY();
    this.player.constrain(
      20, this.canvas.width * 0.55,
      40, groundY - 20
    );

    if (this.player.y >= groundY - 30 || this.player.health <= 0) {
      this.triggerGameOver();
      return;
    }

    if (this.keys.has(' ') && this.player.canShoot()) {
      this.tryShoot();
    }

    this.updateProjectiles(dt);
    this.updateEnemies(dt);
    this.checkCollisions();
    this.handleSpawning(dt);
    this.checkLevelComplete();
  }

  private updateProjectiles(dt: number) {
    for (const p of this.projectiles) {
      p.update(dt, this.canvas.width, this.canvas.height);
    }
    this.projectiles = this.projectiles.filter(p => p.alive);
  }

  private updateEnemies(dt: number) {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(dt, this.player.y);
      if (e.x < -100) {
        this.enemies.splice(i, 1);
      }
    }

    if (this.bellatrix && this.bellatrix.alive) {
      const newProjs = this.bellatrix.update(
        dt, this.player.x, this.player.y, this.canvas.width
      );
      this.projectiles.push(...newProjs);
    }

    if (this.voldemort && this.voldemort.alive) {
      const result = this.voldemort.update(
        dt, this.player.x, this.player.y, this.canvas.width, this.canvas.height
      );
      this.projectiles.push(...result.projectiles);
    }
  }

  private checkCollisions() {
    const pb = this.player.getBounds();

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      const eb = e.getBounds();

      if (rectsOverlap(pb.x, pb.y, pb.width, pb.height, eb.x, eb.y, eb.width, eb.height)) {
        const dmg = this.level === 2 ? 35 : 20;
        if (this.player.takeDamage(dmg)) {
          this.audio.playPlayerHit();
          this.particles.emitExplosion(this.player.x, this.player.y, '#ff4400');
          this.enemies.splice(i, 1);
        }
        continue;
      }

      for (let j = this.projectiles.length - 1; j >= 0; j--) {
        const proj = this.projectiles[j];
        if (proj.owner !== 'player') continue;
        const pjb = proj.getBounds();
        if (rectsOverlap(pjb.x, pjb.y, pjb.width, pjb.height, eb.x, eb.y, eb.width, eb.height)) {
          const killed = e.takeDamage(1);
          proj.alive = false;
          this.particles.emitExplosion(e.x, e.y, '#440022');
          this.audio.playEnemyHit();
          if (killed) {
            this.audio.playEnemyDeath();
            this.particles.emitExplosion(e.x, e.y, '#220011');
            this.score += this.level === 2 ? 200 : 100;
            this.enemiesKilled++;
            this.killsThisLevel++;
            this.enemies.splice(i, 1);
          }
          break;
        }
      }
    }

    if (this.bellatrix && this.bellatrix.alive) {
      const bb = this.bellatrix.getBounds();

      if (this.bellatrix.isJumping() && rectsOverlap(pb.x, pb.y, pb.width, pb.height, bb.x, bb.y, bb.width, bb.height)) {
        if (this.player.takeDamage(30)) {
          this.audio.playPlayerHit();
          this.audio.playBellatrixLaugh();
          this.particles.emitExplosion(this.player.x, this.player.y, '#8800ff');
        }
      }

      for (let j = this.projectiles.length - 1; j >= 0; j--) {
        const proj = this.projectiles[j];
        if (proj.owner === 'enemy') {
          const pjb = proj.getBounds();
          if (rectsOverlap(pjb.x, pjb.y, pjb.width, pjb.height, pb.x, pb.y, pb.width, pb.height)) {
            if (this.player.takeDamage(15)) {
              this.audio.playPlayerHit();
              this.particles.emitExplosion(this.player.x, this.player.y, '#ff0044');
            }
            proj.alive = false;
          }
          continue;
        }
        if (proj.owner === 'player') {
          const pjb = proj.getBounds();
          if (rectsOverlap(pjb.x, pjb.y, pjb.width, pjb.height, bb.x, bb.y, bb.width, bb.height)) {
            this.bellatrix.takeDamage();
            proj.alive = false;
            this.particles.emit(this.bellatrix.x, this.bellatrix.y, '#8800ff', 6, 'magic');
            this.audio.playEnemyHit();
            this.score += 10;
            if (!this.bellatrix.alive) {
              this.audio.playEnemyDeath();
              this.particles.emitExplosion(this.bellatrix.x, this.bellatrix.y, '#8800ff');
              this.score += 3000;
              this.enemiesKilled++;
              this.state = 'level-complete';
              this.audio.playLevelComplete();
              this.levelCompleteTimer = 3;
            }
          }
        }
      }
    }

    if (this.voldemort && this.voldemort.alive) {
      const vb = this.voldemort.getBounds();

      if (this.voldemort.isJumping() && rectsOverlap(pb.x, pb.y, pb.width, pb.height, vb.x, vb.y, vb.width, vb.height)) {
        if (this.player.takeDamage(40)) {
          this.audio.playPlayerHit();
          this.audio.playVoldemortLaugh();
          this.particles.emitExplosion(this.player.x, this.player.y, '#00ff44');
        }
      }

      for (let i = this.voldemort.summonedEaters.length - 1; i >= 0; i--) {
        const se = this.voldemort.summonedEaters[i];
        const seb = se.getBounds();
        if (rectsOverlap(pb.x, pb.y, pb.width, pb.height, seb.x, seb.y, seb.width, seb.height)) {
          if (this.player.takeDamage(20)) {
            this.audio.playPlayerHit();
            this.particles.emitExplosion(this.player.x, this.player.y, '#ff4400');
            se.alive = false;
          }
        }
        for (let j = this.projectiles.length - 1; j >= 0; j--) {
          const proj = this.projectiles[j];
          if (proj.owner !== 'player') continue;
          const pjb = proj.getBounds();
          if (rectsOverlap(pjb.x, pjb.y, pjb.width, pjb.height, seb.x, seb.y, seb.width, seb.height)) {
            se.alive = false;
            proj.alive = false;
            this.particles.emitExplosion(se.x, se.y, '#003300');
            this.audio.playEnemyDeath();
            this.score += 50;
            this.enemiesKilled++;
          }
        }
      }

      for (let j = this.projectiles.length - 1; j >= 0; j--) {
        const proj = this.projectiles[j];
        if (proj.owner === 'enemy') {
          const pjb = proj.getBounds();
          if (rectsOverlap(pjb.x, pjb.y, pjb.width, pjb.height, pb.x, pb.y, pb.width, pb.height)) {
            if (this.player.takeDamage(20)) {
              this.audio.playPlayerHit();
              this.particles.emitExplosion(this.player.x, this.player.y, '#00ff44');
            }
            proj.alive = false;
          }
          continue;
        }
        if (proj.owner === 'player') {
          const pjb = proj.getBounds();
          if (rectsOverlap(pjb.x, pjb.y, pjb.width, pjb.height, vb.x, vb.y, vb.width, vb.height)) {
            const killed = this.voldemort.takeDamage();
            proj.alive = false;
            this.particles.emit(this.voldemort.x, this.voldemort.y, '#00ff44', 6, 'magic');
            this.audio.playEnemyHit();
            this.score += 20;
            if (killed) {
              this.audio.playVictory();
              this.particles.emitExplosion(this.voldemort.x, this.voldemort.y, '#00ff44');
              this.score += 10000;
              this.state = 'win';
            }
          }
        }
      }
    }

    if (this.player.health <= 0) {
      this.triggerGameOver();
    }
  }

  private handleSpawning(dt: number) {
    if (this.level > 2) return;
    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      if (this.level === 1) this.spawnDeathEater();
      else if (this.level === 2) this.spawnGiantDeathEater();
    }
  }

  private checkLevelComplete() {
    if (this.level <= 2 && this.killsThisLevel >= this.killsRequired) {
      this.state = 'level-complete';
      this.audio.playLevelComplete();
      this.levelCompleteTimer = 3;
    }
  }

  private triggerGameOver() {
    this.state = 'game-over';
    this.audio.stopMusic();
    this.audio.playGameOver();
  }

  private render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.background.draw(ctx);

    for (const e of this.enemies) {
      if (e.alive) e.draw(ctx);
    }

    if (this.bellatrix?.alive) this.bellatrix.draw(ctx);
    if (this.voldemort?.alive) this.voldemort.draw(ctx);

    for (const p of this.projectiles) {
      p.draw(ctx);
    }

    if (this.player.alive || this.player.health > 0) {
      this.player.draw(ctx);
    }

    this.particles.draw(ctx);

    if (this.state === 'level-complete') {
      this.drawLevelCompleteOverlay(ctx);
    }
  }

  private drawLevelCompleteOverlay(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 48px serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#ff8800';
    ctx.shadowBlur = 20;
    ctx.fillText('Level Complete!', this.canvas.width / 2, this.canvas.height / 2 - 20);
    ctx.font = '24px serif';
    ctx.fillStyle = '#ccccff';
    ctx.fillText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 30);
    ctx.restore();
  }

  private emitStats() {
    const boss = this.bellatrix ?? this.voldemort;
    this.onStatsUpdate({
      health: this.player.health,
      score: this.score,
      level: this.level,
      state: this.state,
      enemiesKilled: this.enemiesKilled,
      bossHp: boss?.hp,
      bossMaxHp: boss?.maxHp,
      isSummonActive: this.voldemort ? (this.voldemort.state === 'summon') : false,
      isRageMode: this.voldemort?.rageMode ?? false,
      killsThisLevel: this.killsThisLevel,
      killsRequired: this.killsRequired,
    });
  }

  destroy() {
    cancelAnimationFrame(this.animFrame);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.audio.stopMusic();
    this.audio.destroy();
    this.particles.clear();
  }

  getState(): GameEngineState { return this.state; }
  getScore(): number { return this.score; }
  getEnemiesKilled(): number { return this.enemiesKilled; }
}
