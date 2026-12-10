import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Heart } from 'lucide-react';
import { getSpriteAtlas } from '../game/sprites';
import { EduPauseCard } from '../game/types';

interface EduPauseModalProps {
  card: EduPauseCard;
  onContinue: () => void;
}

export const EduPauseModal: React.FC<EduPauseModalProps> = ({ card, onContinue }) => {
  const atlas = useMemo(() => getSpriteAtlas(), []);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const elapsed = performance.now() - card.startedAt;
      const pct = Math.min(100, (elapsed / card.durationMs) * 100);
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [card]);

  const isOrganik = card.item.category === 'organik';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edu-pause-title"
    >
      <div className="w-full max-w-md bg-[#fffbeb] p-5 text-stone-900 pixel-panel-warm">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-rose-700">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <h2 id="edu-pause-title" className="font-pixel text-sm font-bold sm:text-base">
              Ups, Salah Tong!
            </h2>
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-stone-700">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            <span className="font-mono-num">Sisa {card.remainingLives}</span>
          </div>
        </div>

        {/* Item Showcase */}
        <div className="mt-4 flex items-center gap-4 border-y border-amber-900/15 py-3.5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-amber-100 border-2 border-stone-800">
            <img
              src={atlas.trashDataUrls[card.item.id]}
              alt={card.item.name}
              className="h-12 w-12 pixel-canvas"
            />
          </div>
          <div className="min-w-0">
            <div className="text-base font-extrabold text-stone-900">{card.item.name}</div>
            <div
              className={`mt-1 flex items-center gap-1.5 text-xs font-extrabold ${
                isOrganik ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Seharusnya masuk{' '}
                {isOrganik ? 'Tong HIJAU (Organik)' : 'Tong KUNING (Anorganik)'}
              </span>
            </div>
          </div>
        </div>

        {/* Reason */}
        <p className="mt-3.5 text-sm leading-relaxed font-medium text-stone-800">
          {card.item.reason}
        </p>

        {/* Auto-resume progress bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] font-semibold text-stone-600">
            <span>Lanjut otomatis sebentar lagi...</span>
            <button
              type="button"
              onClick={onContinue}
              className="font-bold text-emerald-800 underline hover:text-emerald-600 cursor-pointer"
            >
              Lanjut sekarang
            </button>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden bg-amber-200/80 border border-stone-800">
            <div
              className="h-full bg-emerald-600 transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
