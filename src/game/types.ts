export type GamePhase = 'TITLE' | 'PLAYING' | 'EDU_PAUSE' | 'RESULTS';

export type ControlMode = 'mobile' | 'laptop';

export type TrashCategory = 'organik' | 'anorganik';

export type TrashId =
  | 'kulit_pisang'
  | 'daun_kering'
  | 'sisa_nasi'
  | 'tulang_ikan'
  | 'kulit_telur'
  | 'sayur_layu'
  | 'ampas_teh'
  | 'botol_plastik'
  | 'bungkus_snack'
  | 'kantong_kresek'
  | 'kaleng'
  | 'sedotan'
  | 'gelas_plastik'
  | 'styrofoam';

export interface TrashDef {
  id: TrashId;
  name: string;
  category: TrashCategory;
  reason: string;
  funFact: string;
}

export interface WorldTrashItem {
  uid: number;
  def: TrashDef;
  x: number;
  yOffset: number;
  collected: boolean;
  bobPhase: number;
}

export interface BinStation {
  id: string;
  label: string;
  zoneName: string;
  organikX: number;
  anorganikX: number;
  organikLidTimer: number;
  anorganikLidTimer: number;
}

export interface SinkStation {
  id: string;
  zoneName: string;
  x: number;
  splashTimer: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  dash: boolean;
}

export interface NearbyPrompt {
  kind: 'trash' | 'bin_organik' | 'bin_anorganik' | 'sink';
  title: string;
  subtitle: string;
  worldX: number;
}

export interface EduPauseCard {
  item: TrashDef;
  chosenCategory: TrashCategory;
  remainingLives: number;
  durationMs: number;
  startedAt: number;
}

export interface RoundSummary {
  score: number;
  highScore: number;
  isNewHighScore: boolean;
  reason: 'CLEARED' | 'TIME_UP' | 'OUT_OF_LIVES';
  sortedTotal: number;
  totalSpawned: number;
  sortedOrganik: number;
  sortedAnorganik: number;
  mistakes: number;
  maxCombo: number;
  handWashes: number;
  timeRemainingSec: number;
  rankTitle: string;
  rankSubtitle: string;
  phbsFact: {
    title: string;
    body: string;
  };
}

export interface HudSnapshot {
  score: number;
  combo: number;
  lives: number;
  maxLives: number;
  timeLeftSec: number;
  bag: TrashDef[];
  maxBag: number;
  speedPercent: number;
  cleanliness: number; // 0 to 100
  isHandsDirty: boolean;
  pickupsSinceWash: number;
  sortedCount: number;
  totalTrashCount: number;
  zoneName: string;
  activePrompt: NearbyPrompt | null;
  progressRatio: number; // 0..1 player position along street
  nearestBinDirection: -1 | 0 | 1;
  nearestSinkDirection: -1 | 0 | 1;
}
