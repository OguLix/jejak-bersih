import React, { useCallback, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Hand, Zap } from 'lucide-react';
import { NearbyPrompt } from '../game/types';

interface MobileGamepadProps {
  activePrompt: NearbyPrompt | null;
  onDirectionChange: (left: boolean, right: boolean) => void;
  onDashChange: (dash: boolean) => void;
  onInteract: () => void;
}

export const MobileGamepad: React.FC<MobileGamepadProps> = ({
  activePrompt,
  onDirectionChange,
  onDashChange,
  onInteract,
}) => {
  const [pressedLeft, setPressedLeft] = useState(false);
  const [pressedRight, setPressedRight] = useState(false);
  const [pressedDash, setPressedDash] = useState(false);
  const [pressedAction, setPressedAction] = useState(false);

  // Track independent pointerIds for true multi-touch support (walk + dash + interact simultaneously)
  const leftPointers = useRef<Set<number>>(new Set());
  const rightPointers = useRef<Set<number>>(new Set());
  const dashPointers = useRef<Set<number>>(new Set());
  const dpadContainerRef = useRef<HTMLDivElement | null>(null);

  const syncDirection = useCallback(() => {
    const l = leftPointers.current.size > 0;
    const r = rightPointers.current.size > 0;
    setPressedLeft(l);
    setPressedRight(r);
    onDirectionChange(l, r);
  }, [onDirectionChange]);

  const updateDpadPointer = useCallback(
    (pointerId: number, clientX: number) => {
      const el = dpadContainerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const midX = rect.left + rect.width / 2;
      if (clientX < midX) {
        leftPointers.current.add(pointerId);
        rightPointers.current.delete(pointerId);
      } else {
        rightPointers.current.add(pointerId);
        leftPointers.current.delete(pointerId);
      }
      syncDirection();
    },
    [syncDirection]
  );

  const releaseDpadPointer = useCallback(
    (pointerId: number) => {
      leftPointers.current.delete(pointerId);
      rightPointers.current.delete(pointerId);
      syncDirection();
    },
    [syncDirection]
  );

  const handleDpadDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    updateDpadPointer(e.pointerId, e.clientX);
  };

  const handleDpadMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!leftPointers.current.has(e.pointerId) && !rightPointers.current.has(e.pointerId)) return;
    e.preventDefault();
    updateDpadPointer(e.pointerId, e.clientX);
  };

  const handleDpadUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    releaseDpadPointer(e.pointerId);
  };

  const handleDashDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dashPointers.current.add(e.pointerId);
    setPressedDash(true);
    onDashChange(true);
  };

  const handleDashUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    dashPointers.current.delete(e.pointerId);
    const active = dashPointers.current.size > 0;
    setPressedDash(active);
    onDashChange(active);
  };

  const handleActionDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setPressedAction(true);
    onInteract();
  };

  const handleActionUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setPressedAction(false);
  };

  const actionSubLabel = !activePrompt
    ? 'AKSI'
    : activePrompt.kind === 'trash'
      ? 'AMBIL'
      : activePrompt.kind === 'sink'
        ? 'CUCI'
        : 'BUANG';

  return (
    <div
      className="touch-gamepad-zone pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between px-3 pb-4 pt-2 sm:px-6 sm:pb-6"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Left Bottom: Large Horizontal D-Pad (KIRI & KANAN) supporting thumb sliding + multi-touch */}
      <div
        ref={dpadContainerRef}
        onPointerDown={handleDpadDown}
        onPointerMove={handleDpadMove}
        onPointerUp={handleDpadUp}
        onPointerCancel={handleDpadUp}
        className="touch-gamepad-zone pointer-events-auto flex items-center gap-2.5 rounded-xl bg-stone-950/45 p-2 backdrop-blur-[2px]"
      >
        <div
          role="button"
          aria-label="Jalan ke kiri"
          className={`flex h-16 w-16 sm:h-[72px] sm:w-[72px] flex-col items-center justify-center rounded-xl border-2 border-stone-950 font-bold text-amber-50 pixel-btn ${
            pressedLeft
              ? 'bg-amber-600 pixel-btn-pressed'
              : 'bg-stone-800/90'
          }`}
        >
          <ChevronLeft className="h-8 w-8 stroke-[3]" />
          <span className="font-pixel text-[9px] leading-none">KIRI</span>
        </div>

        <div
          role="button"
          aria-label="Jalan ke kanan"
          className={`flex h-16 w-16 sm:h-[72px] sm:w-[72px] flex-col items-center justify-center rounded-xl border-2 border-stone-950 font-bold text-amber-50 pixel-btn ${
            pressedRight
              ? 'bg-amber-600 pixel-btn-pressed'
              : 'bg-stone-800/90'
          }`}
        >
          <ChevronRight className="h-8 w-8 stroke-[3]" />
          <span className="font-pixel text-[9px] leading-none">KANAN</span>
        </div>
      </div>

      {/* Right Bottom: B (Biru - Lari/Dash) & A (Hijau - Ambil/Buang/Cuci Tangan) */}
      <div className="touch-gamepad-zone pointer-events-auto flex items-end gap-3 rounded-xl bg-stone-950/45 p-2 backdrop-blur-[2px]">
        {/* B Button: Blue Dash */}
        <button
          type="button"
          onPointerDown={handleDashDown}
          onPointerUp={handleDashUp}
          onPointerCancel={handleDashUp}
          aria-label="Tombol B - Lari cepat"
          className={`touch-gamepad-zone flex h-16 w-16 sm:h-[70px] sm:w-[70px] flex-col items-center justify-center rounded-full border-2 border-stone-950 text-white pixel-btn ${
            pressedDash
              ? 'bg-sky-500 pixel-btn-pressed'
              : 'bg-sky-600/95'
          }`}
        >
          <div className="flex items-center gap-0.5">
            <Zap className="h-4 w-4 fill-sky-100" />
            <span className="font-pixel text-base font-bold leading-none">B</span>
          </div>
          <span className="mt-0.5 text-[10px] font-extrabold tracking-wide text-sky-100">
            LARI
          </span>
        </button>

        {/* A Button: Green Interact (Ambil / Buang / Cuci Tangan) */}
        <button
          type="button"
          onPointerDown={handleActionDown}
          onPointerUp={handleActionUp}
          onPointerCancel={handleActionUp}
          aria-label="Tombol A - Ambil, buang sampah, atau cuci tangan"
          className={`touch-gamepad-zone -mt-2 flex h-[72px] w-[72px] sm:h-20 sm:w-20 flex-col items-center justify-center rounded-full border-2 border-stone-950 text-white pixel-btn ${
            pressedAction
              ? 'bg-emerald-500 pixel-btn-pressed'
              : activePrompt
                ? 'bg-emerald-500 ring-2 ring-amber-300'
                : 'bg-emerald-600/95'
          }`}
        >
          <div className="flex items-center gap-0.5">
            <Hand className="h-4 w-4" />
            <span className="font-pixel text-lg font-bold leading-none">A</span>
          </div>
          <span className="mt-0.5 text-[10px] font-extrabold tracking-wide text-emerald-50">
            {actionSubLabel}
          </span>
        </button>
      </div>
    </div>
  );
};
