import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Backpack,
  Droplets,
  Heart,
  Keyboard,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getSpriteAtlas } from '../game/sprites';
import { ControlMode, HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  controlMode: ControlMode;
  muted: boolean;
  onToggleControlMode: () => void;
  onToggleMute: () => void;
  onSelectBagSlot: (index: number) => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  controlMode,
  muted,
  onToggleControlMode,
  onToggleMute,
  onSelectBagSlot,
}) => {
  const atlas = useMemo(() => getSpriteAtlas(), []);

  const bagLabel =
    hud.bag.length === 0
      ? 'Kosong'
      : hud.bag.length === 1
        ? 'Ringan'
        : hud.bag.length === 2
          ? 'Sedang'
          : 'Penuh';

  const isLowTime = hud.timeLeftSec <= 15;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 p-2 sm:p-3">
      <div className="mx-auto flex max-w-6xl flex-col gap-1.5">
        {/* Top Main Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: Lives, Score, Timer, Progress */}
          <div className="pointer-events-auto flex items-center gap-3 bg-[#1f1a15]/92 px-3 py-1.5 text-[#fefce8] pixel-panel">
            {/* Hearts */}
            <div className="flex items-center gap-1" aria-label={`Nyawa ${hud.lives} dari ${hud.maxLives}`}>
              {Array.from({ length: hud.maxLives }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`h-4 w-4 sm:h-4.5 sm:w-4.5 transition-transform ${
                    idx < hud.lives
                      ? 'fill-rose-500 text-rose-400 scale-100'
                      : 'fill-stone-800 text-stone-600 scale-90'
                  }`}
                />
              ))}
            </div>

            <div className="h-4 w-px bg-amber-200/20" aria-hidden="true" />

            {/* Score & Combo */}
            <div className="flex items-baseline gap-1.5">
              <span className="text-[11px] font-semibold text-amber-200/80">Skor</span>
              <span className="font-mono-num text-sm font-bold text-amber-300 sm:text-base">
                {hud.score}
              </span>
              {hud.combo >= 2 && (
                <span className="font-pixel text-[10px] font-bold text-emerald-400">
                  {hud.combo}x
                </span>
              )}
            </div>

            <div className="h-4 w-px bg-amber-200/20" aria-hidden="true" />

            {/* Timer */}
            <div className="flex items-baseline gap-1.5">
              <span className="hidden text-[11px] font-semibold text-amber-200/80 sm:inline">
                Waktu
              </span>
              <span
                className={`font-mono-num text-sm font-bold sm:text-base ${
                  isLowTime ? 'text-rose-400' : 'text-amber-50'
                }`}
              >
                {formatTime(hud.timeLeftSec)}
              </span>
            </div>

            <div className="hidden h-4 w-px bg-amber-200/20 md:block" aria-hidden="true" />

            {/* Trash Progress & Zone */}
            <div className="hidden items-center gap-1.5 text-xs text-stone-300 md:flex">
              <span className="font-mono-num font-bold text-emerald-300">
                {hud.sortedCount}/{hud.totalTrashCount}
              </span>
              <span>terpilah</span>
              <span aria-hidden="true" className="text-stone-500">
                ·
              </span>
              <span className="text-amber-100/90">{hud.zoneName}</span>
            </div>
          </div>

          {/* Right: Control Toggle + Audio Mute */}
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleControlMode}
              className="flex min-h-[36px] items-center gap-1.5 bg-[#29221b]/95 px-2.5 py-1.5 text-xs font-bold text-amber-100 hover:bg-[#3a3025] focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0 pixel-btn cursor-pointer"
              title="Beralih antara kontrol HP (Layar Sentuh) dan Laptop (Keyboard)"
            >
              {controlMode === 'mobile' ? (
                <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Keyboard className="h-3.5 w-3.5 text-sky-400" />
              )}
              <span>Kontrol: {controlMode === 'mobile' ? 'HP' : 'Laptop'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Aktifkan suara' : 'Matikan suara'}
              className="flex min-h-[36px] min-w-[36px] items-center justify-center bg-[#29221b]/95 px-2 py-1.5 text-amber-100 hover:bg-[#3a3025] focus-visible:outline-2 focus-visible:outline-amber-300 shrink-0 pixel-btn cursor-pointer"
              title={muted ? 'Suara Mati (Klik untuk nyalakan)' : 'Suara Nyala (Klik untuk senyapkan)'}
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-400" />
              )}
            </button>
          </div>
        </div>

        {/* Second Compact Row: Bag Slots + PHBS Hand Cleanliness */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Bag Management Panel */}
          <div className="pointer-events-auto flex items-center gap-2 bg-[#1f1a15]/90 px-2.5 py-1.5 text-xs text-amber-50 pixel-panel">
            <div className="flex items-center gap-1.5">
              <Backpack className="h-4 w-4 text-amber-400 shrink-0" />
              <div className="leading-tight">
                <div className="flex items-center gap-1 font-bold">
                  <span>Tas</span>
                  <span className="font-mono-num text-amber-300">
                    {hud.bag.length}/{hud.maxBag}
                  </span>
                </div>
                <div className="text-[10px] text-stone-300 whitespace-nowrap">
                  {bagLabel} · Gerak {hud.speedPercent}%
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {Array.from({ length: hud.maxBag }).map((_, idx) => {
                const item = hud.bag[idx];
                const isActive = idx === 0 && Boolean(item);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!item}
                    onClick={() => onSelectBagSlot(idx)}
                    title={
                      item
                        ? idx === 0
                          ? `${item.name} (Di tangan - siap dibuang)`
                          : `${item.name} (Klik untuk pegang di tangan)`
                        : 'Slot tas kosong'
                    }
                    className={`relative flex h-9 w-9 items-center justify-center border-2 transition-transform ${
                      isActive
                        ? 'border-amber-400 bg-amber-950/80 scale-105 cursor-pointer'
                        : item
                          ? 'border-stone-500 bg-stone-800/90 hover:border-amber-200 cursor-pointer'
                          : 'border-stone-700/80 bg-stone-900/70 cursor-default'
                    }`}
                  >
                    {item ? (
                      <img
                        src={atlas.trashDataUrls[item.id]}
                        alt={item.name}
                        className="h-6 w-6 pixel-canvas"
                        draggable={false}
                      />
                    ) : (
                      <span className="text-[10px] font-mono-num text-stone-600">{idx + 1}</span>
                    )}
                    {isActive && (
                      <span className="absolute -bottom-1 right-0 bg-amber-400 px-0.5 text-[8px] font-extrabold leading-none text-stone-950">
                        AKTIF
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {hud.bag.length > 0 && (
              <div className="hidden max-w-[130px] leading-tight sm:block">
                <div className="truncate font-bold text-amber-200">{hud.bag[0].name}</div>
                <div className="flex items-center gap-1 text-[10px] text-stone-300">
                  <span>Tong terdekat</span>
                  {hud.nearestBinDirection === -1 && <ArrowLeft className="h-3 w-3 text-amber-300" />}
                  {hud.nearestBinDirection === 1 && <ArrowRight className="h-3 w-3 text-amber-300" />}
                  {hud.nearestBinDirection === 0 && <span className="text-emerald-300">di sini!</span>}
                </div>
              </div>
            )}
          </div>

          {/* PHBS Hand Cleanliness Meter */}
          <div
            className={`pointer-events-auto flex items-center gap-2 px-2.5 py-1.5 text-xs pixel-panel ${
              hud.isHandsDirty
                ? 'bg-rose-950/95 text-rose-100'
                : 'bg-[#1f1a15]/90 text-sky-50'
            }`}
          >
            <Droplets
              className={`h-4 w-4 shrink-0 ${
                hud.isHandsDirty ? 'text-lime-300' : 'text-sky-400'
              }`}
            />
            <div className="min-w-[106px] sm:min-w-[132px]">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold leading-tight">
                <span>{hud.isHandsDirty ? 'Tangan Kotor!' : 'PHBS Tangan'}</span>
                <span className="font-mono-num">{hud.cleanliness}%</span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden bg-stone-800 border border-stone-950">
                <div
                  className={`h-full transition-all duration-200 ${
                    hud.isHandsDirty
                      ? 'bg-lime-400'
                      : hud.cleanliness > 60
                        ? 'bg-sky-400'
                        : 'bg-amber-400'
                  }`}
                  style={{ width: `${Math.max(6, hud.cleanliness)}%` }}
                />
              </div>
              {hud.isHandsDirty && (
                <div className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-amber-200">
                  <span>Cari Wastafel</span>
                  {hud.nearestSinkDirection === -1 && <ArrowLeft className="h-3 w-3" />}
                  {hud.nearestSinkDirection === 1 && <ArrowRight className="h-3 w-3" />}
                  {hud.nearestSinkDirection === 0 && <span className="text-sky-300">di dekatmu!</span>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
