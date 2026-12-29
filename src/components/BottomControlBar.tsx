import { ChevronLeft, ChevronRight, Eye, EyeOff, Layers, Printer } from 'lucide-react';

interface BottomControlBarProps {
  currentIndex: number;
  totalProblems: number;
  onPrevProblem: () => void;
  onNextProblem: () => void;
  revealedSteps: number;
  totalSteps: number;
  onRevealNextStep: () => void;
  onRevealAllSteps: () => void;
  showToonTips: boolean;
  onToggleToonTips: () => void;
  gammaW: 9.81 | 10;
  onToggleGammaW: () => void;
  onPrint: () => void;
}

export function BottomControlBar({
  currentIndex,
  totalProblems,
  onPrevProblem,
  onNextProblem,
  revealedSteps,
  totalSteps,
  onRevealNextStep,
  onRevealAllSteps,
  showToonTips,
  onToggleToonTips,
  gammaW,
  onToggleGammaW,
  onPrint,
}: BottomControlBarProps) {
  const allRevealed = revealedSteps >= totalSteps;

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-sm border-t border-slate-200 no-print">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-2 overflow-x-auto">
        {/* Prev / Next Problem + Progress */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrevProblem}
            disabled={currentIndex <= 0}
            aria-label="Previous problem"
            className={`inline-flex items-center gap-0.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              currentIndex <= 0
                ? 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <span className="px-2 text-xs font-mono tabular-nums font-bold text-slate-800 whitespace-nowrap shrink-0">
            {currentIndex + 1} / {totalProblems}
          </span>

          <button
            type="button"
            onClick={onNextProblem}
            disabled={currentIndex >= totalProblems - 1}
            aria-label="Next problem"
            className={`inline-flex items-center gap-0.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              currentIndex >= totalProblems - 1
                ? 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed'
                : 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800 cursor-pointer'
            }`}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Step-by-Step Reveal */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onRevealNextStep}
            disabled={allRevealed}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              allRevealed
                ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                : 'border-blue-700 bg-blue-700 text-white hover:bg-blue-800 cursor-pointer'
            }`}
          >
            <span className="hidden md:inline">Reveal Next Step</span>
            <span className="md:hidden">Next Step</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onRevealAllSteps}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{allRevealed ? `All (${totalSteps})` : `Show All (${revealedSteps}/${totalSteps})`}</span>
            <span className="lg:hidden font-mono">{revealedSteps}/{totalSteps}</span>
          </button>
        </div>

        {/* γw Constant, Toon Tips, Print */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleGammaW}
            title="Toggle unit weight of water between 9.81 and 10 kN/m³"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-900 hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>γw = {gammaW}</span>
          </button>

          <button
            type="button"
            onClick={onToggleToonTips}
            aria-pressed={showToonTips}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showToonTips
                ? 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100'
                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {showToonTips ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{showToonTips ? 'Hide Tips' : 'Show Tips'}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Print Sheet</span>
          </button>
        </div>
      </div>
    </div>
  );
}
