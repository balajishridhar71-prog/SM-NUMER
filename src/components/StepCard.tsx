import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { SolutionStep } from '../types/soil';
import { STEP_THEME_STYLES, SYMBOL_COLOR_CLASSES } from '../types/soil';
import { MathDisplay } from './MathDisplay';
import { GeoToonMascot } from './GeoToonMascot';

interface StepCardProps {
  step: SolutionStep;
  showToonTips: boolean;
  isHighlighted?: boolean;
}

export function StepCard({ step, showToonTips, isHighlighted }: StepCardProps) {
  const theme = STEP_THEME_STYLES[step.theme];

  return (
    <article
      id={step.id}
      className={`scroll-mt-24 bg-white border ${theme.cardBorder} rounded-xl overflow-hidden print-break-avoid print-flat ${
        isHighlighted ? 'highlight-pulse' : ''
      }`}
    >
      {/* 1. Bold Colored Step Heading Banner */}
      <div className={`${theme.bannerBg} ${theme.bannerText} px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2`}>
        <h3 className="text-sm sm:text-base font-semibold font-display leading-snug">
          {step.heading}
        </h3>
        <span className="text-xs font-medium opacity-90 whitespace-nowrap shrink-0">
          {step.partLabel}
        </span>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* 2. Formula Box (Indigo / Dark Badge) */}
        <div className="rounded-lg bg-slate-900 border border-indigo-900/60 px-4 py-3.5 text-white">
          <div className="text-[11px] font-medium text-indigo-300 mb-2">
            Formula
          </div>
          <div className="overflow-x-auto pb-1">
            <MathDisplay tokens={step.formulaTokens} variant="dark" size="lg" />
          </div>
          {step.formulaNote && (
            <p className="mt-2 pt-2 border-t border-slate-700/80 text-xs text-slate-300 leading-relaxed">
              {step.formulaNote}
            </p>
          )}
        </div>

        {/* 3. Parameter Naming & Units (Muted Slate Mini-Legend) */}
        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5">
          <div className="text-[11px] font-semibold text-slate-500 mb-1.5">
            Parameter Naming &amp; Units
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1.5 text-xs text-slate-700">
            {step.legend.map((item, idx) => {
              const colorCls = SYMBOL_COLOR_CLASSES[item.colorKey];
              return (
                <div key={idx} className="flex items-baseline gap-1.5">
                  <span className={`font-mono font-bold ${colorCls.text}`}>
                    {item.symbol}
                    {item.symbolSub && <sub className="text-[0.7em]">{item.symbolSub}</sub>}
                  </span>
                  <span className="text-slate-400">=</span>
                  <span className="text-slate-800">{item.name}</span>
                  <span className="text-slate-500 font-mono text-[11px]">({item.unit})</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Substitution & Calculation (Color-Coded) */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-700">
            Substitution &amp; Calculation
          </div>
          <div className="rounded-lg border border-slate-200 divide-y divide-slate-100 bg-white">
            {step.calculationLines.map((line, idx) => (
              <div
                key={idx}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2 overflow-x-auto"
              >
                {line.label && (
                  <span className="text-xs font-medium text-slate-500 sm:w-44 shrink-0">
                    {line.label}
                  </span>
                )}
                <div className="flex-1 min-w-0">
                  <MathDisplay tokens={line.tokens} variant="light" size="md" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Physical Warning Note (if any) */}
        {step.warningNote && (
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{step.warningNote}</span>
          </div>
        )}

        {/* 5. High-Contrast Final Answer Box + Optional Geo-Toon Tip */}
        <div className={`grid gap-3 ${showToonTips ? 'grid-cols-1 lg:grid-cols-12 items-center' : 'grid-cols-1'}`}>
          <div
            className={`${showToonTips ? 'lg:col-span-6' : ''} rounded-lg border-2 ${theme.answerBorder} ${theme.answerBg} px-4 py-3 flex items-center justify-between gap-3`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>{step.answerLabel}</span>
              </div>
              {step.answerSubNote && (
                <div className="text-[11px] text-slate-600 mt-1 leading-snug">
                  {step.answerSubNote}
                </div>
              )}
            </div>
            <div className={`text-right shrink-0 font-mono tabular-nums ${theme.answerText}`}>
              <span className="text-xl sm:text-2xl font-bold leading-none">
                {step.answerValue}
              </span>
              <span className="block text-xs font-semibold mt-1 opacity-85">
                {step.answerUnit}
              </span>
            </div>
          </div>

          {showToonTips && (
            <div className="lg:col-span-6 no-print">
              <GeoToonMascot tip={step.toonTip} compact />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
