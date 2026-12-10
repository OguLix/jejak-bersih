import { soundEngine } from './audio';
import {
  getRankForResult,
  getZoneName,
  HANDWASH_6_STEPS,
  LINA_TIPS,
  PHBS_RESULT_FACTS,
  TRASH_CATALOG,
} from './data';
import { getSpriteAtlas, SpriteAtlas } from './sprites';
import {
  BinStation,
  ControlMode,
  EduPauseCard,
  GamePhase,
  HudSnapshot,
  InputState,
  NearbyPrompt,
  RoundSummary,
  SinkStation,
  TrashCategory,
  TrashDef,
  WorldTrashItem,
} from './types';
import { GROUND_Y, VIEW_H, WORLD_WIDTH, WorldRenderer } from './worldRenderer';

const HIGH_SCORE_KEY = 'jejak_bersih_high_score';
const ROUND_DURATION_SEC = 90;
const MAX_BAG = 3;
const MAX_LIVES = 3;
const EDU_PAUSE_MS = 2400;

interface FxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  shape: 'square' | 'bubble' | 'star' | 'germ';
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onEduPause: (card: EduPauseCard | null) => void;
  onRoundEnd: (summary: RoundSummary) => void;
}

export class JejakBersihEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private atlas: SpriteAtlas;
  private worldRenderer: WorldRenderer;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedTime = 0;
  private hudThrottle = 0;

  private phase: GamePhase = 'TITLE';
  private controlMode: ControlMode = 'laptop';

  // Player state
  private playerX = 220;
  private playerVx = 0;
  private playerFacing: 1 | -1 = 1;
  private walkAnimTimer = 0;
  private stepSoundTimer = 0;
  private isDashing = false;
  private dashPrev = false;
  private washAnimTimer = 0;
  private hurtFlashTimer = 0;

  // Companion "Lina" state
  private linaX = 178;
  private linaY = GROUND_Y - 12;
  private linaFacing: 1 | -1 = 1;
  private linaBubbleText = LINA_TIPS.welcome[0];
  private linaBubbleTimer = 5.5;
  private handwashStepIdx = 0;

  // Camera
  private camX = 0;
  private viewW = 480;

  // Input
  private input: InputState = { left: false, right: false, dash: false };

  // Gameplay state
  private score = 0;
  private combo = 0;
  private maxCombo = 0;
  private lives = MAX_LIVES;
  private timeLeft = ROUND_DURATION_SEC;
  private lastTickSecond = 10;
  private bag: TrashDef[] = [];
  private cleanliness = 100;
  private pickupsSinceWash = 0;
  private sortedOrganik = 0;
  private sortedAnorganik = 0;
  private mistakes = 0;
  private handWashes = 0;
  private dirtyWarned = false;

  // World entities
  private trashItems: WorldTrashItem[] = [];
  private binStations: BinStation[] = [];
  private sinkStations: SinkStation[] = [];
  private particles: FxParticle[] = [];
  private floatingTexts: FloatingText[] = [];

  // Edu pause timer
  private eduPauseCard: EduPauseCard | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: EngineCallbacks,
    initialControlMode: ControlMode
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context unavailable');
    this.ctx = context;
    this.atlas = getSpriteAtlas();
    this.worldRenderer = new WorldRenderer();
    this.callbacks = callbacks;
    this.controlMode = initialControlMode;

    this.setupWorldEntities();
    this.resize();
  }

  public setControlMode(mode: ControlMode) {
    this.controlMode = mode;
  }

  public setInput(partial: Partial<InputState>) {
    this.input = { ...this.input, ...partial };
  }

  public clearInputs() {
    this.input = { left: false, right: false, dash: false };
  }

  public cycleBagItem(targetIndex?: number) {
    if (this.phase !== 'PLAYING' || this.bag.length <= 1) return;
    if (targetIndex !== undefined && targetIndex > 0 && targetIndex < this.bag.length) {
      const [chosen] = this.bag.splice(targetIndex, 1);
      this.bag.unshift(chosen);
    } else {
      const first = this.bag.shift();
      if (first) this.bag.push(first);
    }
    soundEngine.playClick();
    this.emitHud();
  }

  public startNewGame() {
    this.phase = 'PLAYING';
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.lives = MAX_LIVES;
    this.timeLeft = ROUND_DURATION_SEC;
    this.lastTickSecond = 11;
    this.bag = [];
    this.cleanliness = 100;
    this.pickupsSinceWash = 0;
    this.sortedOrganik = 0;
    this.sortedAnorganik = 0;
    this.mistakes = 0;
    this.handWashes = 0;
    this.dirtyWarned = false;
    this.eduPauseCard = null;
    this.particles = [];
    this.floatingTexts = [];
    this.clearInputs();

    this.playerX = 210;
    this.playerVx = 0;
    this.playerFacing = 1;
    this.linaX = 166;
    this.camX = 0;
    this.washAnimTimer = 0;
    this.hurtFlashTimer = 0;
    this.handwashStepIdx = 0;

    this.setupWorldEntities();
    this.setLinaSpeech(LINA_TIPS.welcome[0], 5.5);
    this.callbacks.onEduPause(null);
    this.emitHud();
  }

  public returnToTitle() {
    this.phase = 'TITLE';
    this.eduPauseCard = null;
    this.clearInputs();
    this.callbacks.onEduPause(null);
  }

  public dismissEduPauseEarly() {
    if (this.phase !== 'EDU_PAUSE') return;
    this.resumeFromEduPause();
  }

  private setupWorldEntities() {
    // 4 well-spaced Bin Stations along the 3400px street
    this.binStations = [
      {
        id: 'bin_gerbang',
        label: 'Pos Gerbang Desa',
        zoneName: 'Gerbang Desa Asri',
        organikX: 430,
        anorganikX: 486,
        organikLidTimer: 0,
        anorganikLidTimer: 0,
      },
      {
        id: 'bin_sekolah',
        label: 'Pos Halaman Sekolah',
        zoneName: 'Halaman SD Nusantara',
        organikX: 1220,
        anorganikX: 1276,
        organikLidTimer: 0,
        anorganikLidTimer: 0,
      },
      {
        id: 'bin_balai',
        label: 'Pos Balai Desa',
        zoneName: 'Balai Desa & Posyandu',
        organikX: 2040,
        anorganikX: 2096,
        organikLidTimer: 0,
        anorganikLidTimer: 0,
      },
      {
        id: 'bin_taman',
        label: 'Pos Taman Sehat',
        zoneName: 'Taman Sehat & Kantin',
        organikX: 2880,
        anorganikX: 2936,
        organikLidTimer: 0,
        anorganikLidTimer: 0,
      },
    ];

    // 3 Soap Sinks (Wastafel Sabun) along the street
    this.sinkStations = [
      { id: 'sink_1', zoneName: 'Dekat Gerbang & SD', x: 840, splashTimer: 0 },
      { id: 'sink_2', zoneName: 'Depan Balai Desa', x: 1690, splashTimer: 0 },
      { id: 'sink_3', zoneName: 'Depan Kantin Sehat', x: 2540, splashTimer: 0 },
    ];

    // Spawn 24 trash items covering ALL 14 catalog varieties + 10 shuffled extras
    const pool: TrashDef[] = [...TRASH_CATALOG];
    const extras = [...TRASH_CATALOG].sort(() => Math.random() - 0.5).slice(0, 10);
    pool.push(...extras);
    // Shuffle final spawn order
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    // Valid x slots avoiding bins & sinks so prompts never clash
    const blockedRanges = [
      ...this.binStations.map((b) => [b.organikX - 42, b.anorganikX + 42] as [number, number]),
      ...this.sinkStations.map((s) => [s.x - 45, s.x + 45] as [number, number]),
      [170, 260] as [number, number], // player start clear zone
    ];

    const candidateXs: number[] = [];
    for (let x = 295; x <= WORLD_WIDTH - 140; x += 108) {
      const jitter = Math.round((Math.random() - 0.5) * 32);
      const finalX = Math.max(270, Math.min(WORLD_WIDTH - 120, x + jitter));
      const overlaps = blockedRanges.some(([minX, maxX]) => finalX >= minX && finalX <= maxX);
      if (!overlaps) {
        candidateXs.push(finalX);
      }
    }

    // Ensure we have enough well-spaced positions for all 24 items
    while (candidateXs.length < pool.length) {
      const tryX = 280 + Math.random() * (WORLD_WIDTH - 420);
      const overlapsBlocked = blockedRanges.some(([a, b]) => tryX >= a && tryX <= b);
      const tooClose = candidateXs.some((cx) => Math.abs(cx - tryX) < 58);
      if (!overlapsBlocked && !tooClose) {
        candidateXs.push(Math.round(tryX));
      }
    }

    candidateXs.sort((a, b) => a - b);
    this.trashItems = pool.slice(0, candidateXs.length).map((def, idx) => ({
      uid: idx + 1,
      def,
      x: candidateXs[idx],
      yOffset: (idx % 3) * 3,
      collected: false,
      bobPhase: idx * 0.85,
    }));
  }

  public start() {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - this.lastTimestamp) / 1000);
      this.lastTimestamp = now;
      this.update(dt, now);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(220, Math.floor(rect.height));

    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    const aspect = w / h;
    this.viewW = Math.max(300, Math.min(580, Math.round(VIEW_H * aspect)));
  }

  public triggerInteract() {
    if (this.phase !== 'PLAYING') return;

    const target = this.findBestInteraction();
    if (!target) {
      if (this.bag.length >= MAX_BAG) {
        soundEngine.playBagFull();
        this.spawnFloatingText(this.playerX, GROUND_Y - 38, 'Tas Penuh! Cari Tong!', '#fbbf24');
      }
      return;
    }

    if (target.kind === 'sink') {
      this.handleWashHands(target.sink);
      return;
    }

    if (target.kind === 'bin_organik' || target.kind === 'bin_anorganik') {
      const binCat: TrashCategory = target.kind === 'bin_organik' ? 'organik' : 'anorganik';
      this.handleDepositToBin(target.station, binCat);
      return;
    }

    if (target.kind === 'trash') {
      this.handlePickupTrash(target.item);
    }
  }

  private handlePickupTrash(item: WorldTrashItem) {
    if (this.bag.length >= MAX_BAG) {
      soundEngine.playBagFull();
      this.spawnFloatingText(this.playerX, GROUND_Y - 38, 'Tas Penuh (3/3)!', '#fbbf24');
      this.setLinaSpeech(LINA_TIPS.bagHeavy[1], 4.2);
      return;
    }

    item.collected = true;
    this.bag.push(item.def);
    this.pickupsSinceWash += 1;

    // Hand cleanliness decreases with each pickup; after 3 pickups it drops to dirty (<= 10%)
    this.cleanliness = Math.max(0, 100 - this.pickupsSinceWash * 34);
    soundEngine.playPickup();

    this.spawnBurst(item.x, GROUND_Y + 6, '#fef08a', 7, 'square');
    this.spawnFloatingText(item.x, GROUND_Y - 20, `+ ${item.def.name}`, '#fef9c3');

    if (this.pickupsSinceWash >= 3 && !this.dirtyWarned) {
      this.dirtyWarned = true;
      this.setLinaSpeech(
        LINA_TIPS.handsDirty[Math.floor(Math.random() * LINA_TIPS.handsDirty.length)],
        5.5
      );
    } else if (this.bag.length === MAX_BAG) {
      this.setLinaSpeech(LINA_TIPS.bagHeavy[0], 4.5);
    }

    this.emitHud();
  }

  private handleDepositToBin(station: BinStation, binCat: TrashCategory) {
    if (this.bag.length === 0) {
      this.spawnFloatingText(this.playerX, GROUND_Y - 36, 'Tas masih kosong!', '#e2e8f0');
      return;
    }

    const activeItem = this.bag.shift()!;
    const binX = binCat === 'organik' ? station.organikX : station.anorganikX;

    if (binCat === 'organik') {
      station.organikLidTimer = 0.5;
    } else {
      station.anorganikLidTimer = 0.5;
    }

    if (activeItem.category === binCat) {
      // Correct bin!
      this.combo += 1;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      const dirtyPenaltyNote = this.isHandsDirty();
      const basePts = 100 + Math.min(this.combo - 1, 8) * 25;
      this.score += basePts;

      if (binCat === 'organik') this.sortedOrganik += 1;
      else this.sortedAnorganik += 1;

      soundEngine.playCorrect(this.combo);
      this.spawnBurst(binX, GROUND_Y - 14, '#fde047', 12, 'star');
      this.spawnBurst(binX, GROUND_Y - 10, '#4ade80', 8, 'square');
      this.spawnFloatingText(
        binX,
        GROUND_Y - 36,
        `+${basePts}${this.combo >= 2 ? ` (${this.combo}x!)` : ''}`,
        '#4ade80'
      );

      const remaining = this.getRemainingTrashCount();
      if (remaining === 0) {
        this.finishRound('CLEARED');
        return;
      }

      if (remaining <= 4) {
        this.setLinaSpeech(LINA_TIPS.almostClean[0], 4.5);
      } else if (this.combo > 0 && this.combo % 4 === 0 && !dirtyPenaltyNote) {
        this.setLinaSpeech(
          LINA_TIPS.streak[Math.floor(Math.random() * LINA_TIPS.streak.length)],
          4.2
        );
      }
    } else {
      // Wrong bin! Lose 1 heart & trigger 2-second educational pause card
      this.combo = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.mistakes += 1;
      this.hurtFlashTimer = 0.45;
      soundEngine.playWrong();
      this.spawnBurst(binX, GROUND_Y - 14, '#f87171', 10, 'square');

      // Put the item back into remaining or count as missed? Better: return item to bag if lives > 0 so they can sort it properly right after learning!
      if (this.lives > 0) {
        this.bag.unshift(activeItem);
      }

      const card: EduPauseCard = {
        item: activeItem,
        chosenCategory: binCat,
        remainingLives: this.lives,
        durationMs: EDU_PAUSE_MS,
        startedAt: performance.now(),
      };
      this.eduPauseCard = card;
      this.phase = 'EDU_PAUSE';
      this.clearInputs();
      this.callbacks.onEduPause(card);
    }

    this.emitHud();
  }

  private handleWashHands(sink: SinkStation) {
    const wasDirty = this.isHandsDirty();
    const hadSomeDirt = this.cleanliness < 100;

    sink.splashTimer = 1.0;
    this.washAnimTimer = 0.9;
    this.cleanliness = 100;
    this.pickupsSinceWash = 0;
    this.dirtyWarned = false;
    this.handWashes += 1;

    soundEngine.playWashHands();

    // Rich pixel soap bubbles burst!
    for (let i = 0; i < 22; i++) {
      this.particles.push({
        x: sink.x + (Math.random() - 0.5) * 26,
        y: GROUND_Y - 16 + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 34,
        vy: -22 - Math.random() * 34,
        life: 0.7 + Math.random() * 0.65,
        maxLife: 1.35,
        size: 2.5 + Math.random() * 3,
        color: i % 3 === 0 ? '#bae6fd' : '#ffffff',
        shape: 'bubble',
      });
    }

    const bonus = wasDirty ? 150 : hadSomeDirt ? 75 : 25;
    this.score += bonus;
    this.spawnFloatingText(
      sink.x,
      GROUND_Y - 40,
      `+${bonus} PHBS Bersih!`,
      '#38bdf8'
    );

    const stepTip = HANDWASH_6_STEPS[this.handwashStepIdx % HANDWASH_6_STEPS.length];
    this.handwashStepIdx += 1;
    this.setLinaSpeech(stepTip, 6.2);
    this.emitHud();
  }

  private resumeFromEduPause() {
    this.eduPauseCard = null;
    this.callbacks.onEduPause(null);
    if (this.lives <= 0) {
      this.finishRound('OUT_OF_LIVES');
    } else {
      this.phase = 'PLAYING';
      this.emitHud();
    }
  }

  private finishRound(reason: 'CLEARED' | 'TIME_UP' | 'OUT_OF_LIVES') {
    this.phase = 'RESULTS';
    this.clearInputs();

    if (reason === 'CLEARED') {
      const timeBonus = Math.ceil(this.timeLeft) * 15;
      this.score += timeBonus;
    }

    let prevHigh = 0;
    try {
      prevHigh = Number(localStorage.getItem(HIGH_SCORE_KEY) || '0') || 0;
    } catch {
      prevHigh = 0;
    }
    const isNewHighScore = this.score > prevHigh;
    const highScore = Math.max(prevHigh, this.score);
    if (isNewHighScore) {
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
      } catch {
        // ignore
      }
    }

    soundEngine.playRoundEnd(reason === 'CLEARED' || this.score >= 1200);

    const rank = getRankForResult(this.score, reason === 'CLEARED', this.mistakes);
    const fact = PHBS_RESULT_FACTS[Math.floor(Math.random() * PHBS_RESULT_FACTS.length)];

    this.callbacks.onRoundEnd({
      score: this.score,
      highScore,
      isNewHighScore,
      reason,
      sortedTotal: this.sortedOrganik + this.sortedAnorganik,
      totalSpawned: this.trashItems.length,
      sortedOrganik: this.sortedOrganik,
      sortedAnorganik: this.sortedAnorganik,
      mistakes: this.mistakes,
      maxCombo: this.maxCombo,
      handWashes: this.handWashes,
      timeRemainingSec: Math.ceil(this.timeLeft),
      rankTitle: rank.title,
      rankSubtitle: rank.subtitle,
      phbsFact: fact,
    });
  }

  private isHandsDirty(): boolean {
    return this.pickupsSinceWash >= 3 || this.cleanliness <= 15;
  }

  private getSpeedMultiplier(): number {
    // Bag weight slows movement slightly so players actively deposit trash
    const bagPenalty = [1.0, 0.91, 0.81, 0.68][this.bag.length] ?? 0.68;
    const dirtyPenalty = this.isHandsDirty() ? 0.94 : 1.0;
    return bagPenalty * dirtyPenalty;
  }

  private getRemainingTrashCount(): number {
    const onGround = this.trashItems.filter((t) => !t.collected).length;
    return onGround + this.bag.length;
  }

  private setLinaSpeech(text: string, duration = 4.8) {
    this.linaBubbleText = text;
    this.linaBubbleTimer = duration;
  }

  private spawnBurst(
    x: number,
    y: number,
    color: string,
    count: number,
    shape: FxParticle['shape']
  ) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 25 + Math.random() * 48;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 26,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: shape === 'star' ? 3 : 2,
        color,
        shape,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string) {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  private findBestInteraction():
    | { kind: 'sink'; sink: SinkStation; dist: number }
    | { kind: 'bin_organik'; station: BinStation; dist: number }
    | { kind: 'bin_anorganik'; station: BinStation; dist: number }
    | { kind: 'trash'; item: WorldTrashItem; dist: number }
    | null {
    // 1. Check nearby sink first if hands are not 100% clean (or within close range)
    for (const sink of this.sinkStations) {
      const d = Math.abs(this.playerX - sink.x);
      if (d < 34) {
        return { kind: 'sink', sink, dist: d };
      }
    }

    // 2. Check nearby bins if player has at least 1 item in bag
    if (this.bag.length > 0) {
      let bestBin:
        | { kind: 'bin_organik' | 'bin_anorganik'; station: BinStation; dist: number }
        | null = null;
      for (const st of this.binStations) {
        const dOrg = Math.abs(this.playerX - st.organikX);
        if (dOrg < 28 && (!bestBin || dOrg < bestBin.dist)) {
          bestBin = { kind: 'bin_organik', station: st, dist: dOrg };
        }
        const dAn = Math.abs(this.playerX - st.anorganikX);
        if (dAn < 28 && (!bestBin || dAn < bestBin.dist)) {
          bestBin = { kind: 'bin_anorganik', station: st, dist: dAn };
        }
      }
      if (bestBin) return bestBin;
    }

    // 3. Check closest uncollected trash item
    let closestTrash: WorldTrashItem | null = null;
    let minD = 32;
    for (const item of this.trashItems) {
      if (item.collected) continue;
      const d = Math.abs(this.playerX - item.x);
      if (d < minD) {
        minD = d;
        closestTrash = item;
      }
    }
    if (closestTrash) {
      return { kind: 'trash', item: closestTrash, dist: minD };
    }

    return null;
  }

  private buildNearbyPrompt(): NearbyPrompt | null {
    const target = this.findBestInteraction();
    if (!target) return null;

    if (target.kind === 'sink') {
      return {
        kind: 'sink',
        title: 'Wastafel Sabun',
        subtitle: this.isHandsDirty()
          ? 'Cuci Tangan (+150 PHBS!)'
          : 'Cuci Tangan Pakai Sabun',
        worldX: target.sink.x,
      };
    }

    if (target.kind === 'bin_organik') {
      const active = this.bag[0];
      return {
        kind: 'bin_organik',
        title: 'Tong HIJAU (Organik)',
        subtitle: active ? `Buang ${active.name}` : 'Untuk Sampah Organik',
        worldX: target.station.organikX,
      };
    }

    if (target.kind === 'bin_anorganik') {
      const active = this.bag[0];
      return {
        kind: 'bin_anorganik',
        title: 'Tong KUNING (Anorganik)',
        subtitle: active ? `Buang ${active.name}` : 'Untuk Sampah Anorganik',
        worldX: target.station.anorganikX,
      };
    }

    return {
      kind: 'trash',
      title: target.item.def.name,
      subtitle: this.bag.length >= MAX_BAG ? 'Tas Penuh (3/3)!' : 'Ambil Sampah',
      worldX: target.item.x,
    };
  }

  private update(dt: number, now: number) {
    this.elapsedTime += dt;
    this.worldRenderer.update(dt);

    if (this.phase === 'TITLE') {
      // Gentle scenic showcase pan across village & schoolyard
      const pan = (Math.sin(this.elapsedTime * 0.14) * 0.5 + 0.5) * 980;
      this.camX = 120 + pan;
      this.playerX = this.camX + this.viewW * 0.42;
      this.linaX = this.playerX - 38;
      this.walkAnimTimer += dt * 4.2;
      return;
    }

    if (this.phase === 'EDU_PAUSE') {
      if (this.eduPauseCard && now - this.eduPauseCard.startedAt >= this.eduPauseCard.durationMs) {
        this.resumeFromEduPause();
      }
      return;
    }

    if (this.phase !== 'PLAYING') return;

    // Timer countdown
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const secCeil = Math.ceil(this.timeLeft);
    if (secCeil <= 10 && secCeil > 0 && secCeil < this.lastTickSecond) {
      this.lastTickSecond = secCeil;
      soundEngine.playTick();
    }
    if (this.timeLeft <= 0) {
      this.finishRound('TIME_UP');
      return;
    }

    // Player movement with bag weight & dash
    const moveDir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    const speedMult = this.getSpeedMultiplier();
    this.isDashing = this.input.dash && moveDir !== 0;

    if (this.isDashing && !this.dashPrev) {
      soundEngine.playDash();
    }
    this.dashPrev = this.isDashing;

    const baseSpeed = this.isDashing ? 188 : 112;
    const targetVx = moveDir * baseSpeed * speedMult;
    this.playerVx += (targetVx - this.playerVx) * Math.min(1, dt * 16);
    this.playerX += this.playerVx * dt;
    this.playerX = Math.max(55, Math.min(WORLD_WIDTH - 55, this.playerX));

    if (moveDir !== 0) {
      this.playerFacing = moveDir > 0 ? 1 : -1;
      this.walkAnimTimer += dt * (this.isDashing ? 13 : 8.5);
      this.stepSoundTimer -= dt;
      if (this.stepSoundTimer <= 0) {
        this.stepSoundTimer = this.isDashing ? 0.21 : 0.34;
        soundEngine.playStep();
        // Footstep dust puff
        this.particles.push({
          x: this.playerX - this.playerFacing * 6,
          y: GROUND_Y + 13,
          vx: -this.playerFacing * (12 + Math.random() * 12),
          vy: -6 - Math.random() * 8,
          life: 0.28,
          maxLife: 0.28,
          size: this.isDashing ? 3 : 2,
          color: '#e7dac6',
          shape: 'square',
        });
      }
    } else {
      this.walkAnimTimer = 0;
    }

    // Germ particles around player when hands are dirty!
    if (this.isHandsDirty() && Math.random() < dt * 7.5) {
      this.particles.push({
        x: this.playerX + (Math.random() - 0.5) * 18,
        y: GROUND_Y - 12 + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 10,
        vy: -10 - Math.random() * 12,
        life: 0.65,
        maxLife: 0.65,
        size: 2.5,
        color: Math.random() > 0.45 ? '#a3e635' : '#c084fc',
        shape: 'germ',
      });
    }

    // Smooth camera follow with slight look-ahead
    const lookAhead = this.playerFacing * 28;
    const targetCamX = Math.max(
      0,
      Math.min(WORLD_WIDTH - this.viewW, this.playerX + lookAhead - this.viewW * 0.5)
    );
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 6.5);

    // Companion "Lina" smooth follow
    const desiredLinaX = this.playerX - this.playerFacing * 34;
    const linaDiff = desiredLinaX - this.linaX;
    this.linaX += linaDiff * Math.min(1, dt * 4.2);
    if (Math.abs(linaDiff) > 2) {
      this.linaFacing = linaDiff > 0 ? 1 : -1;
    } else {
      this.linaFacing = this.playerFacing;
    }
    this.linaY = GROUND_Y - 14 + Math.sin(this.elapsedTime * 4.4) * 2.6;

    if (this.linaBubbleTimer > 0) {
      this.linaBubbleTimer = Math.max(0, this.linaBubbleTimer - dt);
    }

    // Timers on stations & effects
    if (this.washAnimTimer > 0) this.washAnimTimer = Math.max(0, this.washAnimTimer - dt);
    if (this.hurtFlashTimer > 0) this.hurtFlashTimer = Math.max(0, this.hurtFlashTimer - dt);

    for (const b of this.binStations) {
      if (b.organikLidTimer > 0) b.organikLidTimer = Math.max(0, b.organikLidTimer - dt);
      if (b.anorganikLidTimer > 0) b.anorganikLidTimer = Math.max(0, b.anorganikLidTimer - dt);
    }
    for (const s of this.sinkStations) {
      if (s.splashTimer > 0) s.splashTimer = Math.max(0, s.splashTimer - dt);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.shape === 'square' || p.shape === 'star') {
        p.vy += 85 * dt;
      } else if (p.shape === 'bubble') {
        p.vx += Math.sin(this.elapsedTime * 6 + i) * 6 * dt;
      }
    }

    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y -= 22 * dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    // Throttled HUD updates (~12 fps for React HUD smoothness without overhead)
    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.08) {
      this.hudThrottle = 0;
      this.emitHud();
    }
  }

  private getNearestDirection(positions: number[]): -1 | 0 | 1 {
    let bestDist = Infinity;
    let bestDx = 0;
    for (const px of positions) {
      const dx = px - this.playerX;
      if (Math.abs(dx) < bestDist) {
        bestDist = Math.abs(dx);
        bestDx = dx;
      }
    }
    if (bestDist < 42) return 0;
    return bestDx > 0 ? 1 : -1;
  }

  private emitHud() {
    const activePrompt = this.buildNearbyPrompt();
    const sortedCount = this.sortedOrganik + this.sortedAnorganik;
    const binPositions = this.binStations.map((b) => (b.organikX + b.anorganikX) / 2);
    const sinkPositions = this.sinkStations.map((s) => s.x);

    this.callbacks.onHudUpdate({
      score: this.score,
      combo: this.combo,
      lives: this.lives,
      maxLives: MAX_LIVES,
      timeLeftSec: Math.ceil(this.timeLeft),
      bag: [...this.bag],
      maxBag: MAX_BAG,
      speedPercent: Math.round(this.getSpeedMultiplier() * 100),
      cleanliness: Math.round(this.cleanliness),
      isHandsDirty: this.isHandsDirty(),
      pickupsSinceWash: this.pickupsSinceWash,
      sortedCount,
      totalTrashCount: this.trashItems.length,
      zoneName: getZoneName(this.playerX),
      activePrompt,
      progressRatio: this.playerX / WORLD_WIDTH,
      nearestBinDirection: this.getNearestDirection(binPositions),
      nearestSinkDirection: this.getNearestDirection(sinkPositions),
    });
  }

  private render() {
    const ctx = this.ctx;
    const scaleX = this.canvas.width / this.viewW;
    const scaleY = this.canvas.height / VIEW_H;

    ctx.save();
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    ctx.imageSmoothingEnabled = false;

    // 1. Parallax village & schoolyard background + footpath
    this.worldRenderer.renderBackground(ctx, this.camX, this.viewW, this.elapsedTime);

    const ox = -this.camX;
    const activePrompt = this.phase === 'PLAYING' ? this.buildNearbyPrompt() : null;

    // 2. Render Soap Sinks (Wastafel Sabun) with HD-2D light halo
    for (const sink of this.sinkStations) {
      const sx = Math.round(sink.x + ox);
      if (sx < -45 || sx > this.viewW + 45) continue;

      // Soft HD-2D glowing light aura around sink
      const glowPulse = 0.28 + 0.1 * Math.sin(this.elapsedTime * 3.2);
      const glowRadius = this.isHandsDirty() ? 38 : 26;
      const g = ctx.createRadialGradient(sx, GROUND_Y - 10, 4, sx, GROUND_Y - 10, glowRadius);
      g.addColorStop(
        0,
        this.isHandsDirty()
          ? `rgba(56, 189, 248, ${(glowPulse + 0.22).toFixed(2)})`
          : `rgba(186, 230, 253, ${glowPulse.toFixed(2)})`
      );
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(sx - glowRadius, GROUND_Y - 10 - glowRadius, glowRadius * 2, glowRadius * 2);

      // Ground shadow
      ctx.fillStyle = 'rgba(28, 22, 16, 0.34)';
      ctx.fillRect(sx - 12, GROUND_Y + 3, 24, 5);

      ctx.drawImage(this.atlas.sink, sx - 13, GROUND_Y - 26, 26, 30);

      // Label plate above sink
      ctx.fillStyle = 'rgba(12, 74, 110, 0.88)';
      ctx.fillRect(sx - 23, GROUND_Y - 37, 46, 9);
      ctx.fillStyle = '#e0f2fe';
      ctx.font = 'bold 5px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WASTAFEL', sx, GROUND_Y - 31);
    }

    // 3. Render Bin Stations (Tong HIJAU Organik + Tong KUNING Anorganik)
    for (const st of this.binStations) {
      const orgX = Math.round(st.organikX + ox);
      const anX = Math.round(st.anorganikX + ox);
      if (anX < -40 || orgX > this.viewW + 40) continue;

      // Subtle guiding glow when player carries items
      if (this.bag.length > 0 && this.phase === 'PLAYING') {
        const bg = ctx.createRadialGradient((orgX + anX) / 2, GROUND_Y - 6, 8, (orgX + anX) / 2, GROUND_Y - 6, 48);
        bg.addColorStop(0, 'rgba(254, 240, 138, 0.24)');
        bg.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = bg;
        ctx.fillRect((orgX + anX) / 2 - 48, GROUND_Y - 54, 96, 96);
      }

      // Shadows
      ctx.fillStyle = 'rgba(28, 22, 16, 0.36)';
      ctx.fillRect(orgX - 10, GROUND_Y + 4, 20, 5);
      ctx.fillRect(anX - 10, GROUND_Y + 4, 20, 5);

      // Organik (Hijau)
      const orgOpen =
        st.organikLidTimer > 0 ||
        (activePrompt?.kind === 'bin_organik' && Math.abs(activePrompt.worldX - st.organikX) < 5);
      ctx.drawImage(
        orgOpen ? this.atlas.bins.organikOpen : this.atlas.bins.organikClosed,
        orgX - 10,
        GROUND_Y - 21,
        20,
        26
      );
      ctx.fillStyle = '#14532d';
      ctx.fillRect(orgX - 18, GROUND_Y - 32, 36, 9);
      ctx.fillStyle = '#dcfce7';
      ctx.font = 'bold 5px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ORGANIK', orgX, GROUND_Y - 26);

      // Anorganik (Kuning)
      const anOpen =
        st.anorganikLidTimer > 0 ||
        (activePrompt?.kind === 'bin_anorganik' && Math.abs(activePrompt.worldX - st.anorganikX) < 5);
      ctx.drawImage(
        anOpen ? this.atlas.bins.anorganikOpen : this.atlas.bins.anorganikClosed,
        anX - 10,
        GROUND_Y - 21,
        20,
        26
      );
      ctx.fillStyle = '#854d0e';
      ctx.fillRect(anX - 22, GROUND_Y - 32, 44, 9);
      ctx.fillStyle = '#fef9c3';
      ctx.fillText('ANORGANIK', anX, GROUND_Y - 26);
    }

    // 4. Render Uncollected Trash Items with HD-2D shimmer glow
    for (const item of this.trashItems) {
      if (item.collected) continue;
      const sx = Math.round(item.x + ox);
      if (sx < -28 || sx > this.viewW + 28) continue;

      const bob = Math.sin(this.elapsedTime * 3.2 + item.bobPhase) * 1.8;
      const baseY = GROUND_Y + 9 + item.yOffset;

      // Soft HD-2D ground glow
      const tg = ctx.createRadialGradient(sx, baseY - 2, 2, sx, baseY - 2, 16);
      tg.addColorStop(0, 'rgba(254, 249, 195, 0.45)');
      tg.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = tg;
      ctx.fillRect(sx - 16, baseY - 18, 32, 32);

      // Shadow
      ctx.fillStyle = 'rgba(28, 22, 16, 0.35)';
      ctx.fillRect(sx - 6, baseY + 4, 12, 3);

      // Crisp 16x16 pixel sprite
      const spr = this.atlas.trash[item.def.id];
      ctx.drawImage(spr, sx - 8, Math.round(baseY - 11 + bob), 16, 16);
    }

    // 5. Render Companion "Lina"
    const linaSx = Math.round(this.linaX + ox);
    const linaSy = Math.round(this.linaY);
    // Lina shadow
    ctx.fillStyle = 'rgba(28, 22, 16, 0.25)';
    ctx.fillRect(linaSx - 5, GROUND_Y + 11, 10, 3);
    // Lina gentle emerald glow
    const lGlow = ctx.createRadialGradient(linaSx, linaSy, 2, linaSx, linaSy, 16);
    lGlow.addColorStop(0, 'rgba(134, 239, 172, 0.35)');
    lGlow.addColorStop(1, 'rgba(134, 239, 172, 0)');
    ctx.fillStyle = lGlow;
    ctx.fillRect(linaSx - 16, linaSy - 16, 32, 32);

    const linaSpr =
      Math.floor(this.elapsedTime * 4) % 2 === 0
        ? this.atlas.lina.frame1
        : this.atlas.lina.frame2;
    ctx.save();
    ctx.translate(linaSx, linaSy);
    ctx.scale(this.linaFacing, 1);
    ctx.drawImage(linaSpr, -7, -8, 14, 16);
    ctx.restore();

    // 6. Render Main Player Character
    const pSx = Math.round(this.playerX + ox);
    const pFootY = GROUND_Y + 14;

    // Ground oval shadow
    ctx.fillStyle = 'rgba(24, 18, 12, 0.42)';
    ctx.fillRect(pSx - 9, pFootY - 2, 18, 4);
    ctx.fillRect(pSx - 7, pFootY - 3, 14, 6);

    // Choose animation frame
    let playerSpr = this.atlas.player.idle;
    const isMoving = Math.abs(this.playerVx) > 8 || this.phase === 'TITLE';
    if (this.isDashing) {
      playerSpr = this.atlas.player.dash;
    } else if (isMoving) {
      const cycle = Math.floor(this.walkAnimTimer) % 4;
      if (cycle === 1) playerSpr = this.atlas.player.walk1;
      else if (cycle === 3) playerSpr = this.atlas.player.walk2;
      else playerSpr = this.atlas.player.idle;
    }

    const idleBreath = !isMoving ? Math.round(Math.sin(this.elapsedTime * 4.5) * 0.6) : 0;

    ctx.save();
    ctx.translate(pSx, pFootY + idleBreath);
    ctx.scale(this.playerFacing, 1);
    if (this.hurtFlashTimer > 0 && Math.floor(this.hurtFlashTimer * 24) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }
    ctx.drawImage(playerSpr, -9, -24, 18, 24);

    // Draw active carried trash item in player's hand!
    if (this.bag.length > 0 && this.phase !== 'TITLE') {
      const activeTrashSpr = this.atlas.trash[this.bag[0].id];
      const bobItem = Math.round(Math.sin(this.elapsedTime * 6) * 1);
      ctx.drawImage(activeTrashSpr, 4, -18 + bobItem, 11, 11);
    }
    ctx.restore();

    // Soap foam ring around player during wash animation
    if (this.washAnimTimer > 0) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
      for (let i = 0; i < 6; i++) {
        const a = this.elapsedTime * 8 + i * 1.05;
        const bx = pSx + Math.cos(a) * 11;
        const by = pFootY - 12 + Math.sin(a) * 8;
        ctx.fillRect(Math.round(bx), Math.round(by), 3, 3);
      }
    }

    // 7. Render Gameplay Particles (stars, soap bubbles, germs, dust)
    for (const p of this.particles) {
      const sx = Math.round(p.x + ox);
      const sy = Math.round(p.y);
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = alpha;
      if (p.shape === 'bubble') {
        ctx.fillStyle = p.color;
        ctx.fillRect(sx, sy, Math.ceil(p.size), Math.ceil(p.size));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx, sy, 1, 1);
      } else if (p.shape === 'star') {
        ctx.fillStyle = p.color;
        ctx.fillRect(sx - 1, sy, 3, 1);
        ctx.fillRect(sx, sy - 1, 1, 3);
      } else if (p.shape === 'germ') {
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(sx - 1, sy - 1, 4, 4);
        ctx.fillStyle = p.color;
        ctx.fillRect(sx, sy, 2, 2);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(sx, sy, Math.ceil(p.size), Math.ceil(p.size));
      }
    }
    ctx.globalAlpha = 1;

    // 8. HD-2D Sunbeams, Ambient Leaves & Vignette
    this.worldRenderer.renderAtmosphereForeground(ctx, this.camX, this.viewW, this.elapsedTime);

    // 9. Crisp World-Space Interaction Callout Label (drawn above vignette for 100% readability)
    if (activePrompt && this.phase === 'PLAYING') {
      this.drawInteractionCallout(ctx, activePrompt, ox);
    }

    // 10. Lina's Dynamic Pixel Speech Bubble
    if (this.phase === 'PLAYING' && this.linaBubbleTimer > 0 && this.linaBubbleText) {
      this.drawLinaSpeechBubble(ctx, linaSx, linaSy - 16);
    }

    // 11. Floating Score/Status Popups
    for (const ft of this.floatingTexts) {
      const sx = Math.round(ft.x + ox);
      const sy = Math.round(ft.y);
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.font = 'bold 7px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1c1917';
      ctx.fillText(ft.text, sx + 1, sy + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, sx, sy);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  private drawInteractionCallout(
    ctx: CanvasRenderingContext2D,
    prompt: NearbyPrompt,
    ox: number
  ) {
    const sx = Math.max(66, Math.min(this.viewW - 66, Math.round(prompt.worldX + ox)));
    const bob = Math.round(Math.sin(this.elapsedTime * 6.5) * 1.8);
    const sy = GROUND_Y - 48 + bob;

    const keyLabel = this.controlMode === 'mobile' ? 'A' : 'E';
    const title = prompt.title;
    const sub = `[${keyLabel}] ${prompt.subtitle}`;

    ctx.font = 'bold 6.5px "Plus Jakarta Sans", sans-serif';
    const w1 = ctx.measureText(title).width;
    ctx.font = '600 5.5px "Plus Jakarta Sans", sans-serif';
    const w2 = ctx.measureText(sub).width;
    const boxW = Math.max(w1, w2) + 18;
    const boxH = 22;

    const x0 = Math.round(sx - boxW / 2);
    const y0 = Math.round(sy - boxH);

    // Pixel bordered warm dark tooltip
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(x0 - 1, y0 - 1, boxW + 2, boxH + 2);
    ctx.fillStyle =
      prompt.kind === 'bin_organik'
        ? '#14532d'
        : prompt.kind === 'bin_anorganik'
          ? '#713f12'
          : prompt.kind === 'sink'
            ? '#0c4a6e'
            : '#292524';
    ctx.fillRect(x0, y0, boxW, boxH);

    // Pointer triangle
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(sx - 2, y0 + boxH, 5, 3);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fefce8';
    ctx.font = 'bold 6.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, sx, y0 + 9);

    ctx.fillStyle = '#fde047';
    ctx.font = '600 5.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sub, sx, y0 + 18);
  }

  private drawLinaSpeechBubble(ctx: CanvasRenderingContext2D, lx: number, ly: number) {
    // Wrap text cleanly into max 2-3 short lines
    ctx.font = '600 6px "Plus Jakarta Sans", sans-serif';
    const maxLineW = 136;
    const words = this.linaBubbleText.split(' ');
    const lines: string[] = [];
    let current = '';

    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxLineW && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const lineH = 8.5;
    const boxW = Math.min(
      maxLineW + 14,
      Math.max(...lines.map((l) => ctx.measureText(l).width)) + 14
    );
    const boxH = lines.length * lineH + 11;

    const bx = Math.max(8, Math.min(this.viewW - boxW - 8, Math.round(lx - boxW / 2)));
    const by = Math.max(44, Math.round(ly - boxH - 8));

    // Pixel speech box
    ctx.fillStyle = '#14532d';
    ctx.fillRect(bx - 1, by - 1, boxW + 2, boxH + 2);
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(bx, by, boxW, boxH);

    // Name tag micro-strip
    ctx.fillStyle = '#15803d';
    ctx.fillRect(bx + 3, by - 6, 26, 7);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 4.5px "Silkscreen", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('LINA', bx + 6, by - 1);

    // Bubble tail pointing toward Lina
    const tailX = Math.max(bx + 8, Math.min(bx + boxW - 10, lx));
    ctx.fillStyle = '#14532d';
    ctx.fillRect(tailX - 2, by + boxH, 5, 3);
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(tailX - 1, by + boxH - 1, 3, 3);

    // Message text
    ctx.fillStyle = '#1c1917';
    ctx.font = '600 6px "Plus Jakarta Sans", sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, bx + 7, by + 10 + idx * lineH);
    });
  }
}
