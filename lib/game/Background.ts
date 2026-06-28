interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
  twinkle: number;
  twinkleSpeed: number;
  r: number;
  g: number;
  b: number;
  sparkle: boolean;
}

interface Cloud {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  opacity: number;
}

interface BatEntity {
  x: number;
  y: number;
  speed: number;
  wingPhase: number;
  size: number;
}

export class Background {
  private width: number;
  private height: number;
  private stars: Star[] = [];
  private clouds: Cloud[] = [];
  private bats: BatEntity[] = [];
  private castleX: number;
  private scrollOffset = 0;
  private groundOffset = 0;
  private moonY: number;
  private time = 0;
  private speed = 2;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.castleX = width * 0.65;
    this.moonY = height * 0.13;
    this.initStars();
    this.initClouds();
    this.initBats();
  }

  private initStars() {
    for (let i = 0; i < 350; i++) {
      const rand = Math.random();
      // Color palette: white, blue-white, yellow-white, subtle warm
      let r = 255, g = 255, b = 255;
      if (rand < 0.25) { r = 200; g = 220; b = 255; }      // blue-white
      else if (rand < 0.45) { r = 255; g = 250; b = 210; } // warm white
      else if (rand < 0.5) { r = 255; g = 220; b = 180; }  // orange (rare)

      const sparkle = Math.random() < 0.08 && i > 280; // 8% of large stars sparkle
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height * 0.78,
        size: sparkle ? 2.2 + Math.random() * 1.3 : 0.4 + Math.random() * 2.0,
        brightness: sparkle ? 0.85 + Math.random() * 0.15 : 0.3 + Math.random() * 0.7,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.8 + Math.random() * 3,
        r, g, b,
        sparkle,
      });
    }
  }

  private initClouds() {
    for (let i = 0; i < 5; i++) {
      this.clouds.push({
        x: Math.random() * this.width,
        y: 50 + Math.random() * this.height * 0.3,
        width: 140 + Math.random() * 220,
        height: 45 + Math.random() * 55,
        speed: 0.2 + Math.random() * 0.35,
        opacity: 0.08 + Math.random() * 0.14,
      });
    }
  }

  private initBats() {
    for (let i = 0; i < 5; i++) {
      this.bats.push({
        x: Math.random() * this.width,
        y: 100 + Math.random() * (this.height * 0.38),
        speed: 1.2 + Math.random() * 2.2,
        wingPhase: Math.random() * Math.PI * 2,
        size: 5 + Math.random() * 9,
      });
    }
  }

  setSpeed(speed: number) {
    this.speed = speed;
  }

  update(dt: number) {
    this.time += dt;
    this.scrollOffset = (this.scrollOffset + this.speed * dt * 60) % this.width;
    this.groundOffset = (this.groundOffset + this.speed * 1.5 * dt * 60) % 80;

    for (const s of this.stars) {
      s.twinkle += dt * s.twinkleSpeed;
    }

    for (const c of this.clouds) {
      c.x -= c.speed * dt * 60;
      if (c.x + c.width < 0) {
        c.x = this.width + c.width;
        c.y = 50 + Math.random() * this.height * 0.3;
      }
    }

    for (const b of this.bats) {
      b.x -= b.speed * dt * 60;
      b.wingPhase += dt * 9;
      if (b.x < -50) {
        b.x = this.width + 50;
        b.y = 100 + Math.random() * (this.height * 0.38);
      }
    }

    // Very slow castle drift for parallax
    this.castleX -= this.speed * 0.06 * dt * 60;
    if (this.castleX < -500) {
      this.castleX = this.width + 200;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    this.drawSky(ctx);
    this.drawMoon(ctx);
    this.drawStars(ctx);
    this.drawClouds(ctx);
    this.drawCastle(ctx);
    this.drawBats(ctx);
    this.drawGround(ctx);
    this.drawGroundDetails(ctx);
  }

  private drawSky(ctx: CanvasRenderingContext2D) {
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, '#00000e');
    gradient.addColorStop(0.25, '#04041a');
    gradient.addColorStop(0.5, '#080530');
    gradient.addColorStop(0.7, '#0e0838');
    gradient.addColorStop(0.85, '#130630');
    gradient.addColorStop(1, '#0c0420');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle horizon atmospheric glow
    const hGlow = ctx.createLinearGradient(0, this.height * 0.6, 0, this.height * 0.85);
    hGlow.addColorStop(0, 'transparent');
    hGlow.addColorStop(0.5, 'rgba(20,10,50,0.25)');
    hGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, this.height * 0.6, this.width, this.height * 0.25);
  }

  private drawMoon(ctx: CanvasRenderingContext2D) {
    const moonX = this.width * 0.14;
    const moonR = 55;

    // Outer atmospheric halo
    const outerGlow = ctx.createRadialGradient(moonX, this.moonY, moonR, moonX, this.moonY, moonR * 3.5);
    outerGlow.addColorStop(0, 'rgba(200,215,170,0.12)');
    outerGlow.addColorStop(0.5, 'rgba(160,180,130,0.05)');
    outerGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = outerGlow;
    ctx.fillRect(moonX - moonR * 4, this.moonY - moonR * 4, moonR * 8, moonR * 8);

    // Inner corona glow
    const coronaGlow = ctx.createRadialGradient(moonX, this.moonY, moonR * 0.8, moonX, this.moonY, moonR * 2);
    coronaGlow.addColorStop(0, 'rgba(230,240,200,0.18)');
    coronaGlow.addColorStop(0.6, 'rgba(190,210,160,0.08)');
    coronaGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = coronaGlow;
    ctx.fillRect(moonX - moonR * 2.5, this.moonY - moonR * 2.5, moonR * 5, moonR * 5);

    // Moon surface
    const moonGrad = ctx.createRadialGradient(moonX - 14, this.moonY - 14, 4, moonX, this.moonY, moonR);
    moonGrad.addColorStop(0, '#eceec8');
    moonGrad.addColorStop(0.35, '#d8dab0');
    moonGrad.addColorStop(0.7, '#b8ba90');
    moonGrad.addColorStop(1, '#808060');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(moonX, this.moonY, moonR, 0, Math.PI * 2);
    ctx.fill();

    // Moon edge darkening
    ctx.strokeStyle = 'rgba(100,110,60,0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Craters
    const craters = [
      [moonX - 12, this.moonY - 10, 9, 0.12],
      [moonX + 18, this.moonY + 12, 6, 0.10],
      [moonX - 4, this.moonY + 24, 7, 0.09],
      [moonX + 8, this.moonY - 22, 5, 0.08],
      [moonX - 26, this.moonY + 5, 4, 0.08],
      [moonX + 26, this.moonY - 6, 4, 0.07],
    ] as [number, number, number, number][];

    craters.forEach(([cx, cy, cr, alpha]) => {
      ctx.fillStyle = `rgba(60,65,40,${alpha})`;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
      // Crater rim highlight
      ctx.strokeStyle = `rgba(200,210,170,${alpha * 0.5})`;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.arc(cx - cr * 0.2, cy - cr * 0.2, cr * 0.7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    });
  }

  private drawStars(ctx: CanvasRenderingContext2D) {
    for (const s of this.stars) {
      const flicker = 0.65 + 0.35 * Math.sin(s.twinkle);
      const alpha = s.brightness * flicker;

      if (s.sparkle) {
        // 4-point sparkle star
        ctx.save();
        ctx.globalAlpha = alpha;
        const rayLen = s.size * 4;
        const col = `rgb(${s.r},${s.g},${s.b})`;

        const spkGrad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, rayLen);
        spkGrad.addColorStop(0, col);
        spkGrad.addColorStop(0.3, `rgba(${s.r},${s.g},${s.b},0.6)`);
        spkGrad.addColorStop(1, 'transparent');

        for (let ray = 0; ray < 4; ray++) {
          const angle = (ray * Math.PI) / 2;
          ctx.fillStyle = spkGrad;
          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-s.size * 0.4, s.size * 0.4);
          ctx.lineTo(0, rayLen);
          ctx.lineTo(s.size * 0.4, s.size * 0.4);
          ctx.closePath();
          ctx.fillStyle = `rgba(${s.r},${s.g},${s.b},${alpha * 0.5})`;
          ctx.fill();
          ctx.restore();
        }
        // Core
        ctx.fillStyle = `rgba(${s.r},${s.g},${s.b},${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = `rgba(${s.r},${s.g},${s.b},${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawClouds(ctx: CanvasRenderingContext2D) {
    for (const c of this.clouds) {
      ctx.save();
      ctx.globalAlpha = c.opacity;
      ctx.fillStyle = '#1a0a3a';
      this.drawCloudShape(ctx, c.x, c.y, c.width, c.height);
      ctx.restore();
    }
  }

  private drawCloudShape(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
    ctx.beginPath();
    ctx.ellipse(x + w * 0.25, y + h * 0.6, w * 0.3, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + w * 0.55, y + h * 0.5, w * 0.28, h * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + w * 0.48, y + h * 0.7, w * 0.38, h * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawCastle(ctx: CanvasRenderingContext2D) {
    const cx = this.castleX;
    const baseY = this.height * 0.72;

    ctx.save();
    ctx.globalAlpha = 0.9;

    const dark = '#060614';
    const mid = '#0b0b20';
    const edge = '#10102a';

    // Helper: draw one arched window with glow
    const drawWindow = (wx: number, wy: number, glowR = 11) => {
      const wg = ctx.createRadialGradient(wx, wy, 0, wx, wy, glowR);
      wg.addColorStop(0, 'rgba(255,170,45,0.55)');
      wg.addColorStop(0.5, 'rgba(255,130,25,0.2)');
      wg.addColorStop(1, 'transparent');
      ctx.fillStyle = wg;
      ctx.fillRect(wx - glowR, wy - glowR, glowR * 2, glowR * 2);
      ctx.fillStyle = 'rgba(255,190,60,0.9)';
      ctx.fillRect(wx - 3, wy - 5, 6, 8);
      ctx.beginPath();
      ctx.arc(wx, wy - 5, 3, Math.PI, 0);
      ctx.fill();
    };

    // Helper: draw tower with battlements
    const drawTower = (tx: number, tw: number, th: number, wCount = 2, conical = false) => {
      ctx.fillStyle = dark;
      ctx.fillRect(tx - tw / 2, baseY - th, tw, th);

      // Crenellations
      const slots = Math.max(3, Math.floor(tw / 7));
      const crenW = tw / (slots * 2 - 1);
      for (let i = 0; i < slots; i++) {
        ctx.fillStyle = mid;
        ctx.fillRect(tx - tw / 2 + i * crenW * 2, baseY - th - 10, crenW, 10);
      }

      if (conical) {
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(tx - tw / 2 - 2, baseY - th);
        ctx.lineTo(tx, baseY - th - tw * 1.2);
        ctx.lineTo(tx + tw / 2 + 2, baseY - th);
        ctx.closePath();
        ctx.fill();
      }

      for (let w = 0; w < wCount; w++) {
        const wy = baseY - th * 0.25 - w * (th * 0.32);
        if (wy > baseY - th + 12) {
          drawWindow(tx, wy);
        }
      }
    };

    // ── GROUND WALL BASE (widens at ground) ──
    ctx.fillStyle = '#050511';
    ctx.fillRect(cx - 260, baseY - 20, 560, 20);

    // ── MAIN CASTLE BODY ──
    ctx.fillStyle = dark;
    ctx.fillRect(cx - 180, baseY - 90, 380, 90);
    // Battlement on top of main wall
    for (let i = 0; i < 18; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = mid;
        ctx.fillRect(cx - 180 + i * 21, baseY - 100, 12, 10);
      }
    }

    // ── VIADUCT BRIDGE (far left) ──
    const archStartX = cx - 295;
    ctx.fillStyle = dark;
    ctx.fillRect(archStartX, baseY - 60, 130, 60);
    // Arch openings
    ctx.fillStyle = '#030310';
    for (let a = 0; a < 4; a++) {
      const ax = archStartX + 12 + a * 28;
      ctx.fillRect(ax, baseY - 52, 16, 52);
      ctx.beginPath();
      ctx.arc(ax + 8, baseY - 52, 8, Math.PI, 0);
      ctx.fill();
    }
    // Battlement on viaduct
    for (let i = 0; i < 8; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = mid;
        ctx.fillRect(archStartX + i * 16, baseY - 68, 10, 8);
      }
    }

    // ── FAR LEFT CORNER TOWER ──
    drawTower(cx - 290, 26, 130, 1, true);

    // ── LEFT CLUSTER ──
    drawTower(cx - 185, 32, 195, 2, true);
    drawTower(cx - 145, 26, 165, 2);

    // ── GREAT HALL (central prominent section) ──
    ctx.fillStyle = dark;
    ctx.fillRect(cx - 85, baseY - 155, 95, 155);
    // Great Hall peaked roof (two spires)
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(cx - 90, baseY - 155);
    ctx.lineTo(cx - 45, baseY - 210);
    ctx.lineTo(cx, baseY - 155);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 10, baseY - 155);
    ctx.lineTo(cx + 15, baseY - 195);
    ctx.lineTo(cx + 40, baseY - 155);
    ctx.closePath();
    ctx.fill();
    // Battlements on Great Hall sides
    for (let i = 0; i < 6; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = mid;
        ctx.fillRect(cx - 88 + i * 15, baseY - 163, 10, 8);
      }
    }
    // Great Hall windows (large)
    [[cx - 62, baseY - 120], [cx - 30, baseY - 110], [cx - 62, baseY - 75], [cx - 30, baseY - 70]].forEach(([wx, wy]) => {
      drawWindow(wx, wy, 13);
    });

    // ── CENTER TOWER ──
    drawTower(cx + 50, 30, 245, 3, true);

    // ── ASTRONOMY TOWER (the tallest, iconic) ──
    const astroX = cx + 120;
    const astroH = 350;
    const astroW = 22;
    ctx.fillStyle = dark;
    ctx.fillRect(astroX - astroW / 2, baseY - astroH, astroW, astroH);
    // Circular observation deck
    ctx.beginPath();
    ctx.arc(astroX, baseY - astroH, astroW * 1.1, 0, Math.PI * 2);
    ctx.fill();
    // Balcony ledge
    ctx.fillStyle = edge;
    ctx.fillRect(astroX - astroW - 4, baseY - astroH - 4, (astroW + 4) * 2, 7);
    // Conical roof
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(astroX - astroW - 2, baseY - astroH - 4);
    ctx.lineTo(astroX, baseY - astroH - 60);
    ctx.lineTo(astroX + astroW + 2, baseY - astroH - 4);
    ctx.closePath();
    ctx.fill();
    // Astronomy tower windows (many)
    for (let w = 0; w < 6; w++) {
      const wy = baseY - astroH * 0.15 - w * astroH * 0.13;
      if (wy > baseY - astroH + 15 && wy < baseY - 10) {
        drawWindow(astroX, wy, 9);
      }
    }

    // ── RIGHT WING ──
    drawTower(cx + 175, 28, 175, 2, true);
    drawTower(cx + 210, 24, 145, 1);

    // ── SKYBRIDGE (connects towers mid-height) ──
    ctx.fillStyle = mid;
    ctx.fillRect(cx - 40, baseY - 140, 85, 12);
    // Bridge battlements
    for (let i = 0; i < 5; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = edge;
        ctx.fillRect(cx - 40 + i * 17, baseY - 148, 12, 8);
      }
    }

    // ── CONNECTING COVERED WALKWAY (left-center) ──
    ctx.fillStyle = mid;
    ctx.fillRect(cx - 145, baseY - 100, 60, 10);

    // ── CASTLE OUTLINE for crispness ──
    ctx.strokeStyle = 'rgba(80,70,160,0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 180, baseY - 90, 380, 90);

    ctx.restore();
  }

  private drawBats(ctx: CanvasRenderingContext2D) {
    for (const b of this.bats) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      const wingSpread = Math.sin(b.wingPhase) * b.size * 0.8;
      // Body
      ctx.fillStyle = '#14082a';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, b.size * 0.35, b.size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      // Wings
      ctx.fillStyle = '#18082e';
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.bezierCurveTo(
        b.x - b.size * 0.8, b.y - wingSpread * 0.5,
        b.x - b.size * 1.6, b.y + wingSpread,
        b.x - b.size * 0.5, b.y + b.size * 0.25
      );
      ctx.bezierCurveTo(b.x, b.y, b.x + b.size * 0.5, b.y + b.size * 0.25,
        b.x + b.size * 1.6, b.y + wingSpread);
      ctx.bezierCurveTo(b.x + b.size * 0.8, b.y - wingSpread * 0.5, b.x, b.y, b.x, b.y);
      ctx.fill();
      // Tiny ears
      ctx.fillStyle = '#14082a';
      ctx.beginPath();
      ctx.moveTo(b.x - 2, b.y - b.size * 0.2);
      ctx.lineTo(b.x - 4, b.y - b.size * 0.45);
      ctx.lineTo(b.x, b.y - b.size * 0.2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(b.x + 2, b.y - b.size * 0.2);
      ctx.lineTo(b.x + 4, b.y - b.size * 0.45);
      ctx.lineTo(b.x, b.y - b.size * 0.2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawGround(ctx: CanvasRenderingContext2D) {
    const gy = this.height * 0.85;
    const gradient = ctx.createLinearGradient(0, gy, 0, this.height);
    gradient.addColorStop(0, '#0a1a0a');
    gradient.addColorStop(0.2, '#081408');
    gradient.addColorStop(0.6, '#050e05');
    gradient.addColorStop(1, '#030803');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, gy, this.width, this.height - gy);

    // Ground mist
    const mist = ctx.createLinearGradient(0, gy - 15, 0, gy + 20);
    mist.addColorStop(0, 'transparent');
    mist.addColorStop(0.4, 'rgba(20,12,40,0.18)');
    mist.addColorStop(1, 'transparent');
    ctx.fillStyle = mist;
    ctx.fillRect(0, gy - 15, this.width, 35);

    // Grass tufts
    ctx.strokeStyle = '#193519';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 35; i++) {
      const x = ((i * 75 - this.groundOffset) % (this.width + 75)) - 37;
      const grassH = 7 + Math.sin(i * 2.8) * 4;
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.quadraticCurveTo(x + 4, gy - grassH, x + 9, gy);
      ctx.stroke();
    }
  }

  private drawGroundDetails(ctx: CanvasRenderingContext2D) {
    const gy = this.height * 0.85;
    // Silhouette tree line
    for (let i = 0; i < 10; i++) {
      const x = ((i * 190 - this.scrollOffset * 0.45) % (this.width + 190)) - 95;
      const treeH = 55 + Math.sin(i * 1.9) * 18;
      // Trunk
      ctx.fillStyle = '#060c06';
      ctx.fillRect(x - 3, gy - treeH + 18, 6, treeH - 18);
      // Foliage layers
      ctx.fillStyle = '#060e06';
      ctx.beginPath();
      ctx.moveTo(x - 22, gy - treeH + 22);
      ctx.lineTo(x, gy - treeH - 8);
      ctx.lineTo(x + 22, gy - treeH + 22);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 18, gy - treeH + 5);
      ctx.lineTo(x, gy - treeH - 22);
      ctx.lineTo(x + 18, gy - treeH + 5);
      ctx.closePath();
      ctx.fill();
    }
  }

  getGroundY(): number {
    return this.height * 0.85;
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.moonY = height * 0.13;
  }
}
