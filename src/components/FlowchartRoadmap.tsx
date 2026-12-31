import { ArrowRight } from 'lucide-react';
import type { GivenDatum, SolutionStep, SymbolColorKey } from '../types/soil';
import { STEP_THEME_STYLES, SYMBOL_COLOR_CLASSES } from '../types/soil';
import { MathDisplay } from './MathDisplay';

interface FlowchartRoadmapProps {
  givenData: GivenDatum[];
  steps: SolutionStep[];
  finalOutputLabels: string[];
  activeNodeId: string | null;
  onSelectTarget: (targetSectionId: string, nodeId: string, stepIndex?: number) => void;
}

function renderSymbolPill(symbol: string, sub: string | undefined, colorKey: SymbolColorKey, key: string) {
  const c = SYMBOL_COLOR_CLASSES[colorKey];
  return (
    <span
      key={key}
      className={`inline-flex items-baseline font-mono font-semibold text-xs px-1.5 py-0.5 rounded border ${c.bg} ${c.border} ${c.text}`}
    >
      <span>{symbol}</span>
      {sub && <sub className="text-[0.68em] ml-[1px] leading-none">{sub}</sub>}
    </span>
  );
}

/** Pure Formula-Only Sequential Flowchart (Zero calculations, zero numbers) */
export function FlowchartRoadmap({
  givenData,
  steps,
  finalOutputLabels,
  activeNodeId,
  onSelectTarget,
}: FlowchartRoadmapProps) {
  return (
    <section
      aria-label="Formula Sequence Flowchart"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 print-break-avoid print-flat"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-slate-100">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 font-display">
            Step &amp; Formula Sequence Flowchart
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pure symbolic roadmap — formulas only, no calculations. Click any step to jump to its worked solution.
          </p>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide no-print">
          {steps.length} Formula Steps
        </span>
      </div>

      {/* Sequential Connected Flow */}
      <div className="flex flex-col lg:flex-row lg:flex-wrap items-stretch gap-2.5">
        {/* 1. Given Input Symbols (No values!) */}
        <div className="flex flex-col lg:flex-row items-center gap-2 shrink-0 lg:min-w-[165px] lg:max-w-[210px]">
          <button
            type="button"
            onClick={() => onSelectTarget('section-given', 'fn-given')}
            className={`w-full h-full min-h-[92px] text-left rounded-xl border border-teal-300 bg-teal-50/70 hover:bg-teal-50 px-3 py-2.5 transition-all cursor-pointer flex flex-col justify-between ${
              activeNodeId === 'fn-given' ? 'ring-2 ring-offset-2 ring-teal-600' : ''
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-wide text-teal-900">
              Start · Given Inputs
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {givenData.map((g) => renderSymbolPill(g.symbol, g.symbolSub, g.colorKey, g.id))}
            </div>
            <div className="text-[10.5px] text-teal-800/80 mt-2 font-medium">
              Known parameters
            </div>
          </button>

          <ArrowRight
            className="w-4 h-4 text-slate-400 shrink-0 rotate-90 lg:rotate-0"
            aria-hidden="true"
          />
        </div>

        {/* 2. Pure Formula Steps in Sequence */}
        {steps.map((step, idx) => {
          const style = STEP_THEME_STYLES[step.theme];
          const nodeId = `fn-step-${idx + 1}`;
          const isActive = activeNodeId === nodeId;

          return (
            <div
              key={step.id}
              className="flex flex-col lg:flex-row items-center gap-2 flex-1 min-w-[205px]"
            >
              <button
                type="button"
                onClick={() => onSelectTarget(step.id, nodeId, idx + 1)}
                className={`w-full h-full min-h-[92px] text-left rounded-xl border ${style.flowBorder} ${style.flowBg} hover:brightness-[0.98] px-3 py-2.5 transition-all cursor-pointer flex flex-col justify-between ${
                  isActive ? 'ring-2 ring-offset-2 ring-blue-600' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-block text-[10.5px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded ${style.bannerBg} ${style.bannerText}`}
                  >
                    {step.partLabel}
                  </span>
                  <span className={`text-xs font-semibold truncate ${style.flowText}`}>
                    {step.shortTitle}
                  </span>
                </div>

                {/* Pure Symbolic Formula ONLY */}
                <div className="mt-2 py-1.5 px-2 rounded-lg bg-white border border-slate-200/80 overflow-x-auto">
                  <MathDisplay tokens={step.formulaTokens} variant="light" size="sm" />
                </div>
              </button>

              <ArrowRight
                className="w-4 h-4 text-slate-400 shrink-0 rotate-90 lg:rotate-0"
                aria-hidden="true"
              />
            </div>
          );
        })}

        {/* 3. Final Output Symbols (No values!) */}
        <div className="flex items-center shrink-0 lg:min-w-[165px] lg:max-w-[220px]">
          <button
            type="button"
            onClick={() => onSelectTarget('section-final', 'fn-final')}
            className={`w-full h-full min-h-[92px] text-left rounded-xl border border-slate-900 bg-slate-900 text-white hover:bg-slate-800 px-3 py-2.5 transition-all cursor-pointer flex flex-col justify-between ${
              activeNodeId === 'fn-final' ? 'ring-2 ring-offset-2 ring-blue-600' : ''
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-300">
              End · Target Outputs
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {finalOutputLabels.map((lbl, i) => (
                <span
                  key={`${lbl}-${i}`}
                  className="text-[11px] font-medium bg-slate-800 border border-slate-700 text-slate-100 rounded px-1.5 py-0.5 leading-tight"
                >
                  {lbl}
                </span>
              ))}
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
