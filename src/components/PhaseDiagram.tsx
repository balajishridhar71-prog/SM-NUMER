import { useState } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import type { PhaseDiagramData } from '../types/soil';

interface PhaseDiagramProps {
  data: PhaseDiagramData;
}

function fmt(n: number, dec = 2): string {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) >= 1000) return n.toFixed(1);
  return n.toFixed(dec);
}

export function PhaseDiagram({ data }: PhaseDiagramProps) {
  const [compareIdx, setCompareIdx] = useState<'A' | 'B'>('A');

  const activeB = compareIdx === 'B' && data.compareState;
  const vs = data.vs;
  const vw = activeB ? activeB.vwB : data.vw;
  const va = activeB ? activeB.vaB : data.va;
  const ws = data.ws;
  const ww = activeB ? activeB.wwB : data.ww;
  const totalWeight = activeB ? activeB.totalWeightB : data.totalWeight;
  const satPct = activeB ? activeB.satPctB : data.saturationPercent;

  const boxTop = 44;
  const boxHeight = 200;
  const boxLeft = 92;
  const boxWidth = 112;

  const positiveSum = Math.max(0.0001, vs + vw + va);
  const rawHeights = [
    vs > 0.0001 ? (vs / positiveSum) * boxHeight : 0,
    vw > 0.0001 ? (vw / positiveSum) * boxHeight : 0,
    va > 0.0001 ? (va / positiveSum) * boxHeight : 0,
  ];
  const minH = 26;
  const adjusted = rawHeights.map((h) => (h > 0 && h < minH ? minH : h));
  const adjSum = adjusted[0] + adjusted[1] + adjusted[2] || 1;
  const hS = (adjusted[0] / adjSum) * boxHeight;
  const hW = (adjusted[1] / adjSum) * boxHeight;
  const hA = (adjusted[2] / adjSum) * boxHeight;

  const yAir = boxTop;
  const yWater = boxTop + hA;
  const ySolids = boxTop + hA + hW;

  const volDec = data.volumeUnit === 'cc' ? 1 : 3;
  const wtDec = data.totalWeight >= 100 ? 1 : 2;
  const showWeights = data.totalWeight > 0.001;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 h-full flex flex-col justify-between print-break-avoid print-flat">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 font-display">
              {data.title || 'Live 3-Phase Soil Diagram'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {data.subtitle || `Scaled to ${fmt(data.totalVolume, data.volumeUnit === 'cc' ? 0 : 2)} ${data.volumeUnit} total volume`}
            </p>
          </div>

          {data.compareState && (
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg no-print" role="group" aria-label="State comparison">
              <button
                type="button"
                onClick={() => setCompareIdx('A')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  compareIdx === 'A' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {data.compareState.labelA}
              </button>
              <button
                type="button"
                onClick={() => setCompareIdx('B')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  compareIdx === 'B' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {data.compareState.labelB}
              </button>
            </div>
          )}
        </div>

        {data.isPhysicallyInvalid && data.invalidMessage && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{data.invalidMessage}</span>
          </div>
        )}

        <div className="mt-4 rounded-lg blueprint-grid border border-slate-100 p-3 flex flex-col items-center">
          <svg
            viewBox="0 0 322 280"
            className="w-full max-w-[350px] h-auto"
            role="img"
            aria-label="Three phase soil diagram showing Air, Water, and Solids"
          >
            <defs>
              <pattern id="soilDots" width="12" height="12" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r="1.1" fill="#78350F" opacity="0.45" />
                <circle cx="9" cy="8" r="1.4" fill="#451A03" opacity="0.32" />
                <circle cx="6" cy="11" r="0.8" fill="#FEF3C7" opacity="0.35" />
              </pattern>
              <pattern id="waterWaves" width="16" height="10" patternUnits="userSpaceOnUse">
                <path d="M0 5 Q4 2 8 5 T16 5" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.42" />
              </pattern>
            </defs>

            <text x="46" y="24" textAnchor="middle" className="fill-slate-600 text-[10.5px] font-semibold">
              VOLUMES
            </text>
            <text x={boxLeft + boxWidth / 2} y="24" textAnchor="middle" className="fill-slate-900 text-[10.5px] font-semibold">
              SOIL PHASES
            </text>
            <text x="266" y="24" textAnchor="middle" className="fill-slate-600 text-[10.5px] font-semibold">
              {showWeights ? 'WEIGHTS' : 'RATIO'}
            </text>

            <rect x={boxLeft} y={boxTop} width={boxWidth} height={boxHeight} rx="4" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />

            {/* AIR */}
            {hA > 0.5 && (
              <g>
                <rect x={boxLeft + 2} y={yAir + 2} width={boxWidth - 4} height={Math.max(0, hA - 3)} fill="#FFFBEB" stroke="#D97706" strokeWidth="1.6" strokeDasharray="5 3" rx="2" />
                <text x={boxLeft + boxWidth / 2} y={yAir + hA / 2 + 4} textAnchor="middle" className="fill-amber-800 text-[12px] font-bold">
                  {showWeights ? 'AIR' : 'VOIDS (Vv)'}
                </text>
                <text x="80" y={yAir + hA / 2 - 2} textAnchor="end" className="fill-amber-800 text-[11px] font-mono font-semibold">
                  V<tspan dy="3" fontSize="8">{showWeights ? 'a' : 'v'}</tspan>
                </text>
                <text x="80" y={yAir + hA / 2 + 10} textAnchor="end" className="fill-slate-600 text-[9.5px] font-mono">
                  {fmt(va, volDec)} {data.volumeUnit}
                </text>
                <line x1="84" y1={yAir + hA / 2} x2={boxLeft} y2={yAir + hA / 2} stroke="#D97706" strokeWidth="1" strokeDasharray="2 2" />
                <text x="218" y={yAir + hA / 2 + 4} textAnchor="start" className="fill-slate-500 text-[10px] font-mono">
                  {showWeights ? 'Wa = 0' : `n = ${fmt(data.porosityPercent, 1)}%`}
                </text>
                <line x1={boxLeft + boxWidth} y1={yAir + hA / 2} x2="212" y2={yAir + hA / 2} stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 2" />
              </g>
            )}

            {/* WATER */}
            {hW > 0.5 && (
              <g>
                <rect x={boxLeft + 1} y={yWater + 0.5} width={boxWidth - 2} height={Math.max(0, hW - 1)} fill="#0EA5E9" />
                <rect x={boxLeft + 1} y={yWater + 0.5} width={boxWidth - 2} height={Math.max(0, hW - 1)} fill="url(#waterWaves)" />
                <text x={boxLeft + boxWidth / 2} y={yWater + hW / 2 + 4} textAnchor="middle" className="fill-white text-[12px] font-bold">
                  WATER
                </text>
                <text x="80" y={yWater + hW / 2 - 2} textAnchor="end" className="fill-sky-800 text-[11px] font-mono font-semibold">
                  V<tspan dy="3" fontSize="8">w</tspan>
                </text>
                <text x="80" y={yWater + hW / 2 + 10} textAnchor="end" className="fill-slate-600 text-[9.5px] font-mono">
                  {fmt(vw, volDec)} {data.volumeUnit}
                </text>
                <line x1="84" y1={yWater + hW / 2} x2={boxLeft} y2={yWater + hW / 2} stroke="#0284C7" strokeWidth="1" />
                {showWeights && (
                  <>
                    <text x="218" y={yWater + hW / 2 - 2} textAnchor="start" className="fill-sky-800 text-[11px] font-mono font-semibold">
                      W<tspan dy="3" fontSize="8">w</tspan>
                    </text>
                    <text x="218" y={yWater + hW / 2 + 10} textAnchor="start" className="fill-slate-600 text-[9.5px] font-mono">
                      {fmt(ww, wtDec)} {data.weightUnit}
                    </text>
                    <line x1={boxLeft + boxWidth} y1={yWater + hW / 2} x2="212" y2={yWater + hW / 2} stroke="#0284C7" strokeWidth="1" />
                  </>
                )}
              </g>
            )}

            {/* SOLIDS */}
            <g>
              <rect x={boxLeft + 1} y={ySolids} width={boxWidth - 2} height={Math.max(0, boxTop + boxHeight - ySolids - 1)} fill="#92400E" rx="1" />
              <rect x={boxLeft + 1} y={ySolids} width={boxWidth - 2} height={Math.max(0, boxTop + boxHeight - ySolids - 1)} fill="url(#soilDots)" />
              <text x={boxLeft + boxWidth / 2} y={ySolids + (boxTop + boxHeight - ySolids) / 2 + 4} textAnchor="middle" className="fill-amber-50 text-[12px] font-bold">
                SOLIDS
              </text>
              <text x="80" y={ySolids + (boxTop + boxHeight - ySolids) / 2 - 2} textAnchor="end" className="fill-amber-900 text-[11px] font-mono font-semibold">
                V<tspan dy="3" fontSize="8">s</tspan>
              </text>
              <text x="80" y={ySolids + (boxTop + boxHeight - ySolids) / 2 + 10} textAnchor="end" className="fill-slate-600 text-[9.5px] font-mono">
                {fmt(vs, volDec)} {data.volumeUnit}
              </text>
              <line x1="84" y1={ySolids + (boxTop + boxHeight - ySolids) / 2} x2={boxLeft} y2={ySolids + (boxTop + boxHeight - ySolids) / 2} stroke="#92400E" strokeWidth="1" />
              {showWeights ? (
                <>
                  <text x="218" y={ySolids + (boxTop + boxHeight - ySolids) / 2 - 2} textAnchor="start" className="fill-amber-900 text-[11px] font-mono font-semibold">
                    W<tspan dy="3" fontSize="8">s</tspan>
                  </text>
                  <text x="218" y={ySolids + (boxTop + boxHeight - ySolids) / 2 + 10} textAnchor="start" className="fill-slate-600 text-[9.5px] font-mono">
                    {fmt(ws, wtDec)} {data.weightUnit}
                  </text>
                  <line x1={boxLeft + boxWidth} y1={ySolids + (boxTop + boxHeight - ySolids) / 2} x2="212" y2={ySolids + (boxTop + boxHeight - ySolids) / 2} stroke="#92400E" strokeWidth="1" />
                </>
              ) : (
                <>
                  <text x="218" y={ySolids + (boxTop + boxHeight - ySolids) / 2 + 4} textAnchor="start" className="fill-amber-900 text-[10px] font-mono font-semibold">
                    e = {fmt(data.voidRatio, 2)}
                  </text>
                  <line x1={boxLeft + boxWidth} y1={ySolids + (boxTop + boxHeight - ySolids) / 2} x2="212" y2={ySolids + (boxTop + boxHeight - ySolids) / 2} stroke="#92400E" strokeWidth="1" />
                </>
              )}
            </g>

            <line x1={boxLeft} y1={boxTop + boxHeight + 12} x2={boxLeft + boxWidth} y2={boxTop + boxHeight + 12} stroke="#475569" strokeWidth="1.2" />
            <text x={boxLeft + boxWidth / 2} y={boxTop + boxHeight + 27} textAnchor="middle" className="fill-slate-800 text-[10px] font-mono font-semibold">
              V = {fmt(data.totalVolume, data.volumeUnit === 'cc' ? 0 : 2)} {data.volumeUnit}
              {showWeights ? ` · W = ${fmt(totalWeight, wtDec)} ${data.weightUnit}` : ''}
            </text>
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#92400E] inline-block" />
              Solids
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0EA5E9] inline-block" />
              Water
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FFFBEB] border border-dashed border-[#D97706] inline-block" />
              Air / Voids
            </span>
          </div>

          <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 w-full flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-slate-700">
            {showWeights && (
              <>
                <span>
                  Sr = <strong>{Number.isFinite(satPct) ? `${fmt(satPct, 1)}%` : '—'}</strong>
                </span>
                <span className="text-slate-300" aria-hidden="true">|</span>
              </>
            )}
            <span>
              e = <strong>{Number.isFinite(data.voidRatio) ? fmt(data.voidRatio, 3) : '—'}</strong>
            </span>
            <span className="text-slate-300" aria-hidden="true">|</span>
            <span>
              n = <strong>{Number.isFinite(data.porosityPercent) ? `${fmt(data.porosityPercent, 1)}%` : '—'}</strong>
            </span>
          </div>
        </div>
      </div>

      {data.note && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600">
          <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <span>{data.note}</span>
        </div>
      )}
    </div>
  );
}
