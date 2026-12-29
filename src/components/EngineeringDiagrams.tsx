import { useState } from 'react';
import { ArrowRight, Box, CheckCircle2, Layers, XCircle } from 'lucide-react';
import type {
  BorrowDiagramData,
  CoarseClassificationDiagramData,
  CylinderDiagramData,
  DiagramData,
  GrainSizeDiagramData,
  PlasticityDiagramData,
  ProctorDiagramData,
  WaxDiagramData,
} from '../types/soil';
import { canRender3D } from '../three/sceneBuilders';
import { PhaseDiagram } from './PhaseDiagram';
import { SoilViewer3D } from './SoilViewer3D';

function fmt(n: number, dec = 2): string {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) >= 10000) return n.toLocaleString('en-US', { maximumFractionDigits: dec });
  return n.toFixed(dec);
}

/* ─── 1. ATTERBERG BAR & IS 1498 PLASTICITY CHART ─── */
function PlasticityDiagram({ data }: { data: PlasticityDiagramData }) {
  const wMin = 0, wMax = 80;
  const ipMin = 0, ipMax = 60;
  const padL = 44, padR = 16, padT = 18, padB = 34;
  const W = 400, H = 220;
  const x = (wL: number) => padL + ((Math.min(wMax, Math.max(wMin, wL)) - wMin) / (wMax - wMin)) * (W - padL - padR);
  const y = (ip: number) => H - padB - ((Math.min(ipMax, Math.max(ipMin, ip)) - ipMin) / (ipMax - ipMin)) * (H - padT - padB);

  const aLinePath = `M ${x(20)} ${y(0)} L ${x(80)} ${y(0.73 * 60)}`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 h-full flex flex-col gap-4 print-break-avoid print-flat">
      <div className="pb-2 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-900 font-display">
          {data.consistencyBar ? 'Atterberg Consistency Bar & IS 1498 Plasticity Chart' : 'IS 1498 Plasticity Chart (A-Line Comparison)'}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">{data.summaryNote || 'A-line: IP = 0.73(wL − 20)'}</p>
      </div>

      {/* Linear Atterberg Bar */}
      {data.consistencyBar && (() => {
        const b = data.consistencyBar;
        const maxScale = Math.max(b.wL + 15, b.w + 10, 80);
        const pct = (val: number) => Math.max(0, Math.min(100, (val / maxScale) * 100));
        return (
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
            <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-2">
              <span>Solid / Semi-Solid</span>
              <span className="text-purple-800">Plastic State (wP → wL)</span>
              <span className="text-sky-800">Liquid</span>
            </div>
            <div className="relative h-7 rounded-md overflow-hidden flex border border-slate-300 bg-white">
              <div style={{ width: `${pct(b.wP)}%` }} className="bg-amber-100 border-r-2 border-amber-700" title="Below wP" />
              <div style={{ width: `${Math.max(0, pct(b.wL) - pct(b.wP))}%` }} className="bg-violet-100 border-r-2 border-sky-700" title="Plastic range" />
              <div className="flex-1 bg-sky-100" title="Above wL" />
              {/* Natural w marker */}
              <div
                style={{ left: `${pct(b.w)}%` }}
                className="absolute top-0 bottom-0 w-1 bg-rose-600 -translate-x-1/2"
                title={`Natural w = ${b.w}%`}
              />
            </div>
            <div className="relative h-5 mt-1 text-[10.5px] font-mono tabular-nums font-semibold">
              <span style={{ left: `${pct(b.wP)}%` }} className="absolute -translate-x-1/2 text-amber-800">
                wP={b.wP}%
              </span>
              <span style={{ left: `${pct(b.w)}%` }} className="absolute -translate-x-1/2 text-rose-700 top-0">
                ▼ w={b.w}%
              </span>
              <span style={{ left: `${pct(b.wL)}%` }} className="absolute -translate-x-1/2 text-sky-800">
                wL={b.wL}%
              </span>
            </div>
          </div>
        );
      })()}

      {/* IS 1498 Plasticity Chart SVG */}
      <div className="rounded-lg blueprint-grid border border-slate-100 p-2 flex flex-col items-center">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[440px] h-auto" role="img" aria-label="IS 1498 Plasticity Chart">
          {/* Grid */}
          {[0, 20, 35, 50, 70, 80].map((v) => (
            <g key={`x-${v}`}>
              <line x1={x(v)} y1={padT} x2={x(v)} y2={H - padB} stroke={v === 35 || v === 50 ? '#64748B' : '#CBD5E1'} strokeDasharray={v === 35 || v === 50 ? '4 3' : undefined} strokeWidth={v === 35 || v === 50 ? 1.2 : 0.7} />
              <text x={x(v)} y={H - padB + 14} textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">{v}</text>
            </g>
          ))}
          {[0, 10, 20, 30, 40, 50, 60].map((v) => (
            <g key={`y-${v}`}>
              <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="#CBD5E1" strokeWidth="0.7" />
              <text x={padL - 6} y={y(v) + 3} textAnchor="end" className="fill-slate-600 text-[9.5px] font-mono">{v}</text>
            </g>
          ))}

          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#0F172A" strokeWidth="1.5" />
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#0F172A" strokeWidth="1.5" />

          {/* Zone Labels */}
          <text x={x(24)} y={y(15)} className="fill-slate-400 text-[10px] font-bold">CL</text>
          <text x={x(40)} y={y(25)} className="fill-slate-400 text-[10px] font-bold">CI</text>
          <text x={x(63)} y={y(42)} className="fill-slate-400 text-[10px] font-bold">CH</text>
          <text x={x(25)} y={y(2.5)} className="fill-slate-400 text-[9px] font-bold">ML</text>
          <text x={x(41)} y={y(8)} className="fill-slate-400 text-[10px] font-bold">MI</text>
          <text x={x(64)} y={y(14)} className="fill-slate-400 text-[10px] font-bold">MH</text>

          {/* A-Line */}
          <path d={aLinePath} stroke="#DC2626" strokeWidth="2" fill="none" />
          <text x={x(67)} y={y(38)} transform={`rotate(-28 ${x(67)} ${y(38)})`} className="fill-red-700 text-[8.5px] font-semibold">
            A-line: 0.73(wL−20)
          </text>

          {/* Plotted Soil Points */}
          {data.points.map((pt, i) => (
            <g key={i}>
              <circle cx={x(pt.wL)} cy={y(pt.IP)} r="6" fill={pt.color} stroke="#FFFFFF" strokeWidth="2" />
              <text x={x(pt.wL)} y={y(pt.IP) - 10} textAnchor="middle" className="text-[9.5px] font-bold" fill={pt.color}>
                {pt.label} ({pt.symbol})
              </text>
            </g>
          ))}

          <text x={(padL + W - padR) / 2} y={H - 6} textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold">
            Liquid Limit, wL (%)
          </text>
          <text x={12} y={(padT + H - padB) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(padT + H - padB) / 2})`} className="fill-slate-700 text-[10px] font-semibold">
            Plasticity Index, IP (%)
          </text>
        </svg>
      </div>
    </div>
  );
}

/* ─── 2. CUTAWAY CYLINDER SPECIMEN (B-Q2(ii)) ─── */
function CylinderDiagram({ data }: { data: CylinderDiagramData }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 h-full flex flex-col justify-between print-break-avoid print-flat">
      <div className="pb-2 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-900 font-display">
          Compacted Cylinder Specimen Schematic
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          ∅{data.diameterMm} mm × {data.heightMm} mm · V = {fmt(data.volumeCc, 2)} cc · na = {data.naPercent}%
        </p>
      </div>

      <div className="mt-3 rounded-lg blueprint-grid border border-slate-100 p-4 flex flex-col items-center">
        <svg viewBox="0 0 310 250" className="w-full max-w-[330px] h-auto" role="img" aria-label="Cylindrical compacted soil specimen">
          {/* Diameter Dimension Top */}
          <line x1="95" y1="30" x2="215" y2="30" stroke="#334155" strokeWidth="1.2" />
          <line x1="95" y1="24" x2="95" y2="48" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
          <line x1="215" y1="24" x2="215" y2="48" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
          <text x="155" y="23" textAnchor="middle" className="fill-slate-900 text-[11px] font-mono font-semibold">
            ∅ {data.diameterMm} mm
          </text>

          {/* Cylinder Body with 3-Phase Bands */}
          <rect x="95" y="54" width="120" height="32" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.2" />
          <text x="155" y="74" textAnchor="middle" className="fill-amber-800 text-[10px] font-semibold">
            AIR: {fmt(data.vaCc, 1)} cc ({data.naPercent}%)
          </text>

          <rect x="95" y="86" width="120" height="38" fill="#0EA5E9" />
          <text x="155" y="109" textAnchor="middle" className="fill-white text-[10px] font-semibold">
            WATER: {fmt(data.vwCc, 1)} cc
          </text>

          <rect x="95" y="124" width="120" height="82" fill="#92400E" />
          <text x="155" y="160" textAnchor="middle" className="fill-amber-50 text-[10.5px] font-bold">
            SOLIDS: {fmt(data.vsCc, 1)} cc
          </text>
          <text x="155" y="176" textAnchor="middle" className="fill-amber-200 text-[9.5px] font-mono">
            {fmt(data.wsG, 1)} g ({fmt(data.wsN, 2)} N)
          </text>

          {/* Cylinder Outline & Ellipses */}
          <line x1="95" y1="54" x2="95" y2="206" stroke="#1E293B" strokeWidth="2" />
          <line x1="215" y1="54" x2="215" y2="206" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="155" cy="54" rx="60" ry="11" fill="#FEF3C7" fillOpacity="0.7" stroke="#1E293B" strokeWidth="1.8" />
          <path d="M 95 206 A 60 11 0 0 0 215 206" fill="#78350F" stroke="#1E293B" strokeWidth="1.8" />

          {/* Height Dimension Right */}
          <line x1="238" y1="54" x2="238" y2="206" stroke="#334155" strokeWidth="1.2" />
          <line x1="220" y1="54" x2="244" y2="54" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
          <line x1="220" y1="206" x2="244" y2="206" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
          <text x="250" y="134" className="fill-slate-900 text-[11px] font-mono font-semibold">
            {data.heightMm} mm
          </text>

          {/* Callout Bottom */}
          <text x="155" y="236" textAnchor="middle" className="fill-slate-700 text-[10px] font-mono font-semibold">
            Mix: {fmt(data.wsG, 1)} g dry soil + {fmt(data.wwG, 1)} ml water (w = {data.wPercent}%)
          </text>
        </svg>
      </div>
    </div>
  );
}

/* ─── 3. BORROW-TO-EMBANKMENT FLOW (B-Q6, C-Q3) ─── */
function BorrowDiagram({ data }: { data: BorrowDiagramData }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 h-full flex flex-col justify-between print-break-avoid print-flat">
      <div className="pb-2 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-900 font-display">
          Borrow-Pit to Compacted Fill Transfer Schematic
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Solids volume Vs = {fmt(data.solidsV, 1)} m³ stays strictly constant!
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-11 gap-3 items-center flex-1">
        <div className="sm:col-span-4 rounded-xl border-2 border-amber-300 bg-amber-50 p-3.5 text-center space-y-1.5">
          <div className="text-xs font-bold text-amber-900">{data.borrowTitle}</div>
          <div className="text-lg font-bold font-mono tabular-nums text-amber-950">{fmt(data.borrowV, 1)} m³</div>
          <div className="text-[11px] font-mono text-slate-700 space-y-0.5 pt-1 border-t border-amber-200">
            <div>e₁ = <strong>{fmt(data.borrowE, 3)}</strong></div>
            <div>γd₁ = <strong>{fmt(data.borrowGammaD, 2)} kN/m³</strong></div>
            <div>w₁ = <strong>{data.borrowW}%</strong></div>
            {data.borrowSr !== undefined && <div>Sr₁ = <strong>{fmt(data.borrowSr, 1)}%</strong></div>}
          </div>
        </div>

        <div className="sm:col-span-3 flex flex-col items-center justify-center text-center gap-1.5 py-2">
          <div className="px-2.5 py-1 rounded-md bg-slate-900 text-white text-[10.5px] font-mono font-semibold">
            Vs = {fmt(data.solidsV, 0)} m³
          </div>
          <ArrowRight className="w-6 h-6 text-slate-500 rotate-90 sm:rotate-0" />
          <div className="text-[10.5px] font-semibold text-sky-800">{data.waterAddedLabel}</div>
          <div className="text-xs font-mono font-bold text-sky-900">{data.waterAddedValue}</div>
        </div>

        <div className="sm:col-span-4 rounded-xl border-2 border-emerald-300 bg-emerald-50 p-3.5 text-center space-y-1.5">
          <div className="text-xs font-bold text-emerald-900">{data.fillTitle}</div>
          <div className="text-lg font-bold font-mono tabular-nums text-emerald-950">{fmt(data.fillV, 1)} m³</div>
          <div className="text-[11px] font-mono text-slate-700 space-y-0.5 pt-1 border-t border-emerald-200">
            <div>e₂ = <strong>{fmt(data.fillE, 3)}</strong></div>
            <div>γd₂ = <strong>{fmt(data.fillGammaD, 2)} kN/m³</strong></div>
            <div>w₂ = <strong>{data.fillW}%</strong></div>
            {data.fillSr !== undefined && <div>Sr₂ = <strong>{fmt(data.fillSr, 1)}%</strong></div>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── 4. PARAFFIN WAX IMMERSION BEAKER (C-Q4) ─── */
function WaxDiagram({ data }: { data: WaxDiagramData }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 h-full flex flex-col justify-between print-break-avoid print-flat">
      <div className="pb-2 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-900 font-display">
          Paraffin Wax Immersion Beaker Schematic
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Displaced = {fmt(data.displacedMl, 1)} cc · Wax = {fmt(data.waxVolCc, 2)} cc · Net Soil = {fmt(data.soilVolCc, 2)} cc
        </p>
      </div>

      <div className="mt-3 rounded-lg blueprint-grid border border-slate-100 p-3 flex flex-col items-center">
        <svg viewBox="0 0 320 220" className="w-full max-w-[340px] h-auto" role="img" aria-label="Paraffin wax coated clay chunk immersed in water beaker">
          {/* Beaker */}
          <path d="M 70 40 L 70 185 Q 70 198 85 198 L 195 198 Q 210 198 210 185 L 210 40" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
          {/* Water Fill */}
          <path d="M 72 82 L 72 184 Q 72 196 86 196 L 194 196 Q 208 196 208 184 L 208 82 Z" fill="#BAE6FD" />
          {/* Initial water level */}
          <line x1="72" y1="115" x2="208" y2="115" stroke="#0284C7" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="64" y="118" textAnchor="end" className="fill-sky-800 text-[9px] font-mono">V₀</text>
          <line x1="72" y1="82" x2="208" y2="82" stroke="#0369A1" strokeWidth="1.6" />
          <text x="64" y="85" textAnchor="end" className="fill-sky-900 text-[9px] font-mono font-bold">V₁</text>
          {/* Displaced bracket */}
          <line x1="220" y1="82" x2="220" y2="115" stroke="#0284C7" strokeWidth="1.5" />
          <text x="228" y="96" className="fill-sky-900 text-[9.5px] font-mono font-bold">ΔV = {fmt(data.displacedMl, 1)} ml</text>
          <text x="228" y="109" className="fill-slate-600 text-[8.5px] font-mono">(= Vsoil + Vwax)</text>

          {/* Hanging Thread */}
          <line x1="140" y1="20" x2="140" y2="128" stroke="#475569" strokeWidth="1.4" />
          {/* Wax Coat Outer Halo */}
          <ellipse cx="140" cy="154" rx="40" ry="28" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
          {/* Clay Chunk Inside */}
          <ellipse cx="140" cy="154" rx="33" ry="22" fill="#92400E" />
          <text x="140" y="152" textAnchor="middle" className="fill-amber-50 text-[10px] font-bold">
            Clay: {fmt(data.wetClayG, 0)} g
          </text>
          <text x="140" y="165" textAnchor="middle" className="fill-amber-200 text-[8.5px] font-mono">
            w = {data.wPercent}%
          </text>

          {/* Wax Callout */}
          <text x="228" y="150" className="fill-amber-900 text-[9.5px] font-mono font-semibold">Wax: {fmt(data.waxG, 1)} g</text>
          <text x="228" y="163" className="fill-amber-800 text-[8.5px] font-mono">Vwax = {fmt(data.waxVolCc, 2)} cc</text>
          <text x="228" y="176" className="fill-emerald-900 text-[9px] font-mono font-bold">Vsoil = {fmt(data.soilVolCc, 2)} cc</text>
        </svg>
      </div>
    </div>
  );
}

/* ─── 5. PROCTOR & ZERO AIR VOIDS CURVE (B-Q9) ─── */
function ProctorDiagram({ data }: { data: ProctorDiagramData }) {
  const W = 420, H = 240, padL = 48, padR = 18, padT = 20, padB = 38;
  const wMin = Math.max(0, Math.floor(data.omc - 10));
  const wMax = Math.ceil(data.omc + 12);
  const gMin = Math.floor(data.mdd - 3.5);
  const gMax = Math.ceil(Math.max(data.zavAtOmc + 1.5, data.mdd + 2.5));

  const x = (wPct: number) => padL + ((wPct - wMin) / (wMax - wMin)) * (W - padL - padR);
  const y = (g: number) => H - padB - ((g - gMin) / (gMax - gMin)) * (H - padT - padB);

  const zavPts: string[] = [];
  for (let w = wMin; w <= wMax; w += 0.5) {
    const gz = (data.G * data.gammaW) / (1 + (w / 100) * data.G);
    zavPts.push(`${x(w)},${y(Math.min(gMax, Math.max(gMin, gz)))}`);
  }

  // Illustrative Proctor bell curve peaking exactly at (OMC, MDD)
  const bellPts: string[] = [];
  for (let w = Math.max(wMin, data.omc - 7); w <= Math.min(wMax, data.omc + 7); w += 0.5) {
    const dw = w - data.omc;
    const g = data.mdd - 0.045 * dw * dw;
    if (g >= gMin) bellPts.push(`${x(w)},${y(g)}`);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 h-full flex flex-col justify-between print-break-avoid print-flat">
      <div className="pb-2 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-900 font-display">
          Proctor Compaction Curve &amp; Zero Air Voids (ZAV) Line
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          MDD = {fmt(data.mdd, 1)} kN/m³ at OMC = {data.omc}% · ZAV = {fmt(data.zavAtOmc, 2)} kN/m³
        </p>
      </div>

      <div className="mt-3 rounded-lg blueprint-grid border border-slate-100 p-2 flex flex-col items-center">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[440px] h-auto" role="img" aria-label="Proctor compaction and ZAV curve">
          {/* Grid */}
          {Array.from({ length: 5 }, (_, i) => gMin + (i * (gMax - gMin)) / 4).map((val, i) => (
            <g key={`yg-${i}`}>
              <line x1={padL} y1={y(val)} x2={W - padR} y2={y(val)} stroke="#CBD5E1" strokeWidth="0.7" />
              <text x={padL - 6} y={y(val) + 3} textAnchor="end" className="fill-slate-600 text-[9px] font-mono">{fmt(val, 1)}</text>
            </g>
          ))}
          {Array.from({ length: 6 }, (_, i) => wMin + (i * (wMax - wMin)) / 5).map((val, i) => (
            <g key={`xg-${i}`}>
              <line x1={x(val)} y1={padT} x2={x(val)} y2={H - padB} stroke="#CBD5E1" strokeWidth="0.7" />
              <text x={x(val)} y={H - padB + 13} textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">{fmt(val, 0)}</text>
            </g>
          ))}
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#0F172A" strokeWidth="1.5" />
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#0F172A" strokeWidth="1.5" />

          {/* ZAV Line */}
          <polyline points={zavPts.join(' ')} fill="none" stroke="#DC2626" strokeWidth="2.2" strokeDasharray="6 3" />
          {/* Proctor Bell */}
          <polyline points={bellPts.join(' ')} fill="none" stroke="#1D4ED8" strokeWidth="2.5" />

          {/* Gap between MDD and ZAV */}
          <line x1={x(data.omc)} y1={y(data.mdd)} x2={x(data.omc)} y2={y(data.zavAtOmc)} stroke="#D97706" strokeWidth="1.8" strokeDasharray="2 2" />
          <circle cx={x(data.omc)} cy={y(data.mdd)} r="5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx={x(data.omc)} cy={y(data.zavAtOmc)} r="5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.8" />

          <text x={x(data.omc) + 8} y={y(data.mdd) + 12} className="fill-blue-800 text-[9px] font-bold">
            MDD ({fmt(data.mdd, 1)}) · Sr={fmt(data.srAtMdd, 0)}%
          </text>
          <text x={x(data.omc) + 8} y={y(data.zavAtOmc) - 6} className="fill-red-700 text-[9px] font-bold">
            ZAV ({fmt(data.zavAtOmc, 2)}) · Sr=100%
          </text>

          <text x={(padL + W - padR) / 2} y={H - 6} textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold">
            Water Content, w (%)
          </text>
          <text x={13} y={(padT + H - padB) / 2} textAnchor="middle" transform={`rotate(-90 13 ${(padT + H - padB) / 2})`} className="fill-slate-700 text-[10px] font-semibold">
            Dry Unit Weight, γd (kN/m³)
          </text>
        </svg>
      </div>
    </div>
  );
}

/* ─── 6. SEMI-LOG GRAIN-SIZE DISTRIBUTION CURVE (C-Q2) ─── */
function GrainSizeDiagram({ data }: { data: GrainSizeDiagramData }) {
  const W = 520, H = 250, padL = 46, padR = 18, padT = 20, padB = 38;
  const logMin = Math.log10(0.05);
  const logMax = Math.log10(4.75);
  const x = (d: number) => padL + ((Math.log10(Math.max(0.05, Math.min(4.75, d))) - logMin) / (logMax - logMin)) * (W - padL - padR);
  const y = (pct: number) => H - padB - (Math.max(0, Math.min(100, pct)) / 100) * (H - padT - padB);

  const sorted = [...data.rows].sort((a, b) => a.sizeMm - b.sizeMm);
  const curvePts = sorted.map((r) => `${x(r.sizeMm)},${y(r.percentPassing)}`).join(' ');

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 h-full space-y-4 print-break-avoid print-flat">
      <div className="pb-2 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 font-display">
            Semi-Log Grain-Size Distribution Curve (IS 1498)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            D₁₀ = {fmt(data.d10, 3)} mm · D₃₀ = {fmt(data.d30, 3)} mm · D₆₀ = {fmt(data.d60, 3)} mm · {data.classification}
          </p>
        </div>
      </div>

      {/* Semi-Log SVG Chart */}
      <div className="rounded-lg blueprint-grid border border-slate-100 p-2 flex flex-col items-center">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Semi-logarithmic grain size distribution curve">
          {/* IS 1498 vertical fraction dividers */}
          {[0.075, 0.425, 2.0].map((d) => (
            <line key={`div-${d}`} x1={x(d)} y1={padT} x2={x(d)} y2={H - padB} stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
          ))}
          {/* X Ticks */}
          {[0.075, 0.1, 0.25, 0.425, 0.5, 1.0, 2.0, 4.75].map((d) => (
            <text key={`xt-${d}`} x={x(d)} y={H - padB + 14} textAnchor="middle" className="fill-slate-600 text-[8.5px] font-mono">
              {d}
            </text>
          ))}
          {/* Y Grid */}
          {[0, 10, 30, 50, 60, 80, 100].map((pct) => (
            <g key={`yp-${pct}`}>
              <line x1={padL} y1={y(pct)} x2={W - padR} y2={y(pct)} stroke={pct === 10 || pct === 30 || pct === 60 ? '#93C5FD' : '#E2E8F0'} strokeDasharray={pct === 10 || pct === 30 || pct === 60 ? '3 3' : undefined} strokeWidth="0.9" />
              <text x={padL - 6} y={y(pct) + 3} textAnchor="end" className="fill-slate-600 text-[9px] font-mono">{pct}</text>
            </g>
          ))}
          {/* Axes */}
          <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#0F172A" strokeWidth="1.5" />
          <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#0F172A" strokeWidth="1.5" />

          {/* Curve */}
          <polyline points={curvePts} fill="none" stroke="#1D4ED8" strokeWidth="2.4" />
          {sorted.map((r) => (
            <circle key={r.sizeMm} cx={x(r.sizeMm)} cy={y(r.percentPassing)} r="4" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2" />
          ))}

          {/* D10, D30, D60 Markers */}
          {[
            { d: data.d10, p: 10, lbl: 'D10', color: '#DC2626' },
            { d: data.d30, p: 30, lbl: 'D30', color: '#059669' },
            { d: data.d60, p: 60, lbl: 'D60', color: '#7C3AED' },
          ].map((m) => (
            <g key={m.lbl}>
              <line x1={x(m.d)} y1={y(m.p)} x2={x(m.d)} y2={H - padB} stroke={m.color} strokeWidth="1.3" strokeDasharray="3 2" />
              <circle cx={x(m.d)} cy={y(m.p)} r="4.5" fill={m.color} />
              <text x={x(m.d)} y={y(m.p) - 7} textAnchor="middle" fill={m.color} className="text-[9px] font-bold font-mono">
                {m.lbl}
              </text>
            </g>
          ))}

          {/* Zone headers */}
          <text x={(x(0.05) + x(0.075)) / 2} y={padT + 10} textAnchor="middle" className="fill-slate-400 text-[7.5px] font-semibold">Fines</text>
          <text x={(x(0.075) + x(0.425)) / 2} y={padT + 10} textAnchor="middle" className="fill-slate-400 text-[8px] font-semibold">Fine Sand</text>
          <text x={(x(0.425) + x(2.0)) / 2} y={padT + 10} textAnchor="middle" className="fill-slate-400 text-[8px] font-semibold">Medium Sand</text>
          <text x={(x(2.0) + x(4.75)) / 2} y={padT + 10} textAnchor="middle" className="fill-slate-400 text-[8px] font-semibold">Coarse</text>

          <text x={(padL + W - padR) / 2} y={H - 6} textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold">
            Particle Diameter (mm) — Log Scale
          </text>
          <text x={12} y={(padT + H - padB) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(padT + H - padB) / 2})`} className="fill-slate-700 text-[10px] font-semibold">
            % Finer (Passing)
          </text>
        </svg>
      </div>

      {/* Sieve Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-xs text-left font-mono tabular-nums border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-sans font-semibold">
            <tr>
              <th className="py-1.5 px-3">IS Sieve</th>
              <th className="py-1.5 px-2 text-right">Retained (g)</th>
              <th className="py-1.5 px-2 text-right">% Retained</th>
              <th className="py-1.5 px-2 text-right">Cum. % Ret.</th>
              <th className="py-1.5 px-3 text-right text-blue-800">% Passing</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.rows.map((r) => (
              <tr key={r.sizeMm} className="hover:bg-slate-50">
                <td className="py-1.5 px-3 font-medium text-slate-900">{r.label}</td>
                <td className="py-1.5 px-2 text-right text-slate-700">{fmt(r.retainedG, 0)}</td>
                <td className="py-1.5 px-2 text-right text-slate-600">{fmt(r.percentRetained, 1)}%</td>
                <td className="py-1.5 px-2 text-right text-slate-600">{fmt(r.cumPercentRetained, 1)}%</td>
                <td className="py-1.5 px-3 text-right font-bold text-blue-800">{fmt(r.percentPassing, 1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── 7. COARSE CLASSIFICATION BAR (B-Q8(ii)) ─── */
function CoarseClassDiagram({ data }: { data: CoarseClassificationDiagramData }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 h-full flex flex-col justify-between gap-4 print-break-avoid print-flat">
      <div className="pb-2 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-900 font-display">
          IS 1498 Particle Fractions &amp; Gradation Checklist
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Result: <strong className="text-slate-900">{data.classification}</strong> · Cu = {data.cu} · Cc = {data.cc} · IP = {data.ip}%
        </p>
      </div>

      {/* Stacked Fraction Bar */}
      <div>
        <div className="h-10 rounded-lg overflow-hidden flex border border-slate-300 text-xs font-bold">
          {data.gravelPct > 0 && (
            <div style={{ width: `${data.gravelPct}%` }} className="bg-amber-700 text-amber-50 flex items-center justify-center truncate px-1">
              Gravel {data.gravelPct}%
            </div>
          )}
          {data.sandPct > 0 && (
            <div style={{ width: `${data.sandPct}%` }} className="bg-sky-600 text-white flex items-center justify-center truncate px-1">
              Sand {data.sandPct}%
            </div>
          )}
          {data.finesPct > 0 && (
            <div style={{ width: `${data.finesPct}%` }} className="bg-orange-500 text-white flex items-center justify-center truncate px-1">
              {data.finesPct >= 10 ? `Fines ${data.finesPct}%` : `${data.finesPct}%`}
            </div>
          )}
        </div>
        <div className="flex justify-between text-[11px] text-slate-500 mt-1.5 font-mono">
          <span>Gravel (&gt;4.75 mm): {data.gravelPct}%</span>
          <span>Sand (75µm–4.75 mm): {data.sandPct}%</span>
          <span>Fines (&lt;75µm): {data.finesPct}%</span>
        </div>
      </div>

      {/* Checklist Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {data.checks.map((c, i) => (
          <div key={i} className={`rounded-lg border px-3 py-2.5 flex items-center justify-between gap-2 text-xs ${c.pass ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-rose-50 border-rose-200 text-rose-950'}`}>
            <div className="flex items-center gap-2 font-medium">
              {c.pass ? <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" /> : <XCircle className="w-4 h-4 text-rose-700 shrink-0" />}
              <span>{c.label}</span>
            </div>
            <span className="font-mono font-bold">{c.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── COMPACT SIEVE TABLE (for 3D view pairing on C-Q2) ─── */
function SieveDataTable({ data }: { data: GrainSizeDiagramData }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-xs text-left font-mono tabular-nums border-collapse">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-sans font-semibold">
          <tr>
            <th className="py-1.5 px-3">IS Sieve</th>
            <th className="py-1.5 px-2 text-right">Retained (g)</th>
            <th className="py-1.5 px-2 text-right">% Retained</th>
            <th className="py-1.5 px-2 text-right">Cum. % Ret.</th>
            <th className="py-1.5 px-3 text-right text-blue-800">% Passing</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.rows.map((r) => (
            <tr key={r.sizeMm} className="hover:bg-slate-50">
              <td className="py-1.5 px-3 font-medium text-slate-900">{r.label}</td>
              <td className="py-1.5 px-2 text-right text-slate-700">{fmt(r.retainedG, 0)}</td>
              <td className="py-1.5 px-2 text-right text-slate-600">{fmt(r.percentRetained, 1)}%</td>
              <td className="py-1.5 px-2 text-right text-slate-600">{fmt(r.cumPercentRetained, 1)}%</td>
              <td className="py-1.5 px-3 text-right font-bold text-blue-800">{fmt(r.percentPassing, 1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── 2D DISPATCHER ─── */
function Diagram2D({ diagram }: { diagram: DiagramData }) {
  switch (diagram.kind) {
    case 'phase':
      return <PhaseDiagram data={diagram} />;
    case 'plasticity':
      return <PlasticityDiagram data={diagram} />;
    case 'cylinder':
      return <CylinderDiagram data={diagram} />;
    case 'borrow':
      return <BorrowDiagram data={diagram} />;
    case 'wax':
      return <WaxDiagram data={diagram} />;
    case 'proctor':
      return <ProctorDiagram data={diagram} />;
    case 'grain-size':
      return <GrainSizeDiagram data={diagram} />;
    case 'coarse-class':
      return <CoarseClassDiagram data={diagram} />;
  }
}

/* ─── DISPATCHER WITH 2D / 3D SWITCHER ─── */
export function ProblemDiagram({ diagram }: { diagram: DiagramData }) {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [webglBlocked, setWebglBlocked] = useState(false);

  const supports3D = canRender3D(diagram) && !webglBlocked;

  if (!supports3D) {
    return <Diagram2D diagram={diagram} />;
  }

  return (
    <div className="space-y-2.5 h-full flex flex-col">
      {/* Segmented View Switcher (screen only) */}
      <div className="no-print flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">
          Visual Mode
        </span>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('3d')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              viewMode === '3d'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            3D Model
          </button>
          <button
            type="button"
            onClick={() => setViewMode('2d')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              viewMode === '2d'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            2D Diagram
          </button>
        </div>
      </div>

      {/* Screen Content */}
      {viewMode === '3d' ? (
        <>
          <div className="no-print flex-1 flex flex-col gap-3">
            <SoilViewer3D
              diagram={diagram}
              onWebGLUnavailable={() => {
                setWebglBlocked(true);
                setViewMode('2d');
              }}
            />
            {diagram.kind === 'grain-size' && <SieveDataTable data={diagram} />}
          </div>
          {/* Always emit crisp 2D vector diagram when printing */}
          <div className="hidden print:block">
            <Diagram2D diagram={diagram} />
          </div>
        </>
      ) : (
        <div className="flex-1">
          <Diagram2D diagram={diagram} />
        </div>
      )}
    </div>
  );
}
