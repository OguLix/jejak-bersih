import React, { useMemo } from 'react';
import {
  Droplets,
  Keyboard,
  Play,
  Recycle,
  Smartphone,
  Sprout,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getSpriteAtlas } from '../game/sprites';
import { ControlMode } from '../game/types';

interface TitleScreenProps {
  controlMode: ControlMode;
  autoDetectedTouch: boolean;
  muted: boolean;
  highScore: number;
  onStart: () => void;
  onToggleControlMode: () => void;
  onToggleMute: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  controlMode,
  autoDetectedTouch,
  muted,
  highScore,
  onStart,
  onToggleControlMode,
  onToggleMute,
}) => {
  const atlas = useMemo(() => getSpriteAtlas(), []);

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between bg-gradient-to-b from-stone-950/75 via-stone-950/50 to-stone-950/85 p-4 sm:p-6 overflow-y-auto">
      {/* Top Utility Row */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3">
        <div className="text-xs font-semibold text-amber-100/90">
          Edukasi Pilah Sampah &amp; PHBS · 90 Detik
          {highScore > 0 && (
            <>
              <span aria-hidden="true" className="mx-1.5 text-amber-300/60">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num text-amber-300">
                <Trophy className="h-3.5 w-3.5" />
                Rekor {highScore}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleControlMode}
            className="flex min-h-[38px] items-center gap-1.5 bg-[#29221b]/95 px-3 py-1.5 text-xs font-bold text-amber-100 hover:bg-[#3a3025] whitespace-nowrap shrink-0 pixel-btn cursor-pointer"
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
            className="flex min-h-[38px] min-w-[38px] items-center justify-center bg-[#29221b]/95 px-2.5 text-amber-100 hover:bg-[#3a3025] shrink-0 pixel-btn cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-rose-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-emerald-400" />
            )}
          </button>
        </div>
      </div>

      {/* Center Hero Card */}
      <div className="mx-auto my-auto w-full max-w-2xl py-3">
        <div className="bg-[#1c1713]/92 p-5 sm:p-7 text-[#fefce8] pixel-panel">
          <div className="text-center">
            <h1 className="font-pixel text-2xl font-bold tracking-tight text-amber-300 sm:text-4xl [text-wrap:balance]">
              Jejak Bersih
            </h1>
            <p className="mt-1.5 text-sm font-bold text-emerald-300 sm:text-base">
              Aksi Pilah Sampah &amp; Perilaku Hidup Bersih Sehat (PHBS)
            </p>
            <p className="mx-auto mt-2.5 max-w-lg text-xs leading-relaxed text-stone-200 sm:text-sm">
              Susuri jalanan desa dan halaman sekolah bersama Lina! Pungut sampah berserakan,
              pilah ke tong yang tepat, dan jaga kebersihan tangan di Wastafel Sabun.
            </p>
          </div>

          {/* 3 Clear Core Rules — clean hairline divider layout, zero nested card clutter */}
          <div className="mt-5 grid grid-cols-1 gap-3 border-y border-amber-200/15 py-4 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Sprout className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div className="text-xs leading-snug">
                <div className="font-extrabold text-emerald-300">Tong Hijau: Organik</div>
                <p className="mt-0.5 text-stone-300">
                  Kulit pisang, daun kering, sisa nasi, tulang ikan, kulit telur, sayur, ampas teh.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Recycle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div className="text-xs leading-snug">
                <div className="font-extrabold text-amber-300">Tong Kuning: Anorganik</div>
                <p className="mt-0.5 text-stone-300">
                  Botol plastik, bungkus snack, kresek, kaleng, sedotan, gelas plastik, styrofoam.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Droplets className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div className="text-xs leading-snug">
                <div className="font-extrabold text-sky-300">Tas &amp; Cuci Tangan</div>
                <p className="mt-0.5 text-stone-300">
                  Tas muat 3 item (makin penuh makin berat). Tiap 3 sampah, cuci tangan di Wastafel!
                </p>
              </div>
            </div>
          </div>

          {/* Preview Strip of Procedural Pixel Art Trash Items */}
          <div className="mt-3.5 flex items-center justify-center gap-3 overflow-x-auto py-1">
            {(
              [
                'kulit_pisang',
                'daun_kering',
                'sisa_nasi',
                'botol_plastik',
                'bungkus_snack',
                'kaleng',
                'styrofoam',
              ] as const
            ).map((id) => (
              <img
                key={id}
                src={atlas.trashDataUrls[id]}
                alt={id}
                className="h-7 w-7 shrink-0 pixel-canvas"
                draggable={false}
              />
            ))}
          </div>

          {/* Primary CTA + Control Summary */}
          <div className="mt-5 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={onStart}
              className="flex min-h-[48px] w-full max-w-xs items-center justify-center gap-2.5 bg-emerald-600 px-6 py-3 font-pixel text-sm font-bold text-white hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap pixel-btn cursor-pointer sm:text-base"
            >
              <Play className="h-5 w-5 fill-white" />
              <span>Mulai Bermain</span>
            </button>

            <div className="text-center text-xs text-stone-300">
              {controlMode === 'mobile' ? (
                <span>
                  Mode HP Aktif{autoDetectedTouch ? ' (Otomatis)' : ''}: D-Pad Kiri/Kanan · Tombol A
                  (Ambil/Buang/Cuci) · Tombol B (Lari)
                </span>
              ) : (
                <span>
                  Mode Laptop Aktif{!autoDetectedTouch ? ' (Otomatis)' : ''}: A/D atau Panah (Jalan) ·
                  E/Spasi (Interaksi) · Shift (Lari) · Q (Ganti Item Tas)
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quiet Footer */}
      <div className="mx-auto w-full max-w-4xl text-center text-[11px] text-amber-100/70">
        Siap dipakai untuk sosialisasi sekolah &amp; KKN · 100% offline-friendly di browser
      </div>
    </div>
  );
};
