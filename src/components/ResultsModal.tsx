import React from 'react';
import { Award, Droplets, Home, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { RoundSummary } from '../game/types';

interface ResultsModalProps {
  summary: RoundSummary;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export const ResultsModal: React.FC<ResultsModalProps> = ({
  summary,
  onPlayAgain,
  onBackToMenu,
}) => {
  const headline =
    summary.reason === 'CLEARED'
      ? 'Lingkungan Bersih Tuntas!'
      : summary.reason === 'OUT_OF_LIVES'
        ? 'Kesempatan Habis!'
        : 'Waktu Ronde Selesai!';

  const accuracy =
    summary.sortedTotal + summary.mistakes > 0
      ? Math.round((summary.sortedTotal / (summary.sortedTotal + summary.mistakes)) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/80 p-4 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="results-title"
    >
      <div className="my-auto w-full max-w-lg bg-[#fffbeb] p-5 sm:p-6 text-stone-900 pixel-panel-warm">
        {/* Header & Rank */}
        <div className="text-center">
          <div className="text-xs font-bold text-stone-600">{headline}</div>
          <div className="mt-1.5 flex items-center justify-center gap-2 text-emerald-800">
            <Award className="h-6 w-6 shrink-0 text-amber-600" />
            <h2 id="results-title" className="font-pixel text-lg font-bold sm:text-2xl">
              {summary.rankTitle}
            </h2>
          </div>
          <p className="mt-1 text-xs font-medium text-stone-700 sm:text-sm">
            {summary.rankSubtitle}
          </p>
        </div>

        {/* Main Score Strip */}
        <div className="mt-4 flex items-center justify-between border-y border-amber-900/15 py-3.5">
          <div>
            <div className="text-xs font-semibold text-stone-600">Skor Akhir</div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono-num text-3xl font-extrabold text-emerald-800">
                {summary.score}
              </span>
              {summary.isNewHighScore && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Rekor Baru!
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-center justify-end gap-1 text-xs font-semibold text-stone-600">
              <Trophy className="h-3.5 w-3.5 text-amber-600" />
              <span>Rekor Terbaik</span>
            </div>
            <div className="font-mono-num text-lg font-bold text-stone-800">
              {summary.highScore}
            </div>
          </div>
        </div>

        {/* Stats Breakdown */}
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:grid-cols-4">
          <div>
            <div className="text-stone-600">Sampah Terpilah</div>
            <div className="font-mono-num text-base font-extrabold text-stone-900">
              {summary.sortedTotal}/{summary.totalSpawned}
            </div>
          </div>
          <div>
            <div className="text-stone-600">Organik / Anorganik</div>
            <div className="font-mono-num text-base font-extrabold text-stone-900">
              <span className="text-emerald-700">{summary.sortedOrganik}</span>
              <span className="mx-1 text-stone-400">/</span>
              <span className="text-amber-700">{summary.sortedAnorganik}</span>
            </div>
          </div>
          <div>
            <div className="text-stone-600">Cuci Tangan PHBS</div>
            <div className="font-mono-num text-base font-extrabold text-sky-700">
              {summary.handWashes}x
            </div>
          </div>
          <div>
            <div className="text-stone-600">Akurasi · Kombo</div>
            <div className="font-mono-num text-base font-extrabold text-stone-900">
              {accuracy}% · {summary.maxCombo}x
            </div>
          </div>
        </div>

        {/* Single PHBS Fact Box */}
        <div className="mt-4 bg-emerald-50/90 p-3.5 border border-emerald-900/15">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
            <Droplets className="h-4 w-4 shrink-0 text-sky-600" />
            <span>Fakta PHBS: {summary.phbsFact.title}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed font-medium text-stone-700">
            {summary.phbsFact.body}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 bg-emerald-600 px-5 py-2.5 font-pixel text-xs font-bold text-white hover:bg-emerald-500 whitespace-nowrap pixel-btn cursor-pointer sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Main Lagi</span>
          </button>

          <button
            type="button"
            onClick={onBackToMenu}
            className="flex min-h-[44px] items-center justify-center gap-2 bg-stone-800 px-4 py-2.5 text-xs font-bold text-amber-50 hover:bg-stone-700 whitespace-nowrap pixel-btn cursor-pointer sm:text-sm"
          >
            <Home className="h-4 w-4" />
            <span>Menu Utama</span>
          </button>
        </div>
      </div>
    </div>
  );
};
