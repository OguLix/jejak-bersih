import { useCallback, useEffect, useRef, useState } from 'react';
import { EduPauseModal } from './components/EduPauseModal';
import { GameHud } from './components/GameHud';
import { MobileGamepad } from './components/MobileGamepad';
import { ResultsModal } from './components/ResultsModal';
import { TitleScreen } from './components/TitleScreen';
import { soundEngine } from './game/audio';
import { JejakBersihEngine } from './game/engine';
import {
  ControlMode,
  EduPauseCard,
  GamePhase,
  HudSnapshot,
  RoundSummary,
} from './game/types';

const HIGH_SCORE_KEY = 'jejak_bersih_high_score';

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );
}

function readHighScore(): number {
  try {
    return Number(localStorage.getItem(HIGH_SCORE_KEY) || '0') || 0;
  } catch {
    return 0;
  }
}

const INITIAL_HUD: HudSnapshot = {
  score: 0,
  combo: 0,
  lives: 3,
  maxLives: 3,
  timeLeftSec: 90,
  bag: [],
  maxBag: 3,
  speedPercent: 100,
  cleanliness: 100,
  isHandsDirty: false,
  pickupsSinceWash: 0,
  sortedCount: 0,
  totalTrashCount: 24,
  zoneName: 'Gerbang Desa Asri',
  activePrompt: null,
  progressRatio: 0.06,
  nearestBinDirection: 1,
  nearestSinkDirection: 1,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<JejakBersihEngine | null>(null);

  const [autoDetectedTouch] = useState<boolean>(() => detectTouchDevice());
  const [controlMode, setControlMode] = useState<ControlMode>(() =>
    detectTouchDevice() ? 'mobile' : 'laptop'
  );
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [eduCard, setEduCard] = useState<EduPauseCard | null>(null);
  const [roundSummary, setRoundSummary] = useState<RoundSummary | null>(null);
  const [highScore, setHighScore] = useState<number>(() => readHighScore());

  // Initialize Canvas Game Engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new JejakBersihEngine(
      canvas,
      {
        onHudUpdate: (snapshot) => setHud(snapshot),
        onEduPause: (card) => {
          setEduCard(card);
          if (card) {
            setPhase('EDU_PAUSE');
          } else {
            setPhase((prev) => (prev === 'EDU_PAUSE' ? 'PLAYING' : prev));
          }
        },
        onRoundEnd: (summary) => {
          setEduCard(null);
          setRoundSummary(summary);
          setHighScore(summary.highScore);
          setPhase('RESULTS');
        },
      },
      controlMode
    );

    engineRef.current = engine;
    engine.start();

    const handleResize = () => engine.resize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep engine synced with control mode toggle
  useEffect(() => {
    engineRef.current?.setControlMode(controlMode);
  }, [controlMode]);

  // Laptop keyboard controls (A/D, ArrowLeft/ArrowRight, Shift, E/Space, Q to switch bag item)
  useEffect(() => {
    const pressedKeys = new Set<string>();

    const syncKeys = () => {
      const left = pressedKeys.has('ArrowLeft') || pressedKeys.has('KeyA');
      const right = pressedKeys.has('ArrowRight') || pressedKeys.has('KeyD');
      const dash = pressedKeys.has('ShiftLeft') || pressedKeys.has('ShiftRight');
      engineRef.current?.setInput({ left, right, dash });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'PLAYING') {
        if (phase === 'EDU_PAUSE' && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE')) {
          e.preventDefault();
          engineRef.current?.dismissEduPauseEarly();
        }
        return;
      }

      if (
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'Space' ||
        e.code === 'KeyA' ||
        e.code === 'KeyD' ||
        e.code === 'KeyE' ||
        e.code === 'KeyQ' ||
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight'
      ) {
        e.preventDefault();
      }

      if (!e.repeat) {
        if (e.code === 'KeyE' || e.code === 'Space') {
          engineRef.current?.triggerInteract();
          return;
        }
        if (e.code === 'KeyQ') {
          engineRef.current?.cycleBagItem();
          return;
        }
      }

      pressedKeys.add(e.code);
      syncKeys();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.code);
      syncKeys();
    };

    const onBlur = () => {
      pressedKeys.clear();
      engineRef.current?.clearInputs();
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [phase]);

  const handleStartGame = useCallback(() => {
    soundEngine.playClick();
    setRoundSummary(null);
    setEduCard(null);
    setPhase('PLAYING');
    engineRef.current?.startNewGame();
  }, []);

  const handleBackToMenu = useCallback(() => {
    soundEngine.playClick();
    setRoundSummary(null);
    setEduCard(null);
    setPhase('TITLE');
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleControlMode = useCallback(() => {
    soundEngine.playClick();
    engineRef.current?.clearInputs();
    setControlMode((prev) => (prev === 'mobile' ? 'laptop' : 'mobile'));
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleDirectionChange = useCallback((left: boolean, right: boolean) => {
    engineRef.current?.setInput({ left, right });
  }, []);

  const handleDashChange = useCallback((dash: boolean) => {
    engineRef.current?.setInput({ dash });
  }, []);

  const handleInteract = useCallback(() => {
    engineRef.current?.triggerInteract();
  }, []);

  const handleSelectBagSlot = useCallback((index: number) => {
    engineRef.current?.cycleBagItem(index);
  }, []);

  const handleDismissEduPause = useCallback(() => {
    engineRef.current?.dismissEduPauseEarly();
  }, []);

  return (
    <main className="touch-gamepad-zone relative h-dvh w-screen overflow-hidden bg-[#1c1917] select-none">
      {/* Full-Viewport HD-2D Pixel Art Side-Scrolling Canvas */}
      <canvas
        ref={canvasRef}
        className="pixel-canvas block h-full w-full"
        aria-label="Arena permainan Jejak Bersih: Aksi Pilah dan PHBS"
      />

      {/* Active Gameplay HUD */}
      {(phase === 'PLAYING' || phase === 'EDU_PAUSE') && (
        <GameHud
          hud={hud}
          controlMode={controlMode}
          muted={muted}
          onToggleControlMode={handleToggleControlMode}
          onToggleMute={handleToggleMute}
          onSelectBagSlot={handleSelectBagSlot}
        />
      )}

      {/* Dual Control Mode: Virtual Gamepad for HP/Android */}
      {phase === 'PLAYING' && controlMode === 'mobile' && (
        <MobileGamepad
          activePrompt={hud.activePrompt}
          onDirectionChange={handleDirectionChange}
          onDashChange={handleDashChange}
          onInteract={handleInteract}
        />
      )}

      {/* Dual Control Mode: Compact Keyboard Bar for Laptop */}
      {phase === 'PLAYING' && controlMode === 'laptop' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3">
          <div className="bg-[#1f1a15]/85 px-4 py-1.5 text-xs font-medium text-amber-100/90 pixel-panel">
            <span className="font-bold text-amber-300">A / D</span> atau{' '}
            <span className="font-bold text-amber-300">Panah</span>: Jalan
            <span aria-hidden="true" className="mx-2 text-stone-500">
              ·
            </span>
            <span className="font-bold text-sky-300">Shift</span>: Lari
            <span aria-hidden="true" className="mx-2 text-stone-500">
              ·
            </span>
            <span className="font-bold text-emerald-300">E / Spasi</span>: Interaksi
            <span aria-hidden="true" className="mx-2 text-stone-500">
              ·
            </span>
            <span className="font-bold text-amber-200">Q</span>: Ganti Item Tas
          </div>
        </div>
      )}

      {/* Title Screen */}
      {phase === 'TITLE' && (
        <TitleScreen
          controlMode={controlMode}
          autoDetectedTouch={autoDetectedTouch}
          muted={muted}
          highScore={highScore}
          onStart={handleStartGame}
          onToggleControlMode={handleToggleControlMode}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Wrong Bin 2-Second Educational Pause Card */}
      {phase === 'EDU_PAUSE' && eduCard && (
        <EduPauseModal card={eduCard} onContinue={handleDismissEduPause} />
      )}

      {/* Round Results Screen */}
      {phase === 'RESULTS' && roundSummary && (
        <ResultsModal
          summary={roundSummary}
          onPlayAgain={handleStartGame}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </main>
  );
}
