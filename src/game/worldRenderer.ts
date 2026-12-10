export const WORLD_WIDTH = 3400;
export const VIEW_H = 270;
export const GROUND_Y = 204;

interface Cloud {
  x: number;
  y: number;
  w: number;
  speed: number;
}

interface AmbientLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  color: string;
  isMote: boolean;
}

export class WorldRenderer {
  private clouds: Cloud[] = [];
  private ambientParticles: AmbientLeaf[] = [];

  constructor() {
    for (let i = 0; i < 14; i++) {
      this.clouds.push({
        x: i * 190 + (i % 3) * 40,
        y: 20 + (i % 4) * 14,
        w: 38 + (i % 3) * 18,
        speed: 3 + (i % 3) * 1.5,
      });
    }

    const leafColors = ['#86efac', '#4ade80', '#fde047', '#fbbf24'];
    for (let i = 0; i < 42; i++) {
      const isMote = i % 2 === 0;
      this.ambientParticles.push({
        x: Math.random() * WORLD_WIDTH,
        y: 20 + Math.random() * (GROUND_Y - 10),
        vx: isMote ? -4 - Math.random() * 6 : -10 - Math.random() * 14,
        vy: isMote ? -2 + Math.random() * 4 : 6 + Math.random() * 10,
        size: isMote ? 1.5 + Math.random() * 1.5 : 2 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        color: isMote ? '#fef08a' : leafColors[i % leafColors.length],
        isMote,
      });
    }
  }

  public update(dt: number) {
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > 2400) c.x = -120;
    }

    for (const p of this.ambientParticles) {
      p.phase += dt * (p.isMote ? 1.6 : 2.8);
      p.x += (p.vx + Math.sin(p.phase) * 5) * dt;
      p.y += (p.vy + Math.cos(p.phase) * 3) * dt;
      if (p.y > GROUND_Y + 12) {
        p.y = 14 + Math.random() * 40;
        p.x = Math.random() * WORLD_WIDTH;
      }
      if (p.y < 8) p.y = GROUND_Y - 20;
      if (p.x < 0) p.x += WORLD_WIDTH;
      if (p.x > WORLD_WIDTH) p.x -= WORLD_WIDTH;
    }
  }

  public renderBackground(
    ctx: CanvasRenderingContext2D,
    camX: number,
    viewW: number,
    time: number
  ) {
    // 1. Warm Golden Morning/Afternoon Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    skyGrad.addColorStop(0, '#38bdf8');
    skyGrad.addColorStop(0.42, '#7dd3fc');
    skyGrad.addColorStop(0.78, '#fde68a');
    skyGrad.addColorStop(1, '#fed7aa');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, viewW, GROUND_Y);

    // Warm sun disc & HD-2D atmospheric halo
    const sunX = viewW * 0.78 - camX * 0.02;
    const sunY = 48;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 96);
    sunGlow.addColorStop(0, 'rgba(255, 251, 224, 0.95)');
    sunGlow.addColorStop(0.25, 'rgba(254, 240, 138, 0.52)');
    sunGlow.addColorStop(0.65, 'rgba(253, 186, 116, 0.16)');
    sunGlow.addColorStop(1, 'rgba(253, 186, 116, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(sunX - 100, sunY - 100, 200, 200);

    // Pixel sun core
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(Math.round(sunX - 9), Math.round(sunY - 9), 18, 18);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(Math.round(sunX - 11), Math.round(sunY - 6), 22, 12);
    ctx.fillRect(Math.round(sunX - 6), Math.round(sunY - 11), 12, 22);

    // 2. Parallax Pixel Clouds (0.12x)
    for (const c of this.clouds) {
      const sx = Math.round(c.x - camX * 0.12);
      if (sx + c.w < -20 || sx > viewW + 20) continue;
      ctx.fillStyle = 'rgba(255, 253, 245, 0.88)';
      ctx.fillRect(sx + 6, c.y, c.w - 12, 6);
      ctx.fillRect(sx + 2, c.y + 4, c.w - 4, 6);
      ctx.fillRect(sx, c.y + 8, c.w, 5);
      ctx.fillStyle = 'rgba(254, 215, 170, 0.55)';
      ctx.fillRect(sx + 2, c.y + 11, c.w - 4, 2);
    }

    // 3. Far Misty Indonesian Mountains (0.18x)
    this.drawMountainLayer(ctx, camX * 0.18, viewW, 138, '#5f8f8c', '#74a59e', 170, 44);
    this.drawMountainLayer(ctx, camX * 0.28 + 90, viewW, 152, '#3d7a64', '#4d9174', 120, 30);

    // Subtle warm horizon haze (HD-2D depth)
    const haze = ctx.createLinearGradient(0, 124, 0, GROUND_Y);
    haze.addColorStop(0, 'rgba(254, 243, 199, 0)');
    haze.addColorStop(0.65, 'rgba(254, 243, 199, 0.22)');
    haze.addColorStop(1, 'rgba(254, 215, 170, 0.12)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 124, viewW, GROUND_Y - 124);

    // 4. Mid-Far Village Tree Line & Rice Terraces (0.45x)
    const farOffset = -(camX * 0.45);
    ctx.fillStyle = '#3f7d44';
    ctx.fillRect(0, 158, viewW, GROUND_Y - 158);
    // Rice terrace stripes
    ctx.fillStyle = '#4d914e';
    ctx.fillRect(0, 165, viewW, 5);
    ctx.fillStyle = '#5fa352';
    ctx.fillRect(0, 174, viewW, 6);

    for (let x = -40; x < WORLD_WIDTH * 0.6; x += 48) {
      const sx = Math.round(x + farOffset);
      if (sx < -50 || sx > viewW + 50) continue;
      const h = 16 + ((x * 13) % 14);
      ctx.fillStyle = '#2d6238';
      ctx.fillRect(sx, 160 - h, 26, h);
      ctx.fillRect(sx - 4, 160 - h + 4, 34, h - 4);
      ctx.fillStyle = '#3e7f48';
      ctx.fillRect(sx + 2, 160 - h + 2, 14, 6);
    }

    // 5. Midground Village & School Landmarks (0.82x parallax for subtle HD-2D depth behind street)
    this.drawLandmarks(ctx, camX, viewW, time);

    // 6. Street-level Fence, Bushes, Lamp Posts, Benches (1.0x)
    this.drawStreetProps(ctx, camX, viewW);

    // 7. Footpath & Ground (1.0x)
    this.drawGround(ctx, camX, viewW);
  }

  private drawMountainLayer(
    ctx: CanvasRenderingContext2D,
    scrollX: number,
    viewW: number,
    baseY: number,
    colorMain: string,
    colorHighlight: string,
    span: number,
    maxHeight: number
  ) {
    const startIdx = Math.floor(scrollX / span) - 1;
    const endIdx = Math.ceil((scrollX + viewW) / span) + 2;

    for (let i = startIdx; i <= endIdx; i++) {
      const peakX = Math.round(i * span - scrollX);
      const h = maxHeight * (0.65 + ((Math.abs(i * 37) % 10) / 10) * 0.45);
      // Pixelated stepped mountain silhouette
      const steps = 12;
      for (let s = 0; s < steps; s++) {
        const frac = s / steps;
        const w = Math.round(span * 1.35 * (1 - frac * 0.85));
        const y = Math.round(baseY - frac * h);
        ctx.fillStyle = colorMain;
        ctx.fillRect(peakX - Math.round(w / 2), y, w, Math.ceil(h / steps) + 2);
        ctx.fillStyle = colorHighlight;
        ctx.fillRect(peakX + Math.round(w * 0.08), y, Math.round(w * 0.25), Math.ceil(h / steps) + 1);
      }
    }
    ctx.fillStyle = colorMain;
    ctx.fillRect(0, baseY, viewW, GROUND_Y - baseY);
  }

  private drawLandmarks(
    ctx: CanvasRenderingContext2D,
    camX: number,
    viewW: number,
    time: number
  ) {
    // Everything here is anchored neatly along the 3400px village road (at 1.0x so signs/buildings align with zones)
    const ox = -Math.round(camX);

    // --- ZONE 1: GERBANG DESA ASRI (x ~ 110) ---
    this.drawVillageGate(ctx, ox + 120, GROUND_Y - 12);
    this.drawHouse(ctx, ox + 360, GROUND_Y - 12, '#fef3c7', '#c2410c', 94, 62, 'WARUNG SEHAT');
    this.drawHouse(ctx, ox + 560, GROUND_Y - 12, '#ecfccb', '#b45309', 84, 56, '');

    // --- ZONE 2: GEDUNG SD NUSANTARA (x ~ 920..1580) ---
    this.drawSchoolBuilding(ctx, ox + 960, GROUND_Y - 12, time);
    this.drawFlagpole(ctx, ox + 1390, GROUND_Y - 12, time);
    this.drawPlaygroundTree(ctx, ox + 1530, GROUND_Y - 12);

    // --- ZONE 3: BALAI DESA & POSYANDU (x ~ 1840..2420) ---
    this.drawBalaiDesa(ctx, ox + 1860, GROUND_Y - 12);
    this.drawHouse(ctx, ox + 2210, GROUND_Y - 12, '#e0f2fe', '#0f766e', 102, 62, 'POSYANDU');

    // --- ZONE 4: TAMAN SEHAT & KANTIN (x ~ 2660..3260) ---
    this.drawHouse(ctx, ox + 2660, GROUND_Y - 12, '#ffedd5', '#ea580c', 110, 62, 'KANTIN SEHAT');
    this.drawPlaygroundTree(ctx, ox + 2920, GROUND_Y - 12);
    this.drawGazebo(ctx, ox + 3080, GROUND_Y - 12);

    // Shade trees spaced naturally along the entire street
    const treePositions = [60, 270, 500, 740, 880, 1660, 1780, 2140, 2450, 2580, 2830, 3260];
    for (const tx of treePositions) {
      const sx = ox + tx;
      if (sx < -60 || sx > viewW + 60) continue;
      this.drawVillageTree(ctx, sx, GROUND_Y - 12, tx % 3);
    }
  }

  private drawVillageGate(ctx: CanvasRenderingContext2D, x: number, baseY: number) {
    if (x < -120 || x > 700) return;
    // Left & right brick pillars
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(x, baseY - 68, 14, 68);
    ctx.fillRect(x + 90, baseY - 68, 14, 68);
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(x + 2, baseY - 66, 6, 64);
    ctx.fillRect(x + 92, baseY - 66, 6, 64);
    // Arch beam
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 6, baseY - 78, 116, 14);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(x - 2, baseY - 75, 108, 8);
    // Roof cap
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(x - 10, baseY - 83, 124, 6);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 6px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DESA ASRI', x + 52, baseY - 69);
  }

  private drawHouse(
    ctx: CanvasRenderingContext2D,
    x: number,
    baseY: number,
    wallColor: string,
    roofColor: string,
    w: number,
    h: number,
    sign: string
  ) {
    // Wall
    ctx.fillStyle = '#292118';
    ctx.fillRect(x - 1, baseY - h - 1, w + 2, h + 2);
    ctx.fillStyle = wallColor;
    ctx.fillRect(x, baseY - h, w, h);
    // Base trim
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(x, baseY - 8, w, 8);

    // Terracotta pixel roof
    ctx.fillStyle = '#292118';
    ctx.fillRect(x - 8, baseY - h - 22, w + 16, 23);
    for (let r = 0; r < 5; r++) {
      ctx.fillStyle = r % 2 === 0 ? roofColor : '#9a3412';
      ctx.fillRect(x - 6 + r * 3, baseY - h - 20 + r * 4, w + 12 - r * 6, 4);
    }

    // Door
    const doorX = x + Math.floor(w / 2) - 9;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(doorX, baseY - 30, 18, 30);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(doorX + 2, baseY - 28, 14, 26);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(doorX + 13, baseY - 16, 2, 2);

    // Windows
    const winPositions = [x + 10, x + w - 26];
    for (const wx of winPositions) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(wx, baseY - 36, 16, 16);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(wx + 2, baseY - 34, 12, 12);
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(wx + 3, baseY - 33, 4, 4);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(wx + 7, baseY - 34, 2, 12);
      ctx.fillRect(wx + 2, baseY - 29, 12, 2);
    }

    if (sign) {
      ctx.fillStyle = '#14532d';
      ctx.fillRect(x + 12, baseY - h + 3, w - 24, 10);
      ctx.fillStyle = '#fef9c3';
      ctx.font = 'bold 6px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(sign, x + w / 2, baseY - h + 10);
    }
  }

  private drawSchoolBuilding(ctx: CanvasRenderingContext2D, x: number, baseY: number, _time: number) {
    const w = 360;
    const h = 72;
    // Shadow behind
    ctx.fillStyle = 'rgba(28, 25, 23, 0.25)';
    ctx.fillRect(x + 4, baseY - h + 4, w, h);

    // Main cream school wall
    ctx.fillStyle = '#292118';
    ctx.fillRect(x - 1, baseY - h - 1, w + 2, h + 2);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(x, baseY - h, w, h);

    // Lower painted green school dado rail
    ctx.fillStyle = '#bbf7d0';
    ctx.fillRect(x, baseY - 18, w, 18);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(x, baseY - 20, w, 2);

    // Corridor pillars
    for (let px = x + 14; px < x + w; px += 46) {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(px, baseY - h + 14, 6, h - 14);
      ctx.fillStyle = '#d6d3d1';
      ctx.fillRect(px + 5, baseY - h + 14, 2, h - 14);
    }

    // Long terracotta tiled roof
    ctx.fillStyle = '#292118';
    ctx.fillRect(x - 10, baseY - h - 26, w + 20, 27);
    for (let row = 0; row < 6; row++) {
      ctx.fillStyle = row % 2 === 0 ? '#dc2626' : '#b91c1c';
      ctx.fillRect(x - 8 + row * 3, baseY - h - 24 + row * 4, w + 16 - row * 6, 4);
    }
    // Roof ridge
    ctx.fillStyle = '#f97316';
    ctx.fillRect(x + 8, baseY - h - 26, w - 16, 3);

    // Center entrance gable
    const cx = x + w / 2;
    ctx.fillStyle = '#15803d';
    ctx.fillRect(cx - 56, baseY - h - 10, 112, 16);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx - 54, baseY - h - 8, 108, 12);
    ctx.fillStyle = '#14532d';
    ctx.font = 'bold 7px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SD NUSANTARA', cx, baseY - h + 1);

    // Classroom windows & doors
    for (let i = 0; i < 6; i++) {
      const wx = x + 28 + i * 54;
      if (i === 2) {
        // Double wooden classroom door
        ctx.fillStyle = '#78350f';
        ctx.fillRect(wx + 4, baseY - 38, 24, 38);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(wx + 6, baseY - 36, 9, 34);
        ctx.fillRect(wx + 17, baseY - 36, 9, 34);
      } else {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(wx, baseY - 46, 26, 20);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(wx + 2, baseY - 44, 22, 16);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(wx + 4, baseY - 42, 6, 6);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(wx + 12, baseY - 44, 2, 16);
        ctx.fillRect(wx + 2, baseY - 36, 22, 2);
      }
    }

    // PHBS School Poster Board on wall
    ctx.fillStyle = '#166534';
    ctx.fillRect(x + 286, baseY - 44, 42, 22);
    ctx.fillStyle = '#dcfce7';
    ctx.fillRect(x + 288, baseY - 42, 38, 18);
    ctx.fillStyle = '#15803d';
    ctx.font = 'bold 5px "Silkscreen", monospace';
    ctx.fillText('PHBS', x + 307, baseY - 34);
    ctx.fillText('BERSIH!', x + 307, baseY - 27);
  }

  private drawFlagpole(ctx: CanvasRenderingContext2D, x: number, baseY: number, time: number) {
    // Pedestal
    ctx.fillStyle = '#e7e5e4';
    ctx.fillRect(x - 10, baseY - 6, 20, 6);
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(x - 6, baseY - 10, 12, 4);
    // Pole
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x - 1, baseY - 102, 3, 92);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x - 2, baseY - 105, 5, 4);

    // Waving Merah Putih pixel flag
    for (let seg = 0; seg < 6; seg++) {
      const wave = Math.round(Math.sin(time * 4.5 + seg * 0.7) * 1.4);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x + 2 + seg * 4, baseY - 100 + wave, 4, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 2 + seg * 4, baseY - 94 + wave, 4, 6);
    }
  }

  private drawBalaiDesa(ctx: CanvasRenderingContext2D, x: number, baseY: number) {
    const w = 230;
    const h = 68;
    // Pendopo Javanese-inspired roof + hall
    ctx.fillStyle = '#292118';
    ctx.fillRect(x - 1, baseY - h - 1, w + 2, h + 2);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x, baseY - h, w, h);

    // Wooden pillars
    for (let px = x + 16; px < x + w; px += 46) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(px, baseY - h + 16, 8, h - 16);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(px + 2, baseY - h + 16, 3, h - 16);
    }

    // Tiered joglo roof
    ctx.fillStyle = '#292118';
    ctx.fillRect(x - 12, baseY - h - 18, w + 24, 20);
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(x - 10, baseY - h - 16, w + 20, 16);
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(x + 30, baseY - h - 34, w - 60, 18);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x + 56, baseY - h - 44, w - 112, 10);

    // Signboard
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 62, baseY - h - 4, 106, 13);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 6px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BALAI DESA', x + 115, baseY - h + 5);
  }

  private drawGazebo(ctx: CanvasRenderingContext2D, x: number, baseY: number) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 8, baseY - 46, 5, 46);
    ctx.fillRect(x + 68, baseY - 46, 5, 46);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x + 4, baseY - 14, 72, 6);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(x - 4, baseY - 56, 88, 12);
    ctx.fillStyle = '#166534';
    ctx.fillRect(x + 12, baseY - 64, 56, 8);
  }

  private drawPlaygroundTree(ctx: CanvasRenderingContext2D, x: number, baseY: number) {
    // Big lush banyan/mango shade tree
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(x - 9, baseY - 54, 18, 54);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 6, baseY - 52, 7, 50);

    // Multi-tier pixel canopy
    ctx.fillStyle = '#14532d';
    ctx.fillRect(x - 46, baseY - 94, 92, 42);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(x - 40, baseY - 106, 80, 44);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(x - 32, baseY - 112, 64, 24);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(x - 20, baseY - 110, 34, 10);
    // Little golden mangoes
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x - 24, baseY - 76, 4, 5);
    ctx.fillRect(x + 18, baseY - 82, 4, 5);
    ctx.fillRect(x + 4, baseY - 68, 4, 5);
  }

  private drawVillageTree(ctx: CanvasRenderingContext2D, x: number, baseY: number, variant: number) {
    const h = 42 + variant * 8;
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(x - 4, baseY - h, 8, h);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 2, baseY - h + 2, 3, h - 2);

    const canopyY = baseY - h - 24;
    ctx.fillStyle = '#166534';
    ctx.fillRect(x - 22, canopyY + 8, 44, 24);
    ctx.fillStyle = variant === 1 ? '#15803d' : '#16a34a';
    ctx.fillRect(x - 18, canopyY, 36, 26);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(x - 12, canopyY + 2, 18, 8);
  }

  private drawStreetProps(ctx: CanvasRenderingContext2D, camX: number, viewW: number) {
    const ox = -Math.round(camX);
    const fenceY = GROUND_Y - 12;

    // White-cream wooden village fence along the road verge
    const startX = Math.max(0, Math.floor((camX - 40) / 24) * 24);
    const endX = Math.min(WORLD_WIDTH, camX + viewW + 40);

    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(Math.max(0, startX + ox), fenceY - 11, Math.min(viewW + 80, endX - startX), 2);
    ctx.fillRect(Math.max(0, startX + ox), fenceY - 5, Math.min(viewW + 80, endX - startX), 2);

    for (let x = startX; x <= endX; x += 24) {
      const sx = x + ox;
      ctx.fillStyle = '#f5f5f4';
      ctx.fillRect(sx, fenceY - 15, 4, 15);
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(sx + 3, fenceY - 14, 1, 14);
    }

    // Flower bushes & warm village lamp posts
    for (let x = 80; x < WORLD_WIDTH; x += 220) {
      const sx = x + ox;
      if (sx < -40 || sx > viewW + 40) continue;

      // Bush
      ctx.fillStyle = '#15803d';
      ctx.fillRect(sx - 12, fenceY - 8, 24, 10);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(sx - 9, fenceY - 10, 18, 6);
      // Tiny blossoms
      ctx.fillStyle = x % 440 === 80 ? '#f472b6' : '#facc15';
      ctx.fillRect(sx - 6, fenceY - 8, 2, 2);
      ctx.fillRect(sx + 3, fenceY - 9, 2, 2);
      ctx.fillRect(sx + 7, fenceY - 5, 2, 2);

      // Lamp post every 440px
      if (x % 440 === 80) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(sx + 40, fenceY - 58, 3, 58);
        ctx.fillRect(sx + 36, fenceY - 58, 11, 3);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(sx + 38, fenceY - 55, 7, 6);
        // Soft lamp glow
        const lg = ctx.createRadialGradient(sx + 41, fenceY - 52, 2, sx + 41, fenceY - 52, 26);
        lg.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
        lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(sx + 15, fenceY - 78, 52, 52);
      }
    }
  }

  private drawGround(ctx: CanvasRenderingContext2D, camX: number, viewW: number) {
    const ox = -Math.round(camX);

    // Grass verge behind path
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(0, GROUND_Y - 12, viewW, 12);
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(0, GROUND_Y - 12, viewW, 4);

    // Warm stone-paved village footpath (main walking plane)
    ctx.fillStyle = '#d6c3a5';
    ctx.fillRect(0, GROUND_Y, viewW, 32);
    // Top curb highlight
    ctx.fillStyle = '#ede0cc';
    ctx.fillRect(0, GROUND_Y, viewW, 3);
    // Bottom curb shadow
    ctx.fillStyle = '#a89070';
    ctx.fillRect(0, GROUND_Y + 29, viewW, 4);

    // Cobblestone tile details
    const startTile = Math.floor(camX / 28) * 28;
    for (let tx = startTile; tx < camX + viewW + 28; tx += 28) {
      const sx = tx + ox;
      ctx.fillStyle = '#c4ae8c';
      ctx.fillRect(sx + 2, GROUND_Y + 7, 12, 5);
      ctx.fillRect(sx + 16, GROUND_Y + 17, 10, 5);
      ctx.fillStyle = '#e7dac6';
      ctx.fillRect(sx + 3, GROUND_Y + 8, 9, 2);
      ctx.fillRect(sx + 17, GROUND_Y + 18, 7, 2);
    }

    // Foreground rich earth & lush green edge below path (great dark backdrop for mobile controls too!)
    ctx.fillStyle = '#3f6212';
    ctx.fillRect(0, GROUND_Y + 33, viewW, 14);
    ctx.fillStyle = '#292118';
    ctx.fillRect(0, GROUND_Y + 47, viewW, VIEW_H - (GROUND_Y + 47));
    ctx.fillStyle = '#3b2c20';
    ctx.fillRect(0, GROUND_Y + 47, viewW, 6);
  }

  public renderAtmosphereForeground(
    ctx: CanvasRenderingContext2D,
    camX: number,
    viewW: number,
    time: number
  ) {
    const ox = -camX;

    // 1. Floating golden dust motes & falling leaves
    for (const p of this.ambientParticles) {
      const sx = p.x + ox;
      if (sx < -10 || sx > viewW + 10) continue;
      if (p.isMote) {
        const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(p.phase * 1.4));
        ctx.fillStyle = `rgba(254, 249, 195, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(sx), Math.round(p.y), Math.ceil(p.size), Math.ceil(p.size));
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(sx), Math.round(p.y), 3, 2);
        ctx.fillStyle = '#14532d';
        ctx.fillRect(Math.round(sx) + 1, Math.round(p.y) + 1, 1, 1);
      }
    }

    // 2. HD-2D Volumetric Diagonal Sunbeams (subtle warm golden shafts)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) {
      const worldBeamX = 240 + i * 560;
      const sx = worldBeamX - camX * 0.92;
      if (sx < -140 || sx > viewW + 140) continue;
      const pulse = 0.065 + 0.025 * Math.sin(time * 0.9 + i * 1.7);
      const grad = ctx.createLinearGradient(sx, 0, sx - 70, GROUND_Y + 24);
      grad.addColorStop(0, `rgba(255, 248, 200, ${(pulse * 1.3).toFixed(3)})`);
      grad.addColorStop(0.6, `rgba(254, 224, 138, ${pulse.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(254, 224, 138, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 54, 0);
      ctx.lineTo(sx - 22, GROUND_Y + 28);
      ctx.lineTo(sx - 84, GROUND_Y + 28);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Foreground Parallax Silhouette Grass Tufts (1.18x for authentic HD-2D depth-of-field feel)
    const fgStart = Math.floor((camX * 1.18) / 70) * 70;
    for (let gx = fgStart; gx < camX * 1.18 + viewW + 70; gx += 70) {
      const sx = Math.round(gx - camX * 1.18);
      ctx.fillStyle = '#1a2e05';
      ctx.fillRect(sx, VIEW_H - 18, 4, 18);
      ctx.fillRect(sx + 5, VIEW_H - 13, 3, 13);
      ctx.fillRect(sx - 4, VIEW_H - 11, 3, 11);
    }

    // 4. Gentle HD-2D Warm Edge Vignette
    const vig = ctx.createRadialGradient(
      viewW / 2,
      VIEW_H * 0.45,
      viewW * 0.32,
      viewW / 2,
      VIEW_H * 0.5,
      viewW * 0.78
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(20, 14, 8, 0.28)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, viewW, VIEW_H);
  }
}
