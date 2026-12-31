import type { ProblemId, ProblemParamsMap, SolvedProblem } from '../types/soil';
import {
  PROBLEM_CATALOG,
  classifyFineByIS1498,
  consistencyStateFromIL,
  fmt,
  fmtClean,
  frac,
  txt,
  v,
} from './problemCatalog';

function metaOf(id: ProblemId) {
  return PROBLEM_CATALOG.find((m) => m.id === id)!;
}

export function solvePartAB(id: ProblemId, p: ProblemParamsMap, gammaW: number): SolvedProblem {
  switch (id) {
    /* ───────────────────── PART A — Q3 ───────────────────── */
    case 'A-Q3': {
      const ratio = Math.max(0.05, p.ratio ?? 1); // Vv / Vs
      const Vtotal = Math.max(0.1, p.V ?? 1);
      const e = ratio;
      const n = e / (1 + e);
      const nPct = n * 100;
      const vs = Vtotal / (1 + e);
      const vv = Vtotal - vs;
      return {
        meta: metaOf(id),
        title: 'Void Ratio & Porosity when Vv = Vs',
        questionStatement:
          ratio === 1
            ? `In a given soil sample (V = ${fmtClean(Vtotal, 2)} m³), the volume of voids equals the volume of solids (Vv = Vs). Find the void ratio (e) and porosity (n).`
            : `In a given soil sample (V = ${fmtClean(Vtotal, 2)} m³), the volume of voids is ${fmtClean(ratio, 2)} times the volume of solids (Vv = ${fmtClean(ratio, 2)}·Vs). Find the void ratio (e) and porosity (n).`,
        customFields: [
          { key: 'ratio', label: 'Void-to-Solid Ratio (Vv / Vs)', step: 0.1, min: 0.1, max: 5, presets: [0.5, 1, 1.5] },
          { key: 'V', label: 'Reference Total Volume V', unit: 'm³', step: 0.5, min: 0.5, max: 20, presets: [1, 2, 5] },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: `Vv = ${fmtClean(ratio, 2)}·Vs`, theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: Void Ratio', subtitle: `e = ${fmt(e, 2)}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Porosity', subtitle: `n = ${fmt(nPct, 1)}%`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: '2 Results', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'V', symbolSub: 'v', name: 'Volume of Voids', colorKey: 'V', rawDisplay: `${fmtClean(ratio, 2)} × Vs`, convertedDisplay: `Vv / Vs = ${fmt(ratio, 2)}` },
          { id: 'g2', symbol: 'V', symbolSub: 's', name: 'Volume of Solids', colorKey: 'G', rawDisplay: 'Vs (reference)', convertedDisplay: 'Total V = Vs + Vv' },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'Void Ratio',
            heading: 'Calculate Void Ratio (e)',
            theme: 'blue',
            formulaTokens: [v('e', 'e'), txt('='), frac([v('V', 'V', 'v')], [v('V', 'G', 's')])],
            legend: [
              { symbol: 'e', name: 'Void ratio', unit: 'dimensionless', colorKey: 'e' },
              { symbol: 'V', symbolSub: 'v', name: 'Volume of voids', unit: 'm³', colorKey: 'V' },
              { symbol: 'V', symbolSub: 's', name: 'Volume of solids', unit: 'm³', colorKey: 'G' },
            ],
            calculationLines: [
              { label: 'Substitute Vv', tokens: [v('e', 'e'), txt('='), frac([v(`${fmtClean(ratio, 2)}·Vs`, 'V')], [v('Vs', 'G')]), txt('='), v(fmt(e, 2), 'e')] },
            ],
            answerLabel: 'Void Ratio, e',
            answerValue: fmt(e, 2),
            answerUnit: '(ratio)',
            toonTip: { mood: 'happy', title: 'Classic 2-Mark Gift!', message: 'When voids equal solids, e is exactly 1.00 — easy full marks!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Porosity',
            heading: 'Calculate Porosity (n)',
            theme: 'emerald',
            formulaTokens: [v('n', 'n'), txt('='), frac([v('e', 'e')], [txt('1 +'), v('e', 'e')]), txt('× 100%')],
            legend: [
              { symbol: 'n', name: 'Porosity', unit: '%', colorKey: 'n' },
              { symbol: 'e', name: 'Void ratio', unit: 'dimensionless', colorKey: 'e' },
            ],
            calculationLines: [
              { label: 'Substitute e', tokens: [v('n', 'n'), txt('='), frac([v(fmt(e, 2), 'e')], [txt(`1 + ${fmt(e, 2)}`)]), txt('='), frac([v(fmt(e, 2), 'e')], [txt(fmt(1 + e, 2))]), txt('='), v(fmt(n, 3), 'n')] },
              { label: 'As percentage', tokens: [v('n', 'n'), txt('='), v(`${fmt(nPct, 2)} %`, 'n')] },
            ],
            answerLabel: 'Porosity, n',
            answerValue: fmt(nPct, 2),
            answerUnit: '%',
            answerSubNote: `Decimal form: n = ${fmt(n, 3)}`,
            toonTip: { mood: 'tip', title: 'Check e > n!', message: `Always verify porosity (${fmt(n, 2)}) is smaller than void ratio (${fmt(e, 2)}) and strictly less than 100%!` },
          },
        ],
        finalSummary: [
          { label: 'Void Ratio (e)', value: fmt(e, 2), unit: 'ratio', theme: 'blue' },
          { label: 'Porosity (n)', value: fmt(nPct, 2), unit: '%', theme: 'emerald' },
        ],
        diagram: {
          kind: 'phase',
          title: `Equal-Volume Phase Block (V = ${fmtClean(Vtotal, 2)} m³)`,
          subtitle: `Vs = ${fmt(vs, 3)} m³ · Vv = ${fmt(vv, 3)} m³`,
          totalVolume: Vtotal,
          volumeUnit: 'm³',
          vs,
          vw: 0,
          va: vv,
          ws: 0,
          ww: 0,
          weightUnit: 'kN',
          totalWeight: 0,
          saturationPercent: 0,
          porosityPercent: nPct,
          voidRatio: e,
          note: `Total voids Vv = Va + Vw = ${fmt(vv, 3)} m³ shown as empty void space above Vs = ${fmt(vs, 3)} m³.`,
        },
        heroTip: {
          mood: 'tip',
          title: 'Core Identity',
          message: 'n = e / (1 + e) and e = n / (1 − n). When e = 1, voids occupy exactly half the total volume → n = 50%!',
        },
      };
    }

    /* ───────────────────── PART A — Q10 ───────────────────── */
    case 'A-Q10': {
      const w = p.w ?? 35;
      const wL = Math.max(1, p.wL ?? 65);
      const wP = Math.max(0, Math.min(wL - 0.1, p.wP ?? 25));
      const IP = wL - wP;
      const IL = (w - wP) / IP;
      const IC = 1 - IL;
      const state = consistencyStateFromIL(IL);
      const fineClass = classifyFineByIS1498(wL, IP);
      return {
        meta: metaOf(id),
        title: 'Liquidity Index (IL) & Soil Consistency',
        questionStatement: `A borrow pit soil has natural water content w = ${fmtClean(w)}%, liquid limit wL = ${fmtClean(wL)}%, and plastic limit wP = ${fmtClean(wP)}%. Determine the Liquidity Index (IL) and comment on its consistency.`,
        customFields: [
          { key: 'w', label: 'Natural Water Content w', unit: '%', step: 1, min: 0, max: 120 },
          { key: 'wL', label: 'Liquid Limit wL', unit: '%', step: 1, min: 10, max: 150 },
          { key: 'wP', label: 'Plastic Limit wP', unit: '%', step: 1, min: 0, max: 100 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'w, wL, wP', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: IP', subtitle: `IP = ${fmtClean(IP)}%`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: IL', subtitle: `IL = ${fmt(IL, 2)}`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: State', subtitle: state.split(' ')[0], theme: 'purple', stepIndex: 3 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: 'IL & State', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'w', name: 'Natural Water Content', colorKey: 'w', rawDisplay: `${fmtClean(w)} %`, convertedDisplay: fmt(w / 100, 3) },
          { id: 'g2', symbol: 'w', symbolSub: 'L', name: 'Liquid Limit', colorKey: 'gamma', rawDisplay: `${fmtClean(wL)} %`, convertedDisplay: fmt(wL / 100, 3) },
          { id: 'g3', symbol: 'w', symbolSub: 'P', name: 'Plastic Limit', colorKey: 'G', rawDisplay: `${fmtClean(wP)} %`, convertedDisplay: fmt(wP / 100, 3) },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'Plasticity Index',
            heading: 'Compute Plasticity Index (IP)',
            theme: 'blue',
            formulaTokens: [v('I', 'IP', 'P'), txt('='), v('w', 'gamma', 'L'), txt('−'), v('w', 'G', 'P')],
            legend: [
              { symbol: 'I', symbolSub: 'P', name: 'Plasticity index', unit: '%', colorKey: 'IP' },
              { symbol: 'w', symbolSub: 'L', name: 'Liquid limit', unit: '%', colorKey: 'gamma' },
              { symbol: 'w', symbolSub: 'P', name: 'Plastic limit', unit: '%', colorKey: 'G' },
            ],
            calculationLines: [
              { label: 'Subtract limits', tokens: [v('I', 'IP', 'P'), txt('='), v(`${fmtClean(wL)}%`, 'gamma'), txt('−'), v(`${fmtClean(wP)}%`, 'G'), txt('='), v(`${fmtClean(IP)}%`, 'IP')] },
            ],
            answerLabel: 'Plasticity Index, IP',
            answerValue: fmtClean(IP),
            answerUnit: '%',
            toonTip: { mood: 'tip', title: 'Consistent Units', message: 'Since all limits are percentages, you can keep them in % — the % cancels cleanly in IL!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Liquidity Index',
            heading: 'Calculate Liquidity Index (IL)',
            theme: 'emerald',
            formulaTokens: [v('I', 'IL', 'L'), txt('='), frac([v('w', 'w'), txt('−'), v('w', 'G', 'P')], [v('I', 'IP', 'P')])],
            legend: [
              { symbol: 'I', symbolSub: 'L', name: 'Liquidity index', unit: 'dimensionless', colorKey: 'IL' },
              { symbol: 'w', name: 'Natural water content', unit: '%', colorKey: 'w' },
              { symbol: 'w', symbolSub: 'P', name: 'Plastic limit', unit: '%', colorKey: 'G' },
              { symbol: 'I', symbolSub: 'P', name: 'Plasticity index', unit: '%', colorKey: 'IP' },
            ],
            calculationLines: [
              { label: 'Substitute', tokens: [v('I', 'IL', 'L'), txt('='), frac([v(`${fmtClean(w)}`, 'w'), txt('−'), v(`${fmtClean(wP)}`, 'G')], [v(`${fmtClean(IP)}`, 'IP')]), txt('='), frac([txt(fmtClean(w - wP))], [v(fmtClean(IP), 'IP')]), txt('='), v(fmt(IL, 2), 'IL')] },
            ],
            answerLabel: 'Liquidity Index, IL',
            answerValue: fmt(IL, 2),
            answerUnit: `(${fmt(IL * 100, 1)}%)`,
            answerSubNote: `Consistency Index IC = 1 − IL = ${fmt(IC, 2)}`,
            toonTip: { mood: 'calc', title: 'IL + IC = 1 Always!', message: `Quick check: IL (${fmt(IL, 2)}) + IC (${fmt(IC, 2)}) = 1.00. Works every single time!` },
          },
          {
            id: 'step-3',
            partLabel: 'Step 3',
            shortTitle: 'Consistency State',
            heading: 'Consistency Comment & IS 1498 Chart Check',
            theme: 'purple',
            formulaTokens: [txt('0 <'), v('I', 'IL', 'L'), txt('< 1  ⇒  Plastic State')],
            legend: [
              { symbol: 'I', symbolSub: 'L', name: 'Liquidity index range', unit: '—', colorKey: 'IL' },
            ],
            calculationLines: [
              { label: 'Interpret IL', tokens: [v(`IL = ${fmt(IL, 2)}`, 'IL'), txt(`→ ${state}`)] },
              { label: 'IS 1498 chart', tokens: [txt(`A-line IP = 0.73(${fmtClean(wL)} − 20) = ${fmt(fineClass.aLineIP, 2)}% →`), v(fineClass.symbol, 'IP')] },
            ],
            answerLabel: 'Soil Consistency',
            answerValue: state.replace(' state', ''),
            answerUnit: `(${fineClass.symbol})`,
            toonTip: { mood: 'happy', title: 'Visual Check', message: 'Check the Atterberg bar above — w sits 25% of the way from Plastic Limit to Liquid Limit!' },
          },
        ],
        finalSummary: [
          { label: 'Plasticity Index (IP)', value: fmtClean(IP), unit: '%', theme: 'blue' },
          { label: 'Liquidity Index (IL)', value: fmt(IL, 2), unit: `${fmt(IL * 100, 0)}%`, theme: 'emerald' },
          { label: 'Consistency Index (IC)', value: fmt(IC, 2), unit: `${fmt(IC * 100, 0)}%`, theme: 'purple' },
          { label: 'State / Symbol', value: fineClass.symbol, unit: state.split(' ')[0], theme: 'orange' },
        ],
        diagram: {
          kind: 'plasticity',
          mode: 'dual',
          consistencyBar: { wL, wP, w, IL, stateText: state },
          points: [{ label: 'Soil', wL, wP, w, IP, symbol: fineClass.symbol, color: '#7C3AED' }],
          summaryNote: `At w = ${fmtClean(w)}%, soil lies ${fmt(Math.max(0, Math.min(100, IL * 100)), 0)}% between wP and wL → ${state}.`,
        },
        heroTip: {
          mood: 'tip',
          title: 'Memory Hook',
          message: 'IL measures how close natural soil is to becoming LIQUID: IL ≤ 0 is stiff/solid, 0–1 is plastic, IL ≥ 1 flows like liquid!',
        },
      };
    }

    /* ───────────────────── PART A — Q11 ───────────────────── */
    case 'A-Q11': {
      const gamma = Math.max(1, p.gamma ?? 19.62);
      const wPct = Math.max(0, p.w ?? 15);
      const w = wPct / 100;
      const G = Math.max(0.5, p.G ?? 2.65);
      const gammaD = gamma / (1 + w);
      const e = (G * gammaW) / gammaD - 1;
      const Sr = e > 0 ? (w * G) / e : 0;
      const ac = 1 - Sr;
      const n = e > 0 ? e / (1 + e) : 0;
      const vs = 1 / (1 + Math.max(0.01, e));
      const vw = Sr * (1 - vs);
      const va = Math.max(0, 1 - vs - vw);
      return {
        meta: metaOf(id),
        title: 'Dry Unit Weight, Saturation & Air Content',
        questionStatement: `A compacted soil has bulk unit weight γ = ${fmt(gamma, 2)} kN/m³, water content w = ${fmtClean(wPct)}%, and specific gravity G = ${fmt(G, 2)}. Calculate dry unit weight (γd), degree of saturation (Sr), and air content (ac).`,
        customFields: [
          { key: 'gamma', label: 'Bulk Unit Weight γ', unit: 'kN/m³', step: 0.1, min: 8, max: 28 },
          { key: 'w', label: 'Water Content w', unit: '%', step: 1, min: 0, max: 80 },
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'γ, w, G, γw', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: γd', subtitle: `${fmt(gammaD, 2)} kN/m³`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Void Ratio', subtitle: `e = ${fmt(e, 3)}`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: Sr & ac', subtitle: `${fmt(Sr * 100, 1)}% / ${fmt(ac * 100, 1)}%`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: '3 Results', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'γ', name: 'Bulk Unit Weight', colorKey: 'gamma', rawDisplay: `${fmt(gamma, 2)} kN/m³` },
          { id: 'g2', symbol: 'w', name: 'Water Content', colorKey: 'w', rawDisplay: `${fmtClean(wPct)} %`, convertedDisplay: fmt(w, 3), conversionNote: 'Converted % to decimal' },
          { id: 'g3', symbol: 'G', name: 'Specific Gravity of Solids', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g4', symbol: 'γ', symbolSub: 'w', name: 'Unit Weight of Water', colorKey: 'gammaW', rawDisplay: `${fmt(gammaW, 2)} kN/m³`, isConstant: true },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'Dry Unit Weight',
            heading: 'Calculate Dry Unit Weight (γd)',
            theme: 'blue',
            formulaTokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v('γ', 'gamma')], [txt('1 +'), v('w', 'w')])],
            legend: [
              { symbol: 'γ', symbolSub: 'd', name: 'Dry unit weight', unit: 'kN/m³', colorKey: 'gammaD' },
              { symbol: 'γ', name: 'Bulk unit weight', unit: 'kN/m³', colorKey: 'gamma' },
              { symbol: 'w', name: 'Water content (decimal)', unit: '—', colorKey: 'w' },
            ],
            calculationLines: [
              { label: 'Substitute', tokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v(fmt(gamma, 2), 'gamma')], [txt('1 +'), v(fmt(w, 2), 'w')]), txt('='), v(`${fmt(gammaD, 2)} kN/m³`, 'gammaD')] },
            ],
            answerLabel: 'Dry Unit Weight, γd',
            answerValue: fmt(gammaD, 2),
            answerUnit: 'kN/m³',
            toonTip: { mood: 'tip', title: 'Notice 19.62!', message: '19.62 is exactly 2 × 9.81 — common in Anna University exams so ρ = 2.0 g/cc!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Void Ratio',
            heading: 'Find Intermediate Void Ratio (e)',
            theme: 'emerald',
            formulaTokens: [v('e', 'e'), txt('='), frac([v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [v('γ', 'gammaD', 'd')]), txt('− 1')],
            legend: [
              { symbol: 'e', name: 'Void ratio', unit: 'dimensionless', colorKey: 'e' },
              { symbol: 'G', name: 'Specific gravity', unit: '—', colorKey: 'G' },
              { symbol: 'γ', symbolSub: 'w', name: 'Unit weight of water', unit: 'kN/m³', colorKey: 'gammaW' },
              { symbol: 'γ', symbolSub: 'd', name: 'Dry unit weight', unit: 'kN/m³', colorKey: 'gammaD' },
            ],
            calculationLines: [
              { label: 'Substitute', tokens: [v('e', 'e'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [v(fmt(gammaD, 2), 'gammaD')]), txt('− 1 ='), v(fmt(e, 4), 'e')] },
            ],
            answerLabel: 'Void Ratio, e',
            answerValue: fmt(e, 3),
            answerUnit: '(ratio)',
            toonTip: { mood: 'calc', title: 'Keep 4 Decimals!', message: 'Use e = 4 decimals inside the next step for Sr so your final % stays super accurate.' },
          },
          {
            id: 'step-3',
            partLabel: 'Step 3',
            shortTitle: 'Sr & ac',
            heading: 'Calculate Degree of Saturation (Sr) & Air Content (ac)',
            theme: 'purple',
            formulaTokens: [v('S', 'S', 'r'), txt('='), frac([v('w', 'w'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('× 100%   ,   '), v('a', 'ac', 'c'), txt('= 1 −'), v('S', 'S', 'r')],
            legend: [
              { symbol: 'S', symbolSub: 'r', name: 'Degree of saturation', unit: '%', colorKey: 'S' },
              { symbol: 'a', symbolSub: 'c', name: 'Air content', unit: '%', colorKey: 'ac' },
              { symbol: 'w', name: 'Water content (decimal)', unit: '—', colorKey: 'w' },
              { symbol: 'G', name: 'Specific gravity', unit: '—', colorKey: 'G' },
              { symbol: 'e', name: 'Void ratio', unit: '—', colorKey: 'e' },
            ],
            calculationLines: [
              { label: 'Saturation Sr', tokens: [v('S', 'S', 'r'), txt('='), frac([v(fmt(w, 2), 'w'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 4), 'e')]), txt('='), v(fmt(Sr, 4), 'S'), txt('='), v(`${fmt(Sr * 100, 2)} %`, 'S')] },
              { label: 'Air content ac', tokens: [v('a', 'ac', 'c'), txt(`= 1 − ${fmt(Sr, 4)} =`), v(fmt(ac, 4), 'ac'), txt('='), v(`${fmt(ac * 100, 2)} %`, 'ac')] },
            ],
            answerLabel: 'Sr and Air Content (ac)',
            answerValue: `${fmt(Sr * 100, 1)}%`,
            answerUnit: `ac = ${fmt(ac * 100, 1)}%`,
            warningNote: Sr > 1 ? 'Note: Custom inputs exceed 100% saturation (Zero-Air-Voids limit).' : undefined,
            toonTip: { mood: 'happy', title: 'Sr + ac = 100%', message: `Check: ${fmt(Sr * 100, 2)}% + ${fmt(ac * 100, 2)}% = 100.00% of void volume!` },
          },
        ],
        finalSummary: [
          { label: 'Dry Unit Weight (γd)', value: fmt(gammaD, 2), unit: 'kN/m³', theme: 'blue' },
          { label: 'Degree of Saturation (Sr)', value: fmt(Sr * 100, 2), unit: '%', theme: 'purple' },
          { label: 'Air Content (ac)', value: fmt(ac * 100, 2), unit: '%', theme: 'orange' },
        ],
        diagram: {
          kind: 'phase',
          totalVolume: 1,
          volumeUnit: 'm³',
          vs,
          vw: Math.max(0, vw),
          va,
          ws: gammaD,
          ww: gamma - gammaD,
          weightUnit: 'kN',
          totalWeight: gamma,
          saturationPercent: Sr * 100,
          porosityPercent: n * 100,
          voidRatio: e,
        },
        heroTip: {
          mood: 'tip',
          title: 'Try the γw Toggle!',
          message: 'Switch γw between 9.81 and 10 kN/m³ in the bottom bar to see how e, Sr, and ac shift slightly!',
        },
      };
    }

    /* ───────────────────── PART A — Q18 ───────────────────── */
    case 'A-Q18': {
      const Md = Math.max(0.1, p.Md ?? 30);
      const Vd = Math.max(0.1, p.Vd ?? 15);
      const G = Math.max(0.5, p.G ?? 2.65);
      const rhoW = Math.max(0.5, p.rhoW ?? 1.0); // g/cc
      const rhoD = Md / Vd;
      const ws = (Vd * rhoW / Md - 1 / G) * 100;
      const vs = Md / (G * rhoW);
      const vv = Vd - vs;
      return {
        meta: metaOf(id),
        title: 'Shrinkage Limit (ws) from Dry Clay Pat',
        questionStatement: `A dry clay pat has mass Md = ${fmtClean(Md)} g, dry volume Vd = ${fmtClean(Vd)} cc, and specific gravity G = ${fmt(G, 2)}. Find its shrinkage limit (ws).`,
        customFields: [
          { key: 'Md', label: 'Dry Clay Mass Md', unit: 'g', step: 1, min: 5, max: 200 },
          { key: 'Vd', label: 'Dry Pat Volume Vd', unit: 'cc', step: 0.5, min: 2, max: 150 },
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
          { key: 'rhoW', label: 'Water Density ρw', unit: 'g/cc', step: 0.01, min: 0.9, max: 1.1, presets: [1.0, 0.998] },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'Md, Vd, G, ρw', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: Shrinkage Ratio', subtitle: `R = ${fmt(rhoD, 2)}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: ws', subtitle: `${fmt(ws, 2)}%`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: 'ws', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'M', symbolSub: 'd', name: 'Mass of Oven-Dry Clay Pat', colorKey: 'W', rawDisplay: `${fmtClean(Md)} g` },
          { id: 'g2', symbol: 'V', symbolSub: 'd', name: 'Volume of Oven-Dry Clay Pat', colorKey: 'V', rawDisplay: `${fmtClean(Vd)} cc (cm³)` },
          { id: 'g3', symbol: 'G', name: 'Specific Gravity of Solids', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g4', symbol: 'ρ', symbolSub: 'w', name: 'Density of Water (CGS)', colorKey: 'gammaW', rawDisplay: '1.00 g/cc', isConstant: true },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'Shrinkage Ratio',
            heading: 'Calculate Dry Density / Shrinkage Ratio (R)',
            theme: 'blue',
            formulaTokens: [v('R', 'rho'), txt('='), frac([v('M', 'W', 'd')], [v('V', 'V', 'd'), txt('·'), v('ρ', 'gammaW', 'w')])],
            legend: [
              { symbol: 'R', name: 'Shrinkage ratio (equals ρd in g/cc)', unit: '—', colorKey: 'rho' },
              { symbol: 'M', symbolSub: 'd', name: 'Dry soil mass', unit: 'g', colorKey: 'W' },
              { symbol: 'V', symbolSub: 'd', name: 'Dry pat volume', unit: 'cc', colorKey: 'V' },
              { symbol: 'ρ', symbolSub: 'w', name: 'Water density', unit: 'g/cc', colorKey: 'gammaW' },
            ],
            calculationLines: [
              { label: 'Substitute', tokens: [v('R', 'rho'), txt('='), frac([v(fmtClean(Md), 'W')], [v(fmtClean(Vd), 'V'), txt('×'), v('1', 'gammaW')]), txt('='), v(fmt(rhoD, 3), 'rho')] },
            ],
            answerLabel: 'Shrinkage Ratio, R',
            answerValue: fmt(rhoD, 2),
            answerUnit: `(ρd = ${fmt(rhoD, 2)} g/cc)`,
            toonTip: { mood: 'tip', title: 'Stay in CGS (g & cc)!', message: 'When mass is in grams and volume is in cc, just use ρw = 1.00 g/cc — zero unit conversion hassle!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Shrinkage Limit',
            heading: 'Calculate Shrinkage Limit (ws)',
            theme: 'emerald',
            formulaTokens: [v('w', 'w', 's'), txt('='), txt('('), frac([txt('1')], [v('R', 'rho')]), txt('−'), frac([txt('1')], [v('G', 'G')]), txt(') × 100%')],
            formulaNote: 'Equivalently, ws = [(Vd·ρw / Md) − (1 / G)] × 100%.',
            legend: [
              { symbol: 'w', symbolSub: 's', name: 'Shrinkage limit', unit: '%', colorKey: 'w' },
              { symbol: 'R', name: 'Shrinkage ratio', unit: '—', colorKey: 'rho' },
              { symbol: 'G', name: 'Specific gravity', unit: '—', colorKey: 'G' },
            ],
            calculationLines: [
              { label: 'Substitute', tokens: [v('w', 'w', 's'), txt('= ('), frac([txt('1')], [v(fmt(rhoD, 3), 'rho')]), txt('−'), frac([txt('1')], [v(fmt(G, 2), 'G')]), txt(') × 100%')] },
              { label: 'Evaluate', tokens: [v('w', 'w', 's'), txt(`= (${fmt(1 / rhoD, 4)} − ${fmt(1 / G, 4)}) × 100% =`), v(`${fmt(ws, 2)} %`, 'w')] },
            ],
            answerLabel: 'Shrinkage Limit, ws',
            answerValue: fmt(ws, 2),
            answerUnit: '%',
            warningNote: ws < 0 ? 'Negative shrinkage limit — increase Vd or reduce Md in Custom Values.' : undefined,
            toonTip: { mood: 'happy', title: 'Physical Meaning', message: `At ws = ${fmt(ws, 2)}%, the soil voids (${fmt(vv, 2)} cc) are JUST full of water (Sr = 100%) with no volume shrinkage left!` },
          },
        ],
        finalSummary: [
          { label: 'Shrinkage Ratio (R)', value: fmt(rhoD, 2), unit: 'ratio', theme: 'blue' },
          { label: 'Shrinkage Limit (ws)', value: fmt(ws, 2), unit: '%', theme: 'emerald' },
        ],
        diagram: {
          kind: 'phase',
          title: 'Dry Clay Pat at Shrinkage Limit (Sr = 100%)',
          subtitle: `Md = ${fmtClean(Md)} g · Vd = ${fmtClean(Vd)} cc`,
          totalVolume: Vd,
          volumeUnit: 'cc',
          vs: Math.max(0.1, vs),
          vw: Math.max(0, vv),
          va: 0,
          ws: Md,
          ww: Math.max(0, vv * rhoW),
          weightUnit: 'g',
          totalWeight: Md + Math.max(0, vv),
          saturationPercent: 100,
          porosityPercent: (Math.max(0, vv) / Vd) * 100,
          voidRatio: Math.max(0, vv) / Math.max(0.1, vs),
          note: `At the shrinkage limit, all ${fmt(Math.max(0, vv), 2)} cc of voids hold water just at full saturation (Ww = ${fmt(Math.max(0, vv), 2)} g).`,
        },
        heroTip: {
          mood: 'tip',
          title: 'CGS Shortcut',
          message: 'ws = (Vd/Md − 1/G) × 100% works straight in g and cc because ρw = 1 g/cc!',
        },
      };
    }

    /* ───────────────────── PART A — Q20 ───────────────────── */
    case 'A-Q20': {
      const wLA = p.wLA ?? 44, wPA = p.wPA ?? 29, wA = p.wA ?? 30;
      const wLB = p.wLB ?? 55, wPB = p.wPB ?? 35, wB = p.wB ?? 50;
      const IPA = wLA - wPA, IPB = wLB - wPB;
      const cA = classifyFineByIS1498(wLA, IPA);
      const cB = classifyFineByIS1498(wLB, IPB);
      const ILA = (wA - wPA) / Math.max(0.1, IPA);
      const ILB = (wB - wPB) / Math.max(0.1, IPB);
      const CcA = 0.009 * (wLA - 10);
      const CcB = 0.009 * (wLB - 10);
      const larger = CcB >= CcA ? 'Clay B' : 'Clay A';
      return {
        meta: metaOf(id),
        title: 'Compare Clay A vs. Clay B: IS 1498 & Settlement',
        questionStatement: `Compare Clay A (wL = ${fmtClean(wLA)}%, wP = ${fmtClean(wPA)}%, w = ${fmtClean(wA)}%) and Clay B (wL = ${fmtClean(wLB)}%, wP = ${fmtClean(wPB)}%, w = ${fmtClean(wB)}%). Classify both per IS 1498 and determine which experiences larger settlement under identical loads.`,
        customFields: [
          { key: 'wLA', label: 'Clay A: wL', unit: '%', step: 1, min: 15, max: 120 },
          { key: 'wPA', label: 'Clay A: wP', unit: '%', step: 1, min: 5, max: 90 },
          { key: 'wA', label: 'Clay A: w', unit: '%', step: 1, min: 5, max: 120 },
          { key: 'wLB', label: 'Clay B: wL', unit: '%', step: 1, min: 15, max: 120 },
          { key: 'wPB', label: 'Clay B: wP', unit: '%', step: 1, min: 5, max: 90 },
          { key: 'wB', label: 'Clay B: w', unit: '%', step: 1, min: 5, max: 120 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'Clay A & B', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: IP & A-Line', subtitle: `${cA.symbol} vs ${cB.symbol}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: IL & State', subtitle: `${fmt(ILA, 2)} vs ${fmt(ILB, 2)}`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: Settlement', subtitle: larger, theme: 'purple', stepIndex: 3 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: 'Comparison', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'A', name: 'Clay A (wL, wP, w)', colorKey: 'gamma', rawDisplay: `wL=${wLA}%, wP=${wPA}%, w=${wA}%` },
          { id: 'g2', symbol: 'B', name: 'Clay B (wL, wP, w)', colorKey: 'IP', rawDisplay: `wL=${wLB}%, wP=${wPB}%, w=${wB}%` },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'IS 1498 Classification',
            heading: 'Compute IP & Check Against A-Line (IS 1498)',
            theme: 'blue',
            formulaTokens: [v('I', 'IP', 'P'), txt('='), v('w', 'gamma', 'L'), txt('−'), v('w', 'G', 'P'), txt('   ,   '), v('I', 'S', 'P,A-line'), txt('= 0.73('), v('w', 'gamma', 'L'), txt('− 20)')],
            legend: [
              { symbol: 'I', symbolSub: 'P', name: 'Plasticity index', unit: '%', colorKey: 'IP' },
              { symbol: 'I', symbolSub: 'P,A-line', name: 'A-line boundary', unit: '%', colorKey: 'S' },
            ],
            calculationLines: [
              { label: 'Clay A', tokens: [txt(`IP = ${wLA}−${wPA} =`), v(`${IPA}%`, 'IP'), txt(`; A-line = 0.73(${wLA}−20) = ${fmt(cA.aLineIP, 2)}% →`), v(cA.symbol, 'gamma')] },
              { label: 'Clay B', tokens: [txt(`IP = ${wLB}−${wPB} =`), v(`${IPB}%`, 'IP'), txt(`; A-line = 0.73(${wLB}−20) = ${fmt(cB.aLineIP, 2)}% →`), v(cB.symbol, 'IP')] },
            ],
            answerLabel: 'IS 1498 Symbols',
            answerValue: `${cA.symbol} vs ${cB.symbol}`,
            answerUnit: 'Clay A / Clay B',
            answerSubNote: `Both plot ${cA.aboveALine ? 'above' : 'below'} / ${cB.aboveALine ? 'above' : 'below'} the A-line.`,
            toonTip: { mood: 'tip', title: 'Watch the A-Line!', message: 'Even though the prompt says "Clay A & B", strictly checking IP vs 0.73(wL−20) shows both plot BELOW the A-line (MI & MH)!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Liquidity Index',
            heading: 'Compare Liquidity Index (IL)',
            theme: 'emerald',
            formulaTokens: [v('I', 'IL', 'L'), txt('='), frac([v('w', 'w'), txt('−'), v('w', 'G', 'P')], [v('I', 'IP', 'P')])],
            legend: [{ symbol: 'I', symbolSub: 'L', name: 'Liquidity index', unit: '—', colorKey: 'IL' }],
            calculationLines: [
              { label: 'Clay A', tokens: [v('I', 'IL', 'L,A'), txt('='), frac([txt(`${wA} − ${wPA}`)], [txt(`${IPA}`)]), txt('='), v(fmt(ILA, 3), 'IL'), txt(`(${consistencyStateFromIL(ILA)})`)] },
              { label: 'Clay B', tokens: [v('I', 'IL', 'L,B'), txt('='), frac([txt(`${wB} − ${wPB}`)], [txt(`${IPB}`)]), txt('='), v(fmt(ILB, 3), 'IL'), txt(`(${consistencyStateFromIL(ILB)})`)] },
            ],
            answerLabel: 'Softer In-Situ Soil',
            answerValue: ILB >= ILA ? 'Clay B' : 'Clay A',
            answerUnit: `IL = ${fmt(Math.max(ILA, ILB), 2)}`,
            toonTip: { mood: 'calc', title: 'Closer to Liquid Limit', message: `${larger} has a much higher natural moisture ratio relative to its plastic range — meaning softer and more compressible!` },
          },
          {
            id: 'step-3',
            partLabel: 'Step 3',
            shortTitle: 'Settlement Check',
            heading: 'Determine Larger Settlement (Terzaghi Cc Estimate)',
            theme: 'purple',
            formulaTokens: [v('C', 'Cu', 'c'), txt('≈ 0.009 ('), v('w', 'gamma', 'L'), txt('− 10)')],
            legend: [{ symbol: 'C', symbolSub: 'c', name: 'Compression index (remolded clay)', unit: '—', colorKey: 'Cu' }],
            calculationLines: [
              { label: 'Clay A', tokens: [v('C', 'Cu', 'c,A'), txt(`= 0.009(${wLA} − 10) =`), v(fmt(CcA, 3), 'Cu')] },
              { label: 'Clay B', tokens: [v('C', 'Cu', 'c,B'), txt(`= 0.009(${wLB} − 10) =`), v(fmt(CcB, 3), 'Cu')] },
            ],
            answerLabel: 'Larger Settlement Under Identical Load',
            answerValue: larger,
            answerUnit: `Higher wL & IL`,
            answerSubNote: `Cc ratio = ${fmt(Math.max(CcA, CcB) / Math.min(CcA, CcB), 2)}×`,
            toonTip: { mood: 'happy', title: 'Exam-Winning Conclusion', message: `Higher liquid limit (wL = ${Math.max(wLA, wLB)}%) + higher IL (${fmt(Math.max(ILA, ILB), 2)}) both point to ${larger}!` },
          },
        ],
        finalSummary: [
          { label: 'Clay A Symbol', value: cA.symbol, unit: `IL=${fmt(ILA, 2)}`, theme: 'blue' },
          { label: 'Clay B Symbol', value: cB.symbol, unit: `IL=${fmt(ILB, 2)}`, theme: 'emerald' },
          { label: 'Larger Settlement', value: larger, unit: `Cc=${fmt(Math.max(CcA, CcB), 3)}`, theme: 'purple' },
        ],
        diagram: {
          kind: 'plasticity',
          mode: 'chart',
          points: [
            { label: 'Clay A', wL: wLA, wP: wPA, w: wA, IP: IPA, symbol: cA.symbol, color: '#1D4ED8' },
            { label: 'Clay B', wL: wLB, wP: wPB, w: wB, IP: IPB, symbol: cB.symbol, color: '#7C3AED' },
          ],
          summaryNote: `${larger} plots further right (higher compressibility) and closer to its liquid limit.`,
        },
        heroTip: {
          mood: 'tip',
          title: 'IS 1498 Zones',
          message: 'Low: wL < 35% (L) · Intermediate: 35–50% (I) · High: wL ≥ 50% (H). Above A-line = Clay (C), Below = Silt (M).',
        },
      };
    }

    /* ───────────────────── PART B — Q2(ii) ───────────────────── */
    case 'B-Q2(ii)': {
      const dMm = Math.max(5, p.dMm ?? 50);
      const hMm = Math.max(10, p.hMm ?? 100);
      const wPct = Math.max(0, p.w ?? 15);
      const naPct = Math.max(0, Math.min(80, p.na ?? 20));
      const G = Math.max(0.5, p.G ?? 2.69);
      const w = wPct / 100;
      const na = naPct / 100;
      const dM = dMm / 1000, hM = hMm / 1000;
      const Vm3 = (Math.PI / 4) * dM * dM * hM;
      const Vcc = Vm3 * 1e6;
      const gammaD = ((1 - na) * G * gammaW) / (1 + w * G);
      const WsKN = gammaD * Vm3;
      const WsN = WsKN * 1000;
      const WsG = (WsN / gammaW) * 1000; // actually WsKN / (gammaW/1000) -> Mass = W / g
      const MsG = (gammaD / gammaW) * Vcc / (1) ; // Wait: rho_d (g/cc) = gammaD/gammaW, so Ms(g) = rho_d * Vcc!
      const MwG = w * MsG;
      const WwN = w * WsN;
      const vsCc = MsG / G;
      const vwCc = MwG;
      const vaCc = Vcc - vsCc - vwCc;
      void WsG;
      return {
        meta: metaOf(id),
        title: 'Cylindrical Specimen Preparation (Dry Soil & Water)',
        questionStatement: `A compacted cylindrical specimen of diameter ∅${fmtClean(dMm)} mm and height ${fmtClean(hMm)} mm is to be prepared from dry soil at water content w = ${fmtClean(wPct)}%, percentage air voids na = ${fmtClean(naPct)}%, and specific gravity G = ${fmt(G, 2)}. Calculate the weight of dry soil and water required.`,
        customFields: [
          { key: 'dMm', label: 'Diameter ∅', unit: 'mm', step: 1, min: 20, max: 150 },
          { key: 'hMm', label: 'Height h', unit: 'mm', step: 1, min: 20, max: 300 },
          { key: 'w', label: 'Water Content w', unit: '%', step: 1, min: 0, max: 60 },
          { key: 'na', label: 'Percent Air Voids na', unit: '%', step: 1, min: 0, max: 60 },
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: '∅, h, w, na, G', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: Volume', subtitle: `${fmt(Vcc, 1)} cc`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Dry γd', subtitle: `${fmt(gammaD, 2)} kN/m³`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: Dry Soil', subtitle: `${fmt(MsG, 1)} g`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-4', targetSectionId: 'step-4', title: 'Step 4: Water', subtitle: `${fmt(MwG, 1)} g`, theme: 'orange', stepIndex: 4 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: 'Weights', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'd', name: 'Specimen Diameter', colorKey: 'V', rawDisplay: `${fmtClean(dMm)} mm`, convertedDisplay: `${fmt(dM, 3)} m` },
          { id: 'g2', symbol: 'h', name: 'Specimen Height', colorKey: 'V', rawDisplay: `${fmtClean(hMm)} mm`, convertedDisplay: `${fmt(hM, 3)} m` },
          { id: 'g3', symbol: 'w', name: 'Target Water Content', colorKey: 'w', rawDisplay: `${fmtClean(wPct)} %`, convertedDisplay: fmt(w, 2) },
          { id: 'g4', symbol: 'n', symbolSub: 'a', name: 'Percent Air Voids', colorKey: 'na', rawDisplay: `${fmtClean(naPct)} %`, convertedDisplay: fmt(na, 2) },
          { id: 'g5', symbol: 'G', name: 'Specific Gravity of Solids', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g6', symbol: 'γ', symbolSub: 'w', name: 'Unit Weight of Water', colorKey: 'gammaW', rawDisplay: `${fmt(gammaW, 2)} kN/m³`, isConstant: true },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'Cylinder Volume',
            heading: 'Calculate Specimen Volume (V)',
            theme: 'blue',
            formulaTokens: [v('V', 'V'), txt('='), frac([txt('π')], [txt('4')]), v('d', 'V', undefined, '2'), v('h', 'V')],
            legend: [
              { symbol: 'V', name: 'Volume of cylinder', unit: 'm³ / cc', colorKey: 'V' },
              { symbol: 'd', name: 'Diameter', unit: 'm', colorKey: 'V' },
              { symbol: 'h', name: 'Height', unit: 'm', colorKey: 'V' },
            ],
            calculationLines: [
              { label: 'Substitute (m)', tokens: [v('V', 'V'), txt('= 0.7854 ×'), v(`${fmt(dM, 3)}²`, 'V'), txt('×'), v(fmt(hM, 3), 'V'), txt('='), v(`${(Vm3 * 1e4).toFixed(4)}×10⁻⁴ m³`, 'V')] },
              { label: 'In cc', tokens: [v('V', 'V'), txt('='), v(`${fmt(Vcc, 2)} cc`, 'V')] },
            ],
            answerLabel: 'Specimen Volume, V',
            answerValue: fmt(Vcc, 2),
            answerUnit: 'cc',
            toonTip: { mood: 'tip', title: 'Watch mm → m!', message: '50 mm = 0.05 m (NOT 0.5 m). Squaring a 10× error creates a 100× error!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Target γd',
            heading: 'Calculate Required Dry Unit Weight (γd)',
            theme: 'emerald',
            formulaTokens: [v('γ', 'gammaD', 'd'), txt('='), frac([txt('(1 −'), v('n', 'na', 'a'), txt(') ·'), v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [txt('1 +'), v('w', 'w'), txt('·'), v('G', 'G')])],
            legend: [
              { symbol: 'γ', symbolSub: 'd', name: 'Dry unit weight', unit: 'kN/m³', colorKey: 'gammaD' },
              { symbol: 'n', symbolSub: 'a', name: 'Air voids fraction', unit: 'decimal', colorKey: 'na' },
            ],
            calculationLines: [
              { label: 'Substitute', tokens: [v('γ', 'gammaD', 'd'), txt('='), frac([txt(`(1 − ${fmt(na, 2)}) ×`), v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [txt('1 +'), v(fmt(w, 2), 'w'), txt('×'), v(fmt(G, 2), 'G')])] },
              { label: 'Simplify', tokens: [v('γ', 'gammaD', 'd'), txt('='), frac([txt(fmt((1 - na) * G * gammaW, 3))], [txt(fmt(1 + w * G, 4))]), txt('='), v(`${fmt(gammaD, 2)} kN/m³`, 'gammaD')] },
            ],
            answerLabel: 'Dry Unit Weight, γd',
            answerValue: fmt(gammaD, 2),
            answerUnit: 'kN/m³',
            toonTip: { mood: 'calc', title: 'Air-Voids Formula', message: 'When na is given directly, use γd = [(1−na)·G·γw] / (1+wG). Faster than finding e first!' },
          },
          {
            id: 'step-3',
            partLabel: 'Step 3',
            shortTitle: 'Weight of Dry Soil',
            heading: 'Calculate Weight / Mass of Dry Soil (Ws / Ms)',
            theme: 'purple',
            formulaTokens: [v('W', 'W', 's'), txt('='), v('γ', 'gammaD', 'd'), txt('·'), v('V', 'V')],
            legend: [
              { symbol: 'W', symbolSub: 's', name: 'Weight of dry soil', unit: 'N', colorKey: 'W' },
              { symbol: 'M', symbolSub: 's', name: 'Mass of dry soil', unit: 'g', colorKey: 'W' },
            ],
            calculationLines: [
              { label: 'Weight (N)', tokens: [v('W', 'W', 's'), txt('='), v(fmt(gammaD, 2), 'gammaD'), txt('×'), v(`${(Vm3 * 1e4).toFixed(4)}×10⁻⁴`, 'V'), txt('='), v(`${fmt(WsN, 3)} N`, 'W')] },
              { label: 'Mass (g)', tokens: [v('M', 'W', 's'), txt('='), v(`${fmt(MsG, 2)} g`, 'W')] },
            ],
            answerLabel: 'Dry Soil Required',
            answerValue: `${fmt(WsN, 3)} N`,
            answerUnit: `(${fmt(MsG, 1)} g)`,
            toonTip: { mood: 'tip', title: 'Lab Balance Check', message: `To pack this cylinder on a lab weighing scale, scoop out ${fmt(MsG, 1)} g of oven-dry soil!` },
          },
          {
            id: 'step-4',
            partLabel: 'Step 4',
            shortTitle: 'Weight of Water',
            heading: 'Calculate Weight / Mass of Water Required (Ww / Mw)',
            theme: 'orange',
            formulaTokens: [v('W', 'w', 'w'), txt('='), v('w', 'w'), txt('·'), v('W', 'W', 's')],
            legend: [
              { symbol: 'W', symbolSub: 'w', name: 'Weight of water', unit: 'N', colorKey: 'w' },
              { symbol: 'M', symbolSub: 'w', name: 'Mass (≈ volume in ml)', unit: 'g / ml', colorKey: 'w' },
            ],
            calculationLines: [
              { label: 'Weight (N)', tokens: [v('W', 'w', 'w'), txt('='), v(fmt(w, 2), 'w'), txt('×'), v(fmt(WsN, 3), 'W'), txt('='), v(`${fmt(WwN, 3)} N`, 'w')] },
              { label: 'Mass / Volume', tokens: [v('M', 'w', 'w'), txt('='), v(`${fmt(MwG, 2)} g (ml)`, 'w')] },
            ],
            answerLabel: 'Water Required',
            answerValue: `${fmt(WwN, 3)} N`,
            answerUnit: `(${fmt(MwG, 1)} ml)`,
            toonTip: { mood: 'happy', title: 'Phase Check!', message: `Vs (${fmt(vsCc, 1)}) + Vw (${fmt(vwCc, 1)}) + Va (${fmt(vaCc, 1)}) = ${fmt(vsCc + vwCc + vaCc, 1)} cc. Exact match!` },
          },
        ],
        finalSummary: [
          { label: 'Volume (V)', value: fmt(Vcc, 2), unit: 'cc', theme: 'blue' },
          { label: 'Dry Unit Weight (γd)', value: fmt(gammaD, 2), unit: 'kN/m³', theme: 'emerald' },
          { label: 'Dry Soil (Ws / Ms)', value: `${fmt(WsN, 2)} N`, unit: `${fmt(MsG, 1)} g`, theme: 'purple' },
          { label: 'Water (Ww / Mw)', value: `${fmt(WwN, 2)} N`, unit: `${fmt(MwG, 1)} ml`, theme: 'orange' },
        ],
        diagram: {
          kind: 'cylinder',
          diameterMm: dMm,
          heightMm: hMm,
          volumeCc: Vcc,
          wsN: WsN,
          wwN: WwN,
          wsG: MsG,
          wwG: MwG,
          wPercent: wPct,
          naPercent: naPct,
          gammaD,
          vsCc,
          vwCc,
          vaCc,
        },
        heroTip: {
          mood: 'tip',
          title: 'Key Formula',
          message: 'γd = [(1 − na)·G·γw] / (1 + wG). Always convert mm to m first: ∅50 mm = 0.05 m, h = 0.10 m!',
        },
      };
    }

    /* ───────────────────── PART B — Q3 ───────────────────── */
    case 'B-Q3': {
      const gamma = Math.max(1, p.gamma ?? 16.5);
      const w1Pct = Math.max(0, p.w1 ?? 11);
      const w2Pct = Math.max(0, p.w2 ?? 15);
      const G = Math.max(0.5, p.G ?? 2.7);
      const w1 = w1Pct / 100, w2 = w2Pct / 100;
      const gammaD = gamma / (1 + w1);
      const e = (G * gammaW) / gammaD - 1;
      const Sr1 = (w1 * G) / e;
      const Sr2 = (w2 * G) / e;
      const dWwKN = (w2 - w1) * gammaD;
      const dVwM3 = dWwKN / gammaW;
      const vs = 1 / (1 + e);
      const vv = 1 - vs;
      return {
        meta: metaOf(id),
        title: 'Earth Dam Moisture Addition (Constant Void Ratio)',
        questionStatement: `An earth dam soil has bulk unit weight γ = ${fmt(gamma, 1)} kN/m³ at water content w1 = ${fmtClean(w1Pct)}% and G = ${fmt(G, 2)}. If water content is increased to w2 = ${fmtClean(w2Pct)}% with no change in void ratio, compute the water added per m³ and the new degree of saturation (Sr).`,
        customFields: [
          { key: 'gamma', label: 'Initial Bulk γ', unit: 'kN/m³', step: 0.1, min: 10, max: 24 },
          { key: 'w1', label: 'Initial Water w1', unit: '%', step: 1, min: 0, max: 50 },
          { key: 'w2', label: 'Target Water w2', unit: '%', step: 1, min: 0, max: 60 },
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'γ, w1, w2, G', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: γd & e', subtitle: `e = ${fmt(e, 3)}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Water Added', subtitle: `${fmt(dVwM3 * 1000, 1)} L/m³`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: New Sr', subtitle: `${fmt(Sr2 * 100, 1)}%`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: '2 Results', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'γ', name: 'Initial Bulk Unit Weight', colorKey: 'gamma', rawDisplay: `${fmt(gamma, 1)} kN/m³` },
          { id: 'g2', symbol: 'w', symbolSub: '1', name: 'Initial Water Content', colorKey: 'w', rawDisplay: `${fmtClean(w1Pct)} %`, convertedDisplay: fmt(w1, 2) },
          { id: 'g3', symbol: 'w', symbolSub: '2', name: 'Target Water Content', colorKey: 'S', rawDisplay: `${fmtClean(w2Pct)} %`, convertedDisplay: fmt(w2, 2) },
          { id: 'g4', symbol: 'G', name: 'Specific Gravity', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g5', symbol: 'γ', symbolSub: 'w', name: 'Unit Weight of Water', colorKey: 'gammaW', rawDisplay: `${fmt(gammaW, 2)} kN/m³`, isConstant: true },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'γd & Void Ratio',
            heading: 'Compute Dry Unit Weight (γd) & Void Ratio (e)',
            theme: 'blue',
            formulaTokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v('γ', 'gamma')], [txt('1 +'), v('w', 'w', '1')]), txt('   ,   '), v('e', 'e'), txt('='), frac([v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [v('γ', 'gammaD', 'd')]), txt('− 1')],
            legend: [
              { symbol: 'γ', symbolSub: 'd', name: 'Constant dry unit weight', unit: 'kN/m³', colorKey: 'gammaD' },
              { symbol: 'e', name: 'Constant void ratio', unit: '—', colorKey: 'e' },
            ],
            calculationLines: [
              { label: 'Dry unit weight', tokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v(fmt(gamma, 1), 'gamma')], [txt(`1 + ${fmt(w1, 2)}`)]), txt('='), v(`${fmt(gammaD, 3)} kN/m³`, 'gammaD')] },
              { label: 'Void ratio', tokens: [v('e', 'e'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [v(fmt(gammaD, 3), 'gammaD')]), txt('− 1 ='), v(fmt(e, 4), 'e')] },
            ],
            answerLabel: 'Constant γd & e',
            answerValue: fmt(e, 3),
            answerUnit: `γd = ${fmt(gammaD, 2)} kN/m³`,
            toonTip: { mood: 'tip', title: 'Why Constant γd?', message: 'Because void ratio e does not change, the dry soil weight per m³ (Ws = γd) stays completely constant!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Water Added per m³',
            heading: 'Compute Water Added per m³ of Soil',
            theme: 'emerald',
            formulaTokens: [v('ΔW', 'w', 'w'), txt('= ('), v('w', 'S', '2'), txt('−'), v('w', 'w', '1'), txt(') ·'), v('γ', 'gammaD', 'd')],
            legend: [
              { symbol: 'ΔW', symbolSub: 'w', name: 'Added water weight per m³', unit: 'kN/m³', colorKey: 'w' },
              { symbol: 'ΔV', symbolSub: 'w', name: 'Added water volume per m³', unit: 'm³ / L', colorKey: 'V' },
            ],
            calculationLines: [
              { label: 'Weight per m³', tokens: [v('ΔW', 'w', 'w'), txt(`= (${fmt(w2, 2)} − ${fmt(w1, 2)}) ×`), v(fmt(gammaD, 3), 'gammaD'), txt('='), v(`${fmt(dWwKN, 4)} kN/m³`, 'w')] },
              { label: 'Volume / Litres', tokens: [v('ΔV', 'V', 'w'), txt('='), frac([v(fmt(dWwKN, 4), 'w')], [v(fmt(gammaW, 2), 'gammaW')]), txt('='), v(`${fmt(dVwM3, 4)} m³ (${fmt(dVwM3 * 1000, 1)} L)`, 'V')] },
            ],
            answerLabel: 'Water Added per m³',
            answerValue: `${fmt(dWwKN, 3)} kN`,
            answerUnit: `(${fmt(dVwM3 * 1000, 1)} L / m³)`,
            toonTip: { mood: 'calc', title: 'Easy Field Conversion', message: `1 m³ of water weighs ${fmt(gammaW, 2)} kN and equals 1000 Litres — so ${fmt(dVwM3 * 1000, 1)} L per m³!` },
          },
          {
            id: 'step-3',
            partLabel: 'Step 3',
            shortTitle: 'New Saturation',
            heading: 'Calculate New Degree of Saturation (Sr2)',
            theme: 'purple',
            formulaTokens: [v('S', 'S', 'r2'), txt('='), frac([v('w', 'S', '2'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('× 100%')],
            legend: [{ symbol: 'S', symbolSub: 'r2', name: 'New degree of saturation', unit: '%', colorKey: 'S' }],
            calculationLines: [
              { label: 'Initial Sr1', tokens: [v('S', 'w', 'r1'), txt('='), frac([v(fmt(w1, 2), 'w'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 4), 'e')]), txt('='), v(`${fmt(Sr1 * 100, 2)} %`, 'w')] },
              { label: 'New Sr2', tokens: [v('S', 'S', 'r2'), txt('='), frac([v(fmt(w2, 2), 'S'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 4), 'e')]), txt('='), v(`${fmt(Sr2 * 100, 2)} %`, 'S')] },
            ],
            answerLabel: 'New Degree of Saturation, Sr2',
            answerValue: fmt(Sr2 * 100, 2),
            answerUnit: '%',
            warningNote: Sr2 > 1 ? 'Exceeds 100% saturation at constant void ratio!' : undefined,
            toonTip: { mood: 'happy', title: 'Compare Before / After!', message: 'Toggle the 3-Phase Diagram above to watch water rise inside the fixed void space!' },
          },
        ],
        finalSummary: [
          { label: 'Water Weight / m³', value: fmt(dWwKN, 3), unit: 'kN/m³', theme: 'emerald' },
          { label: 'Water Volume / m³', value: fmt(dVwM3 * 1000, 1), unit: 'L/m³', theme: 'blue' },
          { label: 'Initial Sr1', value: fmt(Sr1 * 100, 2), unit: '%', theme: 'orange' },
          { label: 'New Sr2', value: fmt(Sr2 * 100, 2), unit: '%', theme: 'purple' },
        ],
        diagram: {
          kind: 'phase',
          title: '3-Phase Comparison (Constant e)',
          subtitle: `w1 = ${fmtClean(w1Pct)}% → w2 = ${fmtClean(w2Pct)}%`,
          totalVolume: 1,
          volumeUnit: 'm³',
          vs,
          vw: Math.min(vv, Sr1 * vv),
          va: Math.max(0, vv - Sr1 * vv),
          ws: gammaD,
          ww: gamma - gammaD,
          weightUnit: 'kN',
          totalWeight: gamma,
          saturationPercent: Sr1 * 100,
          porosityPercent: vv * 100,
          voidRatio: e,
          compareState: {
            labelA: `Initial (w=${fmtClean(w1Pct)}%)`,
            labelB: `After (w=${fmtClean(w2Pct)}%)`,
            vwB: Math.min(vv, Sr2 * vv),
            vaB: Math.max(0, vv - Sr2 * vv),
            wwB: gammaD * w2,
            totalWeightB: gammaD * (1 + w2),
            satPctB: Sr2 * 100,
          },
        },
        heroTip: {
          mood: 'tip',
          title: 'Constant e Rule',
          message: 'When soil volume stays constant, ΔWw = (w2 − w1) × γd directly gives the water needed per m³!',
        },
      };
    }

    /* ───────────────────── PART B — Q4(i) ───────────────────── */
    case 'B-Q4(i)': {
      const wPct = Math.max(0, p.w ?? 22);
      const gamma = Math.max(1, p.gamma ?? 19);
      const G = Math.max(0.5, p.G ?? 2.65);
      const w = wPct / 100;
      const gammaD = gamma / (1 + w);
      const e = (G * gammaW) / gammaD - 1;
      const Sr = (w * G) / e;
      const gammaSat = ((G + e) * gammaW) / (1 + e);
      const gammaSub = gammaSat - gammaW;
      const vs = 1 / (1 + e), vv = 1 - vs;
      return {
        meta: metaOf(id),
        title: 'Earth Fill: Sr, e, γd, Buoyant (γ′) & Saturated (γsat)',
        questionStatement: `A partially saturated earth fill has water content w = ${fmtClean(wPct)}%, bulk unit weight γ = ${fmt(gamma, 1)} kN/m³, and G = ${fmt(G, 2)}. Compute Sr and e. If subsequently saturated (constant e), find γd, buoyant unit weight (γ′), and saturated unit weight (γsat).`,
        customFields: [
          { key: 'w', label: 'Water Content w', unit: '%', step: 1, min: 0, max: 80 },
          { key: 'gamma', label: 'Bulk Unit Weight γ', unit: 'kN/m³', step: 0.2, min: 10, max: 26 },
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'w, γ, G, γw', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: γd & e', subtitle: `e = ${fmt(e, 3)}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Sr', subtitle: `${fmt(Sr * 100, 1)}%`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: γsat', subtitle: `${fmt(gammaSat, 2)}`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-4', targetSectionId: 'step-4', title: 'Step 4: γ′', subtitle: `${fmt(gammaSub, 2)}`, theme: 'orange', stepIndex: 4 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: '5 Results', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'w', name: 'Water Content', colorKey: 'w', rawDisplay: `${fmtClean(wPct)} %`, convertedDisplay: fmt(w, 2) },
          { id: 'g2', symbol: 'γ', name: 'Bulk Unit Weight', colorKey: 'gamma', rawDisplay: `${fmt(gamma, 1)} kN/m³` },
          { id: 'g3', symbol: 'G', name: 'Specific Gravity', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g4', symbol: 'γ', symbolSub: 'w', name: 'Unit Weight of Water', colorKey: 'gammaW', rawDisplay: `${fmt(gammaW, 2)} kN/m³`, isConstant: true },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'γd & Void Ratio',
            heading: 'Calculate Dry Unit Weight (γd) & Void Ratio (e)',
            theme: 'blue',
            formulaTokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v('γ', 'gamma')], [txt('1 +'), v('w', 'w')]), txt('   ,   '), v('e', 'e'), txt('='), frac([v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [v('γ', 'gammaD', 'd')]), txt('− 1')],
            legend: [
              { symbol: 'γ', symbolSub: 'd', name: 'Dry unit weight', unit: 'kN/m³', colorKey: 'gammaD' },
              { symbol: 'e', name: 'Void ratio', unit: '—', colorKey: 'e' },
            ],
            calculationLines: [
              { label: 'Dry unit weight', tokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v(fmt(gamma, 1), 'gamma')], [txt(`1 + ${fmt(w, 2)}`)]), txt('='), v(`${fmt(gammaD, 2)} kN/m³`, 'gammaD')] },
              { label: 'Void ratio', tokens: [v('e', 'e'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [v(fmt(gammaD, 2), 'gammaD')]), txt('− 1 ='), v(fmt(e, 4), 'e')] },
            ],
            answerLabel: 'γd and Void Ratio (e)',
            answerValue: fmt(e, 3),
            answerUnit: `γd = ${fmt(gammaD, 2)} kN/m³`,
            toonTip: { mood: 'tip', title: 'Unchanged on Saturation', message: 'γd stays the same when voids merely fill with water without swelling or compressing!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Saturation',
            heading: 'Calculate Degree of Saturation (Sr)',
            theme: 'emerald',
            formulaTokens: [v('S', 'S', 'r'), txt('='), frac([v('w', 'w'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('× 100%')],
            legend: [{ symbol: 'S', symbolSub: 'r', name: 'Degree of saturation', unit: '%', colorKey: 'S' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('S', 'S', 'r'), txt('='), frac([v(fmt(w, 2), 'w'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 4), 'e')]), txt('='), v(`${fmt(Sr * 100, 2)} %`, 'S')] },
            ],
            answerLabel: 'Degree of Saturation, Sr',
            answerValue: fmt(Sr * 100, 2),
            answerUnit: '%',
            toonTip: { mood: 'calc', title: 'Sanity Check', message: `Almost full! Only ${fmt(Math.max(0, 100 - Sr * 100), 1)}% of voids still contain air.` },
          },
          {
            id: 'step-3',
            partLabel: 'Step 3',
            shortTitle: 'Saturated Unit Weight',
            heading: 'Calculate Saturated Unit Weight (γsat)',
            theme: 'purple',
            formulaTokens: [v('γ', 'na', 'sat'), txt('='), frac([txt('('), v('G', 'G'), txt('+'), v('e', 'e'), txt(') ·'), v('γ', 'gammaW', 'w')], [txt('1 +'), v('e', 'e')])],
            legend: [{ symbol: 'γ', symbolSub: 'sat', name: 'Saturated unit weight', unit: 'kN/m³', colorKey: 'na' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('γ', 'na', 'sat'), txt('='), frac([txt(`(${fmt(G, 2)} + ${fmt(e, 4)}) ×`), v(fmt(gammaW, 2), 'gammaW')], [txt(`1 + ${fmt(e, 4)}`)]), txt('='), v(`${fmt(gammaSat, 2)} kN/m³`, 'na')] },
            ],
            answerLabel: 'Saturated Unit Weight, γsat',
            answerValue: fmt(gammaSat, 2),
            answerUnit: 'kN/m³',
            toonTip: { mood: 'tip', title: 'Order Check!', message: `γd (${fmt(gammaD, 2)}) < γ (${fmt(gamma, 2)}) < γsat (${fmt(gammaSat, 2)}) kN/m³. Spot on!` },
          },
          {
            id: 'step-4',
            partLabel: 'Step 4',
            shortTitle: 'Buoyant Unit Weight',
            heading: 'Calculate Submerged / Buoyant Unit Weight (γ′)',
            theme: 'orange',
            formulaTokens: [v("γ′", 'rho'), txt('='), v('γ', 'na', 'sat'), txt('−'), v('γ', 'gammaW', 'w')],
            legend: [{ symbol: "γ′", name: 'Buoyant (submerged) unit weight', unit: 'kN/m³', colorKey: 'rho' }],
            calculationLines: [
              { label: 'Subtract γw', tokens: [v("γ′", 'rho'), txt('='), v(fmt(gammaSat, 2), 'na'), txt('−'), v(fmt(gammaW, 2), 'gammaW'), txt('='), v(`${fmt(gammaSub, 2)} kN/m³`, 'rho')] },
            ],
            answerLabel: 'Buoyant Unit Weight, γ′',
            answerValue: fmt(gammaSub, 2),
            answerUnit: 'kN/m³',
            answerSubNote: `Cross-check: [(G − 1)/(1 + e)]·γw = ${fmt(((G - 1) * gammaW) / (1 + e), 2)} kN/m³`,
            toonTip: { mood: 'happy', title: 'Archimedes Check', message: `γ′ is always around half of γsat (~9–11 kN/m³) because water lifts every m³ by γw!` },
          },
        ],
        finalSummary: [
          { label: 'Sr (Initial)', value: fmt(Sr * 100, 2), unit: '%', theme: 'emerald' },
          { label: 'Void Ratio (e)', value: fmt(e, 3), unit: 'ratio', theme: 'blue' },
          { label: 'Dry γd', value: fmt(gammaD, 2), unit: 'kN/m³', theme: 'rose' },
          { label: 'Saturated γsat', value: fmt(gammaSat, 2), unit: 'kN/m³', theme: 'purple' },
          { label: 'Buoyant γ′', value: fmt(gammaSub, 2), unit: 'kN/m³', theme: 'orange' },
        ],
        diagram: {
          kind: 'phase',
          title: 'Initial vs. Saturated Earth Fill (V = 1 m³)',
          totalVolume: 1,
          volumeUnit: 'm³',
          vs,
          vw: Math.min(vv, Sr * vv),
          va: Math.max(0, vv - Sr * vv),
          ws: gammaD,
          ww: gamma - gammaD,
          weightUnit: 'kN',
          totalWeight: gamma,
          saturationPercent: Sr * 100,
          porosityPercent: vv * 100,
          voidRatio: e,
          compareState: {
            labelA: 'Initial Fill',
            labelB: 'Saturated (100%)',
            vwB: vv,
            vaB: 0,
            wwB: vv * gammaW,
            totalWeightB: gammaSat,
            satPctB: 100,
          },
        },
        heroTip: {
          mood: 'tip',
          title: 'Buoyant Weight Shortcut',
          message: 'γ′ = γsat − γw = [(G − 1)/(1 + e)] × γw. Use both in exams to verify your arithmetic!',
        },
      };
    }

    /* ───────────────────── PART B — Q6 ───────────────────── */
    case 'B-Q6': {
      const gammaS = Math.max(10, p.gammaS ?? 25.8);
      const wPct = Math.max(0, p.w ?? 11);
      const gamma1 = Math.max(1, p.gamma ?? 16.4);
      const V1 = Math.max(10, p.V1 ?? 3500);
      const n2Pct = Math.max(1, Math.min(80, p.n2 ?? 30));
      const w = wPct / 100, n2 = n2Pct / 100;
      const G = gammaS / gammaW;
      const gammaD1 = gamma1 / (1 + w);
      const e1 = gammaS / gammaD1 - 1;
      const Vs = V1 / (1 + e1);
      const e2 = n2 / (1 - n2);
      const V2 = Vs * (1 + e2);
      const gammaD2 = gammaS / (1 + e2);
      const Sr1 = (w * G) / e1;
      const Sr2 = (w * G) / e2;
      const dSr = (Sr2 - Sr1) * 100;
      return {
        meta: metaOf(id),
        title: 'Borrow-Pit Sand Volume & Change in Saturation',
        questionStatement: `Borrow pit sand has unit weight of solids γs = ${fmt(gammaS, 1)} kN/m³, water content w = ${fmtClean(wPct)}%, and bulk unit weight γ = ${fmt(gamma1, 1)} kN/m³. If V1 = ${fmtClean(V1)} m³ is excavated and compacted to a fill porosity n2 = ${fmtClean(n2Pct)}%, find the compacted fill volume (V2) and change in degree of saturation (ΔSr).`,
        customFields: [
          { key: 'gammaS', label: 'Solids Unit Weight γs', unit: 'kN/m³', step: 0.1, min: 20, max: 30 },
          { key: 'w', label: 'Water Content w', unit: '%', step: 1, min: 0, max: 40 },
          { key: 'gamma', label: 'Borrow Bulk γ', unit: 'kN/m³', step: 0.1, min: 10, max: 24 },
          { key: 'V1', label: 'Excavated Volume V1', unit: 'm³', step: 100, min: 100, max: 50000 },
          { key: 'n2', label: 'Compacted Porosity n2', unit: '%', step: 1, min: 10, max: 70 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'γs, w, γ, V1, n2', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: e1 & Vs', subtitle: `Vs=${fmt(Vs, 0)} m³`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Fill V2', subtitle: `${fmt(V2, 1)} m³`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: ΔSr', subtitle: `+${fmt(dSr, 1)}%`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: 'V2 & ΔSr', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'γ', symbolSub: 's', name: 'Unit Weight of Soil Solids', colorKey: 'G', rawDisplay: `${fmt(gammaS, 1)} kN/m³`, convertedDisplay: `G = γs/γw = ${fmt(G, 3)}` },
          { id: 'g2', symbol: 'w', name: 'Water Content (constant)', colorKey: 'w', rawDisplay: `${fmtClean(wPct)} %`, convertedDisplay: fmt(w, 2) },
          { id: 'g3', symbol: 'γ', symbolSub: '1', name: 'Borrow Bulk Unit Weight', colorKey: 'gamma', rawDisplay: `${fmt(gamma1, 1)} kN/m³` },
          { id: 'g4', symbol: 'V', symbolSub: '1', name: 'Excavated Borrow Volume', colorKey: 'V', rawDisplay: `${fmtClean(V1)} m³` },
          { id: 'g5', symbol: 'n', symbolSub: '2', name: 'Compacted Fill Porosity', colorKey: 'n', rawDisplay: `${fmtClean(n2Pct)} %`, convertedDisplay: fmt(n2, 2) },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'Borrow e1 & Vs',
            heading: 'Calculate Borrow Void Ratio (e1) & Solids Volume (Vs)',
            theme: 'blue',
            formulaTokens: [v('e', 'e', '1'), txt('='), frac([v('γ', 'G', 's')], [v('γ', 'gammaD', 'd1')]), txt('− 1   ,   '), v('V', 'V', 's'), txt('='), frac([v('V', 'V', '1')], [txt('1 +'), v('e', 'e', '1')])],
            legend: [
              { symbol: 'e', symbolSub: '1', name: 'Borrow pit void ratio', unit: '—', colorKey: 'e' },
              { symbol: 'V', symbolSub: 's', name: 'Volume of solids (constant!)', unit: 'm³', colorKey: 'V' },
            ],
            calculationLines: [
              { label: 'Borrow γd1', tokens: [v('γ', 'gammaD', 'd1'), txt('='), frac([v(fmt(gamma1, 1), 'gamma')], [txt(`1 + ${fmt(w, 2)}`)]), txt('='), v(`${fmt(gammaD1, 3)} kN/m³`, 'gammaD')] },
              { label: 'Borrow e1', tokens: [v('e', 'e', '1'), txt('='), frac([v(fmt(gammaS, 1), 'G')], [v(fmt(gammaD1, 3), 'gammaD')]), txt('− 1 ='), v(fmt(e1, 4), 'e')] },
              { label: 'Solids Vs', tokens: [v('V', 'V', 's'), txt('='), frac([v(fmtClean(V1), 'V')], [txt(`1 + ${fmt(e1, 4)}`)]), txt('='), v(`${fmt(Vs, 2)} m³`, 'V')] },
            ],
            answerLabel: 'Constant Solids Volume, Vs',
            answerValue: fmt(Vs, 2),
            answerUnit: 'm³',
            toonTip: { mood: 'tip', title: 'Golden Rule of Earthwork', message: 'Solids volume Vs NEVER changes between borrow pit and compacted fill — only the voids shrink!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Compacted Volume V2',
            heading: 'Calculate Fill Void Ratio (e2) & Compacted Volume (V2)',
            theme: 'emerald',
            formulaTokens: [v('e', 'e', '2'), txt('='), frac([v('n', 'n', '2')], [txt('1 −'), v('n', 'n', '2')]), txt('   ,   '), v('V', 'V', '2'), txt('='), v('V', 'V', 's'), txt('(1 +'), v('e', 'e', '2'), txt(')')],
            legend: [
              { symbol: 'e', symbolSub: '2', name: 'Compacted fill void ratio', unit: '—', colorKey: 'e' },
              { symbol: 'V', symbolSub: '2', name: 'Compacted fill volume', unit: 'm³', colorKey: 'V' },
            ],
            calculationLines: [
              { label: 'Fill e2', tokens: [v('e', 'e', '2'), txt('='), frac([v(fmt(n2, 2), 'n')], [txt(`1 − ${fmt(n2, 2)}`)]), txt('='), v(fmt(e2, 4), 'e')] },
              { label: 'Fill V2', tokens: [v('V', 'V', '2'), txt('='), v(fmt(Vs, 2), 'V'), txt(`× (1 + ${fmt(e2, 4)}) =`), v(`${fmt(V2, 2)} m³`, 'V')] },
            ],
            answerLabel: 'Compacted Fill Volume, V2',
            answerValue: fmt(V2, 2),
            answerUnit: 'm³',
            answerSubNote: `Shrinkage: ${fmt(V1 - V2, 1)} m³ (${fmt(((V1 - V2) / V1) * 100, 1)}% reduction)`,
            toonTip: { mood: 'happy', title: 'Compaction Shrinks Volume!', message: `Notice V2 (${fmt(V2, 0)} m³) is smaller than borrow V1 (${fmtClean(V1)} m³) because compaction squeezes out air.` },
          },
          {
            id: 'step-3',
            partLabel: 'Step 3',
            shortTitle: 'Change in Sr',
            heading: 'Calculate Change in Degree of Saturation (ΔSr)',
            theme: 'purple',
            formulaTokens: [v('S', 'S', 'r'), txt('='), frac([v('w', 'w'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('   ,   '), v('ΔS', 'S', 'r'), txt('='), v('S', 'S', 'r2'), txt('−'), v('S', 'S', 'r1')],
            legend: [
              { symbol: 'ΔS', symbolSub: 'r', name: 'Increase in saturation at constant w', unit: '%', colorKey: 'S' },
            ],
            calculationLines: [
              { label: 'Borrow Sr1', tokens: [v('S', 'w', 'r1'), txt('='), frac([v(fmt(w, 2), 'w'), txt('×'), v(fmt(G, 3), 'G')], [v(fmt(e1, 4), 'e')]), txt('='), v(`${fmt(Sr1 * 100, 2)} %`, 'w')] },
              { label: 'Fill Sr2', tokens: [v('S', 'S', 'r2'), txt('='), frac([v(fmt(w, 2), 'w'), txt('×'), v(fmt(G, 3), 'G')], [v(fmt(e2, 4), 'e')]), txt('='), v(`${fmt(Sr2 * 100, 2)} %`, 'S')] },
              { label: 'Change ΔSr', tokens: [v('ΔS', 'S', 'r'), txt(`= ${fmt(Sr2 * 100, 2)} − ${fmt(Sr1 * 100, 2)} =`), v(`${dSr >= 0 ? '+' : ''}${fmt(dSr, 2)} %`, 'S')] },
            ],
            answerLabel: 'Change in Saturation, ΔSr',
            answerValue: `${dSr >= 0 ? '+' : ''}${fmt(dSr, 2)}`,
            answerUnit: '%',
            toonTip: { mood: 'calc', title: 'Why Did Sr Jump?', message: 'Same water in smaller voids means water fills a much larger fraction of the remaining void space!' },
          },
        ],
        finalSummary: [
          { label: 'Solids Volume (Vs)', value: fmt(Vs, 1), unit: 'm³', theme: 'blue' },
          { label: 'Compacted Volume (V2)', value: fmt(V2, 1), unit: 'm³', theme: 'emerald' },
          { label: 'Sr1 → Sr2', value: `${fmt(Sr1 * 100, 1)}%→${fmt(Sr2 * 100, 1)}%`, unit: 'sat', theme: 'orange' },
          { label: 'Change ΔSr', value: `${dSr >= 0 ? '+' : ''}${fmt(dSr, 2)}`, unit: '%', theme: 'purple' },
        ],
        diagram: {
          kind: 'borrow',
          borrowTitle: 'Borrow Pit (Loose)',
          fillTitle: 'Compacted Fill',
          borrowV: V1,
          borrowE: e1,
          borrowW: wPct,
          borrowSr: Sr1 * 100,
          borrowGammaD: gammaD1,
          solidsV: Vs,
          fillV: V2,
          fillE: e2,
          fillW: wPct,
          fillSr: Sr2 * 100,
          fillGammaD: gammaD2,
          waterAddedLabel: 'Water Content Constant',
          waterAddedValue: `ΔSr = ${dSr >= 0 ? '+' : ''}${fmt(dSr, 2)}%`,
        },
        heroTip: {
          mood: 'tip',
          title: 'Solids Transfer Rule',
          message: 'Equate Vs = V1/(1+e1) = V2/(1+e2) whenever soil moves from a borrow pit to a compacted embankment!',
        },
      };
    }

    /* ───────────────────── PART B — Q8(ii) ───────────────────── */
    case 'B-Q8(ii)': {
      const pass75 = Math.max(0, Math.min(100, p.pass75 ?? 10));
      const pass475 = Math.max(pass75, Math.min(100, p.pass475 ?? 70));
      const Cu = Math.max(0.5, p.Cu ?? 8);
      const Cc = Math.max(0.1, p.Cc ?? 2.8);
      const IP = Math.max(0, p.IP ?? 4);
      const gravelPct = 100 - pass475;
      const sandPct = pass475 - pass75;
      const finesPct = pass75;
      const isCoarse = finesPct <= 50;
      const isSand = sandPct >= gravelPct;
      const isWellGraded = isSand ? Cu >= 6 && Cc >= 1 && Cc <= 3 : Cu >= 4 && Cc >= 1 && Cc <= 3;
      const primarySym = isCoarse ? `${isSand ? 'S' : 'G'}${isWellGraded ? 'W' : 'P'}` : IP > 7 ? 'CL' : 'ML';
      const fineSuffix = IP < 4 ? 'M' : IP <= 7 ? 'M' : 'C';
      const classification = !isCoarse
        ? `${primarySym} (Fine-grained)`
        : finesPct < 5
          ? primarySym
          : finesPct <= 12
            ? `${primarySym}–${isSand ? 'S' : 'G'}${fineSuffix}`
            : `${isSand ? 'S' : 'G'}${fineSuffix}`;
      const ipBoundaryNote = IP >= 4 && IP <= 7 && finesPct >= 5 && finesPct <= 12
        ? `IP = ${fmtClean(IP)}% lies on the hatched CL–ML boundary (4–7%). Primary IS 1498 dual symbol is ${classification}; if fines behave clayey, write ${primarySym}–${isSand ? 'S' : 'G'}C.`
        : undefined;

      return {
        meta: metaOf(id),
        title: 'IS 1498:1970 Soil Classification (Dual Symbol)',
        questionStatement: `For a soil sample: passing 75 µm sieve = ${fmtClean(pass75)}%, passing 4.75 mm sieve = ${fmtClean(pass475)}%, uniformity coefficient Cu = ${fmtClean(Cu)}, coefficient of curvature Cc = ${fmtClean(Cc, 2)}, and plasticity index IP = ${fmtClean(IP)}%. Classify the soil according to IS 1498:1970.`,
        customFields: [
          { key: 'pass75', label: 'Passing 75 µm (Fines)', unit: '%', step: 1, min: 0, max: 100 },
          { key: 'pass475', label: 'Passing 4.75 mm', unit: '%', step: 1, min: 0, max: 100 },
          { key: 'Cu', label: 'Uniformity Coeff. Cu', step: 0.5, min: 1, max: 50 },
          { key: 'Cc', label: 'Curvature Coeff. Cc', step: 0.1, min: 0.1, max: 10 },
          { key: 'IP', label: 'Plasticity Index IP', unit: '%', step: 0.5, min: 0, max: 60 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: '75µm, 4.75mm, Cu, Cc', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: Fractions', subtitle: `G:${gravelPct} S:${sandPct} F:${finesPct}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Gradation', subtitle: primarySym, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: Dual Symbol', subtitle: classification, theme: 'purple', stepIndex: 3 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: classification, theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: '%F', name: 'Passing 75 µm (Fines: Silt + Clay)', colorKey: 'na', rawDisplay: `${fmtClean(pass75)} %` },
          { id: 'g2', symbol: '%4.75', name: 'Passing 4.75 mm Sieve', colorKey: 'V', rawDisplay: `${fmtClean(pass475)} %` },
          { id: 'g3', symbol: 'C', symbolSub: 'u', name: 'Uniformity Coefficient', colorKey: 'Cu', rawDisplay: fmtClean(Cu, 2) },
          { id: 'g4', symbol: 'C', symbolSub: 'c', name: 'Coefficient of Curvature', colorKey: 'e', rawDisplay: fmtClean(Cc, 2) },
          { id: 'g5', symbol: 'I', symbolSub: 'P', name: 'Plasticity Index of Fines', colorKey: 'IP', rawDisplay: `${fmtClean(IP)} %` },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'Size Fractions',
            heading: 'Compute Gravel, Sand & Fines Percentages',
            theme: 'blue',
            formulaTokens: [txt('Gravel = 100 − %4.75  ,  Sand = %4.75 − %75µm  ,  Fines = %75µm')],
            legend: [
              { symbol: 'G', name: 'Gravel (> 4.75 mm)', unit: '%', colorKey: 'G' },
              { symbol: 'S', name: 'Sand (75 µm – 4.75 mm)', unit: '%', colorKey: 'V' },
              { symbol: 'F', name: 'Fines (< 75 µm)', unit: '%', colorKey: 'na' },
            ],
            calculationLines: [
              { label: 'Gravel', tokens: [txt(`100 − ${fmtClean(pass475)} =`), v(`${fmtClean(gravelPct)} %`, 'G')] },
              { label: 'Sand', tokens: [txt(`${fmtClean(pass475)} − ${fmtClean(pass75)} =`), v(`${fmtClean(sandPct)} %`, 'V')] },
              { label: 'Fines', tokens: [v(`${fmtClean(finesPct)} %`, 'na'), txt(isCoarse ? ' (≤ 50% ⇒ Coarse-grained)' : ' (> 50% ⇒ Fine-grained)')] },
            ],
            answerLabel: 'Dominant Coarse Fraction',
            answerValue: isCoarse ? (isSand ? 'SAND (S)' : 'GRAVEL (G)') : 'FINES',
            answerUnit: `S=${sandPct}%, G=${gravelPct}%`,
            toonTip: { mood: 'tip', title: 'Check 50% First!', message: 'Since fines = 10% (< 50%), it is Coarse-Grained. And Sand (60%) > Gravel (30%), so prefix is S!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Gradation Check',
            heading: 'Check Well-Graded Criteria (Cu & Cc)',
            theme: 'emerald',
            formulaTokens: [txt('Sand: '), v('C', 'Cu', 'u'), txt('≥ 6  &  1 ≤'), v('C', 'e', 'c'), txt('≤ 3')],
            legend: [
              { symbol: 'C', symbolSub: 'u', name: 'Uniformity coefficient', unit: '—', colorKey: 'Cu' },
              { symbol: 'C', symbolSub: 'c', name: 'Curvature coefficient', unit: '—', colorKey: 'e' },
            ],
            calculationLines: [
              { label: 'Cu test', tokens: [v(`Cu = ${fmtClean(Cu, 2)}`, 'Cu'), txt(Cu >= (isSand ? 6 : 4) ? ` ≥ ${isSand ? 6 : 4}  ✓ PASS` : ` < ${isSand ? 6 : 4}  ✗ FAIL`)] },
              { label: 'Cc test', tokens: [v(`Cc = ${fmtClean(Cc, 2)}`, 'e'), txt(Cc >= 1 && Cc <= 3 ? ' ∈ [1, 3]  ✓ PASS' : ' ∉ [1, 3]  ✗ FAIL')] },
            ],
            answerLabel: 'Gradation Symbol',
            answerValue: primarySym,
            answerUnit: isWellGraded ? 'Well-Graded' : 'Poorly Graded',
            toonTip: { mood: 'happy', title: 'Both Rules Passed!', message: isWellGraded ? 'Cu ≥ 6 AND 1 ≤ Cc ≤ 3 → Well-graded Sand (SW)!' : 'Failing either Cu or Cc gives Poorly Graded (SP/GP).' },
          },
          {
            id: 'step-3',
            partLabel: 'Step 3',
            shortTitle: 'Dual Symbol',
            heading: 'Assign Fines Suffix & Final IS 1498 Symbol',
            theme: 'purple',
            formulaTokens: [txt('5% ≤ Fines ≤ 12%  ⇒  Dual Symbol  |  '), v('I', 'IP', 'P'), txt('< 4% → M , > 7% → C')],
            legend: [
              { symbol: 'I', symbolSub: 'P', name: 'IP < 4% → M (silty), IP > 7% → C (clayey)', unit: '%', colorKey: 'IP' },
            ],
            calculationLines: [
              { label: 'Fines range', tokens: [v(`${fmtClean(finesPct)}%`, 'na'), txt(finesPct >= 5 && finesPct <= 12 ? ' → Dual symbol required!' : finesPct < 5 ? ' → Single symbol' : ' → Fines govern suffix')] },
              { label: 'Plasticity', tokens: [v(`IP = ${fmtClean(IP)}%`, 'IP'), txt(IP <= 4 ? ' → Silty fines (M)' : IP > 7 ? ' → Clayey fines (C)' : ' → CL-ML boundary')] },
            ],
            answerLabel: 'Final IS 1498 Classification',
            answerValue: classification,
            answerUnit: 'IS 1498:1970',
            warningNote: ipBoundaryNote,
            toonTip: { mood: 'calc', title: '5–12% Magic Rule!', message: 'Always remember the 3 fines brackets: <5% (single symbol), 5–12% (dual symbol), >12% (GM/GC/SM/SC)!' },
          },
        ],
        finalSummary: [
          { label: 'Gravel / Sand / Fines', value: `${gravelPct}/${sandPct}/${finesPct}`, unit: '%', theme: 'blue' },
          { label: 'Primary Gradation', value: primarySym, unit: isWellGraded ? 'Well' : 'Poor', theme: 'emerald' },
          { label: 'IS 1498 Symbol', value: classification, unit: 'Dual', theme: 'purple' },
        ],
        diagram: {
          kind: 'coarse-class',
          gravelPct,
          sandPct,
          finesPct,
          cu: Cu,
          cc: Cc,
          ip: IP,
          classification,
          checks: [
            { label: 'Fines ≤ 50% (Coarse)', value: `${finesPct}%`, pass: isCoarse },
            { label: 'Sand > Gravel', value: `${sandPct}% vs ${gravelPct}%`, pass: isSand },
            { label: isSand ? 'Cu ≥ 6' : 'Cu ≥ 4', value: fmtClean(Cu, 2), pass: Cu >= (isSand ? 6 : 4) },
            { label: '1 ≤ Cc ≤ 3', value: fmtClean(Cc, 2), pass: Cc >= 1 && Cc <= 3 },
          ],
        },
        heroTip: {
          mood: 'tip',
          title: 'IS 1498 Shortcut',
          message: 'Pass 75 µm = 10% puts you squarely in the 5%–12% Dual Symbol zone — never stop at just "SW"!',
        },
      };
    }

    /* ───────────────────── PART B — Q9 ───────────────────── */
    case 'B-Q9': {
      const G = Math.max(0.5, p.G ?? 2.67);
      const mdd = Math.max(5, p.gammaDMax ?? 17.8);
      const omcPct = Math.max(0, p.omc ?? 15);
      const w = omcPct / 100;
      const e = (G * gammaW) / mdd - 1;
      const Sr = (w * G) / e;
      const ac = 1 - Sr;
      const n = e / (1 + e);
      const na = n * ac;
      const zavAtOmc = (G * gammaW) / (1 + w * G);
      return {
        meta: metaOf(id),
        title: 'Lab Compaction at MDD & Zero Air Voids (ZAV)',
        questionStatement: `In a lab compaction test, G = ${fmt(G, 2)}, maximum dry unit weight γd,max = ${fmt(mdd, 1)} kN/m³, and optimum moisture content OMC = ${fmtClean(omcPct)}%. Find Sr, air content (ac), percent air voids (na) at MDD, and theoretical Zero Air Voids (ZAV) dry unit weight at OMC.`,
        customFields: [
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
          { key: 'gammaDMax', label: 'MDD γd,max', unit: 'kN/m³', step: 0.1, min: 12, max: 23 },
          { key: 'omc', label: 'OMC w', unit: '%', step: 0.5, min: 2, max: 40 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'G, MDD, OMC', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: e & n', subtitle: `e = ${fmt(e, 3)}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Sr & ac', subtitle: `${fmt(Sr * 100, 1)}%`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: na', subtitle: `${fmt(na * 100, 2)}%`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-4', targetSectionId: 'step-4', title: 'Step 4: ZAV γd', subtitle: `${fmt(zavAtOmc, 2)}`, theme: 'orange', stepIndex: 4 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: '4 Results', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'G', name: 'Specific Gravity of Solids', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g2', symbol: 'γ', symbolSub: 'd,max', name: 'Maximum Dry Unit Weight (MDD)', colorKey: 'gammaD', rawDisplay: `${fmt(mdd, 1)} kN/m³` },
          { id: 'g3', symbol: 'w', name: 'Optimum Moisture Content (OMC)', colorKey: 'w', rawDisplay: `${fmtClean(omcPct)} %`, convertedDisplay: fmt(w, 3) },
          { id: 'g4', symbol: 'γ', symbolSub: 'w', name: 'Unit Weight of Water', colorKey: 'gammaW', rawDisplay: `${fmt(gammaW, 2)} kN/m³`, isConstant: true },
        ],
        steps: [
          {
            id: 'step-1',
            partLabel: 'Step 1',
            shortTitle: 'Void Ratio & Porosity',
            heading: 'Calculate Void Ratio (e) & Porosity (n) at MDD',
            theme: 'blue',
            formulaTokens: [v('e', 'e'), txt('='), frac([v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [v('γ', 'gammaD', 'd,max')]), txt('− 1   ,   '), v('n', 'n'), txt('='), frac([v('e', 'e')], [txt('1 +'), v('e', 'e')])],
            legend: [
              { symbol: 'e', name: 'Void ratio at MDD', unit: '—', colorKey: 'e' },
              { symbol: 'n', name: 'Porosity at MDD', unit: 'decimal', colorKey: 'n' },
            ],
            calculationLines: [
              { label: 'Void ratio', tokens: [v('e', 'e'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [v(fmt(mdd, 1), 'gammaD')]), txt('− 1 ='), v(fmt(e, 4), 'e')] },
              { label: 'Porosity', tokens: [v('n', 'n'), txt('='), frac([v(fmt(e, 4), 'e')], [txt(`1 + ${fmt(e, 4)}`)]), txt('='), v(fmt(n, 4), 'n'), txt(`(${fmt(n * 100, 2)}%)`)] },
            ],
            answerLabel: 'Void Ratio & Porosity',
            answerValue: fmt(e, 3),
            answerUnit: `n = ${fmt(n * 100, 2)}%`,
            toonTip: { mood: 'tip', title: 'Compaction Peak!', message: 'At MDD, the soil reaches its tightest packing (lowest e) for that compaction effort!' },
          },
          {
            id: 'step-2',
            partLabel: 'Step 2',
            shortTitle: 'Sr & Air Content',
            heading: 'Calculate Degree of Saturation (Sr) & Air Content (ac)',
            theme: 'emerald',
            formulaTokens: [v('S', 'S', 'r'), txt('='), frac([v('w', 'w'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('× 100%   ,   '), v('a', 'ac', 'c'), txt('= 1 −'), v('S', 'S', 'r')],
            legend: [
              { symbol: 'S', symbolSub: 'r', name: 'Degree of saturation', unit: '%', colorKey: 'S' },
              { symbol: 'a', symbolSub: 'c', name: 'Air content', unit: '%', colorKey: 'ac' },
            ],
            calculationLines: [
              { label: 'Saturation', tokens: [v('S', 'S', 'r'), txt('='), frac([v(fmt(w, 2), 'w'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 4), 'e')]), txt('='), v(`${fmt(Sr * 100, 2)} %`, 'S')] },
              { label: 'Air content', tokens: [v('a', 'ac', 'c'), txt(`= 1 − ${fmt(Sr, 4)} =`), v(`${fmt(ac * 100, 2)} %`, 'ac')] },
            ],
            answerLabel: 'Sr & Air Content (ac)',
            answerValue: `${fmt(Sr * 100, 2)}%`,
            answerUnit: `ac = ${fmt(ac * 100, 2)}%`,
            toonTip: { mood: 'calc', title: 'Typical OMC Saturation', message: 'At standard Proctor OMC, Sr is almost always around 80–90% — never 100%!' },
          },
          {
            id: 'step-3',
            partLabel: 'Step 3',
            shortTitle: 'Percent Air Voids',
            heading: 'Calculate Percent Air Voids (na)',
            theme: 'purple',
            formulaTokens: [v('n', 'na', 'a'), txt('='), v('n', 'n'), txt('·'), v('a', 'ac', 'c'), txt('× 100%')],
            legend: [{ symbol: 'n', symbolSub: 'a', name: 'Percent air voids', unit: '%', colorKey: 'na' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('n', 'na', 'a'), txt('='), v(fmt(n, 4), 'n'), txt('×'), v(fmt(ac, 4), 'ac'), txt('× 100% ='), v(`${fmt(na * 100, 2)} %`, 'na')] },
            ],
            answerLabel: 'Percent Air Voids, na',
            answerValue: fmt(na * 100, 2),
            answerUnit: '%',
            toonTip: { mood: 'tip', title: 'Cross-Check!', message: `na = 1 − [γd(1+wG)/(G·γw)] = ${fmt((1 - (mdd * (1 + w * G)) / (G * gammaW)) * 100, 2)}%. Exact match!` },
          },
          {
            id: 'step-4',
            partLabel: 'Step 4',
            shortTitle: 'ZAV Line',
            heading: 'Theoretical Zero Air Voids (ZAV) γd at OMC',
            theme: 'orange',
            formulaTokens: [v('γ', 'gammaD', 'd,ZAV'), txt('='), frac([v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [txt('1 +'), v('w', 'w'), txt('·'), v('G', 'G')])],
            legend: [{ symbol: 'γ', symbolSub: 'd,ZAV', name: '100% saturation theoretical max γd', unit: 'kN/m³', colorKey: 'gammaD' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('γ', 'gammaD', 'd,ZAV'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [txt('1 +'), v(fmt(w, 2), 'w'), txt('×'), v(fmt(G, 2), 'G')]), txt('='), v(`${fmt(zavAtOmc, 2)} kN/m³`, 'gammaD')] },
            ],
            answerLabel: 'Theoretical ZAV γd',
            answerValue: fmt(zavAtOmc, 2),
            answerUnit: 'kN/m³',
            answerSubNote: `Always strictly greater than actual MDD (${fmt(mdd, 1)} kN/m³)`,
            toonTip: { mood: 'happy', title: 'No Crossing Rule!', message: 'The Proctor curve can approach but NEVER cross the Zero Air Voids line!' },
          },
        ],
        finalSummary: [
          { label: 'Saturation (Sr)', value: fmt(Sr * 100, 2), unit: '%', theme: 'emerald' },
          { label: 'Air Content (ac)', value: fmt(ac * 100, 2), unit: '%', theme: 'blue' },
          { label: 'Air Voids (na)', value: fmt(na * 100, 2), unit: '%', theme: 'purple' },
          { label: 'ZAV γd at OMC', value: fmt(zavAtOmc, 2), unit: 'kN/m³', theme: 'orange' },
        ],
        diagram: {
          kind: 'proctor',
          G,
          gammaW,
          omc: omcPct,
          mdd,
          zavAtOmc,
          srAtMdd: Sr * 100,
          naAtMdd: na * 100,
        },
        heroTip: {
          mood: 'tip',
          title: 'ZAV Check',
          message: `The vertical gap between MDD (${fmt(mdd, 1)}) and ZAV (${fmt(zavAtOmc, 2)}) represents ${fmt(na * 100, 2)}% trapped air voids!`,
        },
      };
    }

    /* ───────────────────── PART B — Q10(i) ───────────────────── */
    case 'B-Q10(i)': {
      const V = Math.max(0.1, p.V ?? 1);
      const Wwet = Math.max(0.1, p.Wwet ?? 17.75);
      const Wdry = Math.max(0.1, Math.min(Wwet, p.Wdry ?? 15.08));
      const G = Math.max(0.5, p.G ?? 2.7);
      const Ww = Wwet - Wdry;
      const w = Ww / Wdry;
      const gammaD = Wdry / V;
      const e = (G * gammaW) / gammaD - 1;
      const n = e / (1 + e);
      const Sr = (w * G) / e;
      const vs = V / (1 + e), vw = Sr * (V - vs), va = Math.max(0, V - vs - vw);
      return {
        meta: metaOf(id),
        title: 'Natural vs. Oven-Dry Soil: Sr, e, n & w',
        questionStatement: `A ${fmtClean(V)} m³ sample of natural soil weighs ${fmt(Wwet, 2)} kN; after oven drying it weighs ${fmt(Wdry, 2)} kN. Taking G = ${fmt(G, 2)}, determine Sr, e, n, and w.`,
        customFields: [
          { key: 'V', label: 'Sample Volume V', unit: 'm³', step: 0.5, min: 0.1, max: 10 },
          { key: 'Wwet', label: 'Wet Weight W', unit: 'kN', step: 0.1, min: 1, max: 200 },
          { key: 'Wdry', label: 'Oven-Dry Weight Ws', unit: 'kN', step: 0.1, min: 1, max: 200 },
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'V, W, Ws, G', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: w', subtitle: `${fmt(w * 100, 2)}%`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: e', subtitle: fmt(e, 3), theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: n', subtitle: `${fmt(n * 100, 2)}%`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-4', targetSectionId: 'step-4', title: 'Step 4: Sr', subtitle: `${fmt(Sr * 100, 2)}%`, theme: 'orange', stepIndex: 4 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: '4 Results', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'V', name: 'Total Volume of Sample', colorKey: 'V', rawDisplay: `${fmtClean(V)} m³` },
          { id: 'g2', symbol: 'W', name: 'Natural Wet Weight', colorKey: 'W', rawDisplay: `${fmt(Wwet, 2)} kN` },
          { id: 'g3', symbol: 'W', symbolSub: 's', name: 'Oven-Dry Weight (Solids)', colorKey: 'gammaD', rawDisplay: `${fmt(Wdry, 2)} kN` },
          { id: 'g4', symbol: 'G', name: 'Specific Gravity', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g5', symbol: 'γ', symbolSub: 'w', name: 'Unit Weight of Water', colorKey: 'gammaW', rawDisplay: `${fmt(gammaW, 2)} kN/m³`, isConstant: true },
        ],
        steps: [
          {
            id: 'step-1', partLabel: 'Step 1', shortTitle: 'Water Content', heading: 'Calculate Water Content (w)', theme: 'blue',
            formulaTokens: [v('W', 'w', 'w'), txt('='), v('W', 'W'), txt('−'), v('W', 'gammaD', 's'), txt('   ,   '), v('w', 'w'), txt('='), frac([v('W', 'w', 'w')], [v('W', 'gammaD', 's')]), txt('× 100%')],
            legend: [{ symbol: 'W', symbolSub: 'w', name: 'Weight of water', unit: 'kN', colorKey: 'w' }, { symbol: 'w', name: 'Water content', unit: '%', colorKey: 'w' }],
            calculationLines: [
              { label: 'Water weight', tokens: [v('W', 'w', 'w'), txt('='), v(fmt(Wwet, 2), 'W'), txt('−'), v(fmt(Wdry, 2), 'gammaD'), txt('='), v(`${fmt(Ww, 2)} kN`, 'w')] },
              { label: 'Water content', tokens: [v('w', 'w'), txt('='), frac([v(fmt(Ww, 2), 'w')], [v(fmt(Wdry, 2), 'gammaD')]), txt('× 100% ='), v(`${fmt(w * 100, 2)} %`, 'w')] },
            ],
            answerLabel: 'Water Content, w', answerValue: fmt(w * 100, 2), answerUnit: '%',
            toonTip: { mood: 'tip', title: 'Divide by DRY Weight!', message: 'Always divide water weight by DRY weight Ws (15.08), never by wet weight W (17.75)!' },
          },
          {
            id: 'step-2', partLabel: 'Step 2', shortTitle: 'Void Ratio', heading: 'Calculate Void Ratio (e)', theme: 'emerald',
            formulaTokens: [v('e', 'e'), txt('='), frac([v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [v('γ', 'gammaD', 'd')]), txt('− 1')],
            legend: [{ symbol: 'γ', symbolSub: 'd', name: `Ws / V = ${fmt(gammaD, 2)} kN/m³`, unit: 'kN/m³', colorKey: 'gammaD' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('e', 'e'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [v(fmt(gammaD, 2), 'gammaD')]), txt('− 1 ='), v(fmt(e, 4), 'e')] },
            ],
            answerLabel: 'Void Ratio, e', answerValue: fmt(e, 3), answerUnit: '(ratio)',
            toonTip: { mood: 'calc', title: 'Easy Shortcut!', message: `Since V = ${fmtClean(V)} m³, γd is simply Ws (${fmt(gammaD, 2)} kN/m³)!` },
          },
          {
            id: 'step-3', partLabel: 'Step 3', shortTitle: 'Porosity', heading: 'Calculate Porosity (n)', theme: 'purple',
            formulaTokens: [v('n', 'n'), txt('='), frac([v('e', 'e')], [txt('1 +'), v('e', 'e')]), txt('× 100%')],
            legend: [{ symbol: 'n', name: 'Porosity', unit: '%', colorKey: 'n' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('n', 'n'), txt('='), frac([v(fmt(e, 4), 'e')], [txt(`1 + ${fmt(e, 4)}`)]), txt('× 100% ='), v(`${fmt(n * 100, 2)} %`, 'n')] },
            ],
            answerLabel: 'Porosity, n', answerValue: fmt(n * 100, 2), answerUnit: '%',
            toonTip: { mood: 'tip', title: 'Check e > n', message: `Porosity (${fmt(n, 3)}) is safely smaller than void ratio (${fmt(e, 3)})!` },
          },
          {
            id: 'step-4', partLabel: 'Step 4', shortTitle: 'Saturation', heading: 'Calculate Degree of Saturation (Sr)', theme: 'orange',
            formulaTokens: [v('S', 'S', 'r'), txt('='), frac([v('w', 'w'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('× 100%')],
            legend: [{ symbol: 'S', symbolSub: 'r', name: 'Degree of saturation', unit: '%', colorKey: 'S' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('S', 'S', 'r'), txt('='), frac([v(fmt(w, 4), 'w'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 4), 'e')]), txt('× 100% ='), v(`${fmt(Sr * 100, 2)} %`, 'S')] },
            ],
            answerLabel: 'Degree of Saturation, Sr', answerValue: fmt(Sr * 100, 2), answerUnit: '%',
            toonTip: { mood: 'happy', title: 'Direct Volume Check', message: `Vw = Ww / γw = ${fmt(Ww / gammaW, 3)} m³; Vv = n·V = ${fmt(n * V, 3)} m³ → Vw/Vv = ${fmt(Sr * 100, 1)}%!` },
          },
        ],
        finalSummary: [
          { label: 'Saturation (Sr)', value: fmt(Sr * 100, 2), unit: '%', theme: 'orange' },
          { label: 'Void Ratio (e)', value: fmt(e, 3), unit: 'ratio', theme: 'emerald' },
          { label: 'Porosity (n)', value: fmt(n * 100, 2), unit: '%', theme: 'purple' },
          { label: 'Water Content (w)', value: fmt(w * 100, 2), unit: '%', theme: 'blue' },
        ],
        diagram: {
          kind: 'phase',
          totalVolume: V,
          volumeUnit: 'm³',
          vs, vw, va,
          ws: Wdry, ww: Ww, weightUnit: 'kN', totalWeight: Wwet,
          saturationPercent: Sr * 100, porosityPercent: n * 100, voidRatio: e,
        },
        heroTip: { mood: 'tip', title: 'Unit Volume Bonus', message: 'For V = 1 m³, bulk γ = Wwet and dry γd = Wdry directly!' },
      };
    }

    /* ───────────────────── PART B — Q11 ───────────────────── */
    case 'B-Q11': {
      const WwetN = Math.max(0.5, p.WwetN ?? 22.9);
      const Vcc = Math.max(50, p.Vcc ?? 1150);
      const WdryN = Math.max(0.5, Math.min(WwetN, p.WdryN ?? 20.35));
      const G = Math.max(0.5, p.G ?? 2.65);
      const Vm3 = Vcc * 1e-6;
      const gamma = (WwetN / 1000) / Vm3;
      const gammaD = (WdryN / 1000) / Vm3;
      const w = (WwetN - WdryN) / WdryN;
      const e = (G * gammaW) / gammaD - 1;
      const n = e / (1 + e);
      const Sr = (w * G) / e;
      const ac = 1 - Sr;
      const na = n * ac;
      const vsCc = Vcc / (1 + e), vwCc = Sr * (Vcc - vsCc), vaCc = Math.max(0, Vcc - vsCc - vwCc);
      return {
        meta: metaOf(id),
        title: 'Complete Oven-Dry Phase Audit (8 Parameters)',
        questionStatement: `Natural soil weight = ${fmt(WwetN, 1)} N, volume = ${fmt(Vm3 * 1e3, 2)} × 10⁻³ m³ (${fmtClean(Vcc)} cc), and oven-dried weight = ${fmt(WdryN, 2)} N. Assuming G = ${fmt(G, 2)} (omitted in the question paper; editable in Custom Values), find γ, w, e, n, Sr, ac, γd, and na.`,
        extraBadge: `Assumed G = ${fmt(G, 2)} (Editable)`,
        customFields: [
          { key: 'WwetN', label: 'Natural Weight W', unit: 'N', step: 0.1, min: 1, max: 100 },
          { key: 'WdryN', label: 'Oven-Dry Weight Ws', unit: 'N', step: 0.1, min: 1, max: 100 },
          { key: 'Vcc', label: 'Volume V', unit: 'cc', step: 10, min: 100, max: 5000 },
          { key: 'G', label: 'Assumed G', step: 0.01, min: 2.4, max: 2.9, presets: [2.65, 2.67, 2.7] },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'W, V, Ws, G*', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: '1. γ & γd', subtitle: `${fmt(gamma, 2)}/${fmt(gammaD, 2)}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: '2. w', subtitle: `${fmt(w * 100, 2)}%`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: '3. e & n', subtitle: `${fmt(e, 3)} / ${fmt(n * 100, 1)}%`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-4', targetSectionId: 'step-4', title: '4. Sr & ac', subtitle: `${fmt(Sr * 100, 1)}%`, theme: 'orange', stepIndex: 4 },
          { id: 'fn-5', targetSectionId: 'step-5', title: '5. na', subtitle: `${fmt(na * 100, 2)}%`, theme: 'rose', stepIndex: 5 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'All 8 Results', subtitle: 'Summary', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'W', name: 'Natural Wet Weight', colorKey: 'W', rawDisplay: `${fmt(WwetN, 1)} N`, convertedDisplay: `${fmt(WwetN / 1000, 4)} kN`, conversionNote: 'Divided by 1000' },
          { id: 'g2', symbol: 'V', name: 'Volume of Sample', colorKey: 'V', rawDisplay: `${fmt(Vm3 * 1e3, 2)} × 10⁻³ m³`, convertedDisplay: `${fmtClean(Vcc)} cc` },
          { id: 'g3', symbol: 'W', symbolSub: 's', name: 'Oven-Dry Weight (Solids)', colorKey: 'gammaD', rawDisplay: `${fmt(WdryN, 2)} N`, convertedDisplay: `${fmt(WdryN / 1000, 4)} kN` },
          { id: 'g4', symbol: 'G', name: 'Specific Gravity (Assumed — omitted in paper)', colorKey: 'G', rawDisplay: `${fmt(G, 2)}`, conversionNote: 'Common presets: 2.65 / 2.67 / 2.70', isConstant: true },
        ],
        steps: [
          {
            id: 'step-1', partLabel: 'Step 1', shortTitle: 'γ & γd', heading: 'Calculate Bulk Unit Weight (γ) & Dry Unit Weight (γd)', theme: 'blue',
            formulaTokens: [v('γ', 'gamma'), txt('='), frac([v('W', 'W')], [v('V', 'V')]), txt('   ,   '), v('γ', 'gammaD', 'd'), txt('='), frac([v('W', 'gammaD', 's')], [v('V', 'V')])],
            legend: [{ symbol: 'γ', name: 'Bulk unit weight', unit: 'kN/m³', colorKey: 'gamma' }, { symbol: 'γ', symbolSub: 'd', name: 'Dry unit weight', unit: 'kN/m³', colorKey: 'gammaD' }],
            calculationLines: [
              { label: 'Bulk γ', tokens: [v('γ', 'gamma'), txt('='), frac([v(fmt(WwetN / 1000, 4), 'W')], [v(`${fmt(Vm3 * 1e3, 2)}×10⁻³`, 'V')]), txt('='), v(`${fmt(gamma, 2)} kN/m³`, 'gamma')] },
              { label: 'Dry γd', tokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v(fmt(WdryN / 1000, 4), 'gammaD')], [v(`${fmt(Vm3 * 1e3, 2)}×10⁻³`, 'V')]), txt('='), v(`${fmt(gammaD, 2)} kN/m³`, 'gammaD')] },
            ],
            answerLabel: 'γ and γd', answerValue: `${fmt(gamma, 2)}`, answerUnit: `γd = ${fmt(gammaD, 2)} kN/m³`,
            toonTip: { mood: 'tip', title: 'N ÷ 1000 = kN!', message: 'Notice 22.9 N / 0.00115 m³ = 19,913 N/m³ = 19.91 kN/m³. Converting N→kN first keeps it tidy!' },
          },
          {
            id: 'step-2', partLabel: 'Step 2', shortTitle: 'Water Content', heading: 'Calculate Water Content (w)', theme: 'emerald',
            formulaTokens: [v('w', 'w'), txt('='), frac([v('W', 'W'), txt('−'), v('W', 'gammaD', 's')], [v('W', 'gammaD', 's')]), txt('× 100%')],
            legend: [{ symbol: 'w', name: 'Water content', unit: '%', colorKey: 'w' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('w', 'w'), txt('='), frac([v(`${fmt(WwetN, 1)} − ${fmt(WdryN, 2)}`, 'W')], [v(fmt(WdryN, 2), 'gammaD')]), txt('× 100% ='), v(`${fmt(w * 100, 2)} %`, 'w')] },
            ],
            answerLabel: 'Water Content, w', answerValue: fmt(w * 100, 2), answerUnit: '%',
            toonTip: { mood: 'calc', title: 'Check Ratio', message: `γ / (1+w) = ${fmt(gamma / (1 + w), 2)} kN/m³ = γd. Exact match!` },
          },
          {
            id: 'step-3', partLabel: 'Step 3', shortTitle: 'e & n', heading: 'Calculate Void Ratio (e) & Porosity (n)', theme: 'purple',
            formulaTokens: [v('e', 'e'), txt('='), frac([v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [v('γ', 'gammaD', 'd')]), txt('− 1   ,   '), v('n', 'n'), txt('='), frac([v('e', 'e')], [txt('1 +'), v('e', 'e')])],
            legend: [{ symbol: 'e', name: 'Void ratio', unit: '—', colorKey: 'e' }, { symbol: 'n', name: 'Porosity', unit: '%', colorKey: 'n' }],
            calculationLines: [
              { label: 'Void ratio', tokens: [v('e', 'e'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [v(fmt(gammaD, 2), 'gammaD')]), txt('− 1 ='), v(fmt(e, 4), 'e')] },
              { label: 'Porosity', tokens: [v('n', 'n'), txt('='), frac([v(fmt(e, 4), 'e')], [txt(`1 + ${fmt(e, 4)}`)]), txt('='), v(`${fmt(n * 100, 2)} %`, 'n')] },
            ],
            answerLabel: 'Void Ratio & Porosity', answerValue: fmt(e, 3), answerUnit: `n = ${fmt(n * 100, 2)}%`,
            toonTip: { mood: 'warn', title: 'Always State Assumed G!', message: `G was omitted in the question bank. Write "Assuming G = ${fmt(G, 2)}" clearly at the top of your exam solution!` },
          },
          {
            id: 'step-4', partLabel: 'Step 4', shortTitle: 'Sr & ac', heading: 'Calculate Degree of Saturation (Sr) & Air Content (ac)', theme: 'orange',
            formulaTokens: [v('S', 'S', 'r'), txt('='), frac([v('w', 'w'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('× 100%   ,   '), v('a', 'ac', 'c'), txt('= 1 −'), v('S', 'S', 'r')],
            legend: [{ symbol: 'S', symbolSub: 'r', name: 'Saturation', unit: '%', colorKey: 'S' }, { symbol: 'a', symbolSub: 'c', name: 'Air content', unit: '%', colorKey: 'ac' }],
            calculationLines: [
              { label: 'Saturation', tokens: [v('S', 'S', 'r'), txt('='), frac([v(fmt(w, 4), 'w'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 4), 'e')]), txt('× 100% ='), v(`${fmt(Sr * 100, 2)} %`, 'S')] },
              { label: 'Air content', tokens: [v('a', 'ac', 'c'), txt(`= 1 − ${fmt(Sr, 4)} =`), v(`${fmt(ac * 100, 2)} %`, 'ac')] },
            ],
            answerLabel: 'Sr & Air Content', answerValue: `${fmt(Sr * 100, 2)}%`, answerUnit: `ac = ${fmt(ac * 100, 2)}%`,
            toonTip: { mood: 'tip', title: 'Sr + ac = 100%', message: 'Air content ac is the fraction of VOIDS filled with air, whereas na is the fraction of TOTAL volume!' },
          },
          {
            id: 'step-5', partLabel: 'Step 5', shortTitle: 'Percent Air Voids', heading: 'Calculate Percent Air Voids (na)', theme: 'rose',
            formulaTokens: [v('n', 'na', 'a'), txt('='), v('n', 'n'), txt('·'), v('a', 'ac', 'c'), txt('× 100%')],
            legend: [{ symbol: 'n', symbolSub: 'a', name: 'Percent air voids', unit: '%', colorKey: 'na' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('n', 'na', 'a'), txt('='), v(fmt(n, 4), 'n'), txt('×'), v(fmt(ac, 4), 'ac'), txt('× 100% ='), v(`${fmt(na * 100, 2)} %`, 'na')] },
            ],
            answerLabel: 'Percent Air Voids, na', answerValue: fmt(na * 100, 2), answerUnit: '%',
            toonTip: { mood: 'happy', title: 'Full 8-Parameter Audit Done!', message: `Notice na (${fmt(na * 100, 2)}%) = Va / V = (${fmt(vaCc, 1)} / ${fmtClean(Vcc)}) × 100%!` },
          },
        ],
        finalSummary: [
          { label: 'Bulk γ', value: fmt(gamma, 2), unit: 'kN/m³', theme: 'blue' },
          { label: 'Dry γd', value: fmt(gammaD, 2), unit: 'kN/m³', theme: 'teal' },
          { label: 'Water Content (w)', value: fmt(w * 100, 2), unit: '%', theme: 'emerald' },
          { label: 'Void Ratio (e)', value: fmt(e, 3), unit: 'ratio', theme: 'purple' },
          { label: 'Porosity (n)', value: fmt(n * 100, 2), unit: '%', theme: 'blue' },
          { label: 'Saturation (Sr)', value: fmt(Sr * 100, 2), unit: '%', theme: 'orange' },
          { label: 'Air Content (ac)', value: fmt(ac * 100, 2), unit: '%', theme: 'rose' },
          { label: 'Air Voids (na)', value: fmt(na * 100, 2), unit: '%', theme: 'emerald' },
        ],
        diagram: {
          kind: 'phase',
          totalVolume: Vcc, volumeUnit: 'cc',
          vs: vsCc, vw: vwCc, va: vaCc,
          ws: WdryN, ww: WwetN - WdryN, weightUnit: 'N', totalWeight: WwetN,
          saturationPercent: Sr * 100, porosityPercent: n * 100, voidRatio: e,
        },
        heroTip: { mood: 'warn', title: 'Missing G in Paper!', message: 'Exam paper omitted G. Open Custom Values to test presets 2.65, 2.67, or 2.70 and watch every phase update!' },
      };
    }

    /* ───────────────────── PART B — Q12(ii) ───────────────────── */
    case 'B-Q12(ii)': {
      const wPct = Math.max(0, p.w ?? 15);
      const rho = Math.max(0.5, p.rho ?? 1.9);
      const G = Math.max(0.5, p.G ?? 2.7);
      const w = wPct / 100;
      const rhoW = Math.max(0.5, p.rhoW ?? 1.0);
      const rhoD = rho / (1 + w);
      const e = (G * rhoW) / rhoD - 1;
      const Sr = (w * G) / e;
      const rhoSat = ((G + e) * rhoW) / (1 + e);
      const gammaSat = rhoSat * gammaW;
      const vs = 1 / (1 + e), vv = 1 - vs;
      return {
        meta: metaOf(id),
        title: 'Borrow Pit Sample in g/cc: Sr, e & γsat',
        questionStatement: `A borrow pit sample has water content w = ${fmtClean(wPct)}%, bulk density ρ = ${fmt(rho, 2)} g/cc, and G = ${fmt(G, 2)}. Determine degree of saturation (Sr), void ratio (e), and saturated unit weight (γsat).`,
        customFields: [
          { key: 'w', label: 'Water Content w', unit: '%', step: 1, min: 0, max: 70 },
          { key: 'rho', label: 'Bulk Density ρ', unit: 'g/cc', step: 0.05, min: 1, max: 2.5 },
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
          { key: 'rhoW', label: 'Water Density ρw', unit: 'g/cc', step: 0.01, min: 0.9, max: 1.1, presets: [1.0, 0.998] },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'w, ρ (g/cc), G', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: ρd & e', subtitle: `e = ${fmt(e, 3)}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Sr', subtitle: `${fmt(Sr * 100, 1)}%`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: γsat', subtitle: `${fmt(gammaSat, 2)} kN/m³`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: '3 Results', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'w', name: 'Water Content', colorKey: 'w', rawDisplay: `${fmtClean(wPct)} %`, convertedDisplay: fmt(w, 2) },
          { id: 'g2', symbol: 'ρ', name: 'Bulk Density (CGS)', colorKey: 'rho', rawDisplay: `${fmt(rho, 2)} g/cc`, convertedDisplay: `${fmt(rho * gammaW, 2)} kN/m³` },
          { id: 'g3', symbol: 'G', name: 'Specific Gravity', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g4', symbol: 'ρ', symbolSub: 'w', name: 'Density of Water', colorKey: 'gammaW', rawDisplay: '1.00 g/cc', convertedDisplay: `${fmt(gammaW, 2)} kN/m³`, isConstant: true },
        ],
        steps: [
          {
            id: 'step-1', partLabel: 'Step 1', shortTitle: 'ρd & e', heading: 'Calculate Dry Density (ρd) & Void Ratio (e)', theme: 'blue',
            formulaTokens: [v('ρ', 'gammaD', 'd'), txt('='), frac([v('ρ', 'rho')], [txt('1 +'), v('w', 'w')]), txt('   ,   '), v('e', 'e'), txt('='), frac([v('G', 'G'), txt('·'), v('ρ', 'gammaW', 'w')], [v('ρ', 'gammaD', 'd')]), txt('− 1')],
            legend: [{ symbol: 'ρ', symbolSub: 'd', name: 'Dry density', unit: 'g/cc', colorKey: 'gammaD' }, { symbol: 'e', name: 'Void ratio', unit: '—', colorKey: 'e' }],
            calculationLines: [
              { label: 'Dry density', tokens: [v('ρ', 'gammaD', 'd'), txt('='), frac([v(fmt(rho, 2), 'rho')], [txt(`1 + ${fmt(w, 2)}`)]), txt('='), v(`${fmt(rhoD, 4)} g/cc`, 'gammaD')] },
              { label: 'Void ratio', tokens: [v('e', 'e'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v('1', 'gammaW')], [v(fmt(rhoD, 4), 'gammaD')]), txt('− 1 ='), v(fmt(e, 4), 'e')] },
            ],
            answerLabel: 'Void Ratio, e', answerValue: fmt(e, 3), answerUnit: `ρd = ${fmt(rhoD, 3)} g/cc`,
            toonTip: { mood: 'tip', title: 'Stay in g/cc!', message: 'Working in g/cc with ρw = 1 makes e and Sr super clean — then just multiply by γw at the very end!' },
          },
          {
            id: 'step-2', partLabel: 'Step 2', shortTitle: 'Saturation', heading: 'Calculate Degree of Saturation (Sr)', theme: 'emerald',
            formulaTokens: [v('S', 'S', 'r'), txt('='), frac([v('w', 'w'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('× 100%')],
            legend: [{ symbol: 'S', symbolSub: 'r', name: 'Degree of saturation', unit: '%', colorKey: 'S' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('S', 'S', 'r'), txt('='), frac([v(fmt(w, 2), 'w'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 4), 'e')]), txt('× 100% ='), v(`${fmt(Sr * 100, 2)} %`, 'S')] },
            ],
            answerLabel: 'Degree of Saturation, Sr', answerValue: fmt(Sr * 100, 2), answerUnit: '%',
            toonTip: { mood: 'calc', title: 'Dimensionless Check', message: 'Both e and Sr are completely independent of γw = 9.81 vs 10 when input is in g/cc!' },
          },
          {
            id: 'step-3', partLabel: 'Step 3', shortTitle: 'Saturated Unit Weight', heading: 'Calculate ρsat (g/cc) & γsat (kN/m³)', theme: 'purple',
            formulaTokens: [v('ρ', 'na', 'sat'), txt('='), frac([txt('('), v('G', 'G'), txt('+'), v('e', 'e'), txt(') ·'), v('ρ', 'gammaW', 'w')], [txt('1 +'), v('e', 'e')]), txt('   ,   '), v('γ', 'na', 'sat'), txt('='), v('ρ', 'na', 'sat'), txt('·'), v('γ', 'gammaW', 'w')],
            legend: [{ symbol: 'ρ', symbolSub: 'sat', name: 'Saturated density', unit: 'g/cc', colorKey: 'na' }, { symbol: 'γ', symbolSub: 'sat', name: 'Saturated unit weight', unit: 'kN/m³', colorKey: 'na' }],
            calculationLines: [
              { label: 'In g/cc', tokens: [v('ρ', 'na', 'sat'), txt('='), frac([txt(`(${fmt(G, 2)} + ${fmt(e, 4)}) × 1`)], [txt(`1 + ${fmt(e, 4)}`)]), txt('='), v(`${fmt(rhoSat, 3)} g/cc`, 'na')] },
              { label: 'In kN/m³', tokens: [v('γ', 'na', 'sat'), txt('='), v(fmt(rhoSat, 3), 'na'), txt('×'), v(fmt(gammaW, 2), 'gammaW'), txt('='), v(`${fmt(gammaSat, 2)} kN/m³`, 'na')] },
            ],
            answerLabel: 'Saturated Unit Weight, γsat', answerValue: fmt(gammaSat, 2), answerUnit: `kN/m³ (${fmt(rhoSat, 3)} g/cc)`,
            toonTip: { mood: 'happy', title: 'Write Both Units!', message: 'Showing both g/cc AND kN/m³ guarantees full marks regardless of the key!' },
          },
        ],
        finalSummary: [
          { label: 'Saturation (Sr)', value: fmt(Sr * 100, 2), unit: '%', theme: 'emerald' },
          { label: 'Void Ratio (e)', value: fmt(e, 3), unit: 'ratio', theme: 'blue' },
          { label: 'ρsat (g/cc)', value: fmt(rhoSat, 3), unit: 'g/cc', theme: 'orange' },
          { label: 'γsat (kN/m³)', value: fmt(gammaSat, 2), unit: 'kN/m³', theme: 'purple' },
        ],
        diagram: {
          kind: 'phase',
          totalVolume: 1, volumeUnit: 'cc',
          vs, vw: Math.min(vv, Sr * vv), va: Math.max(0, vv - Sr * vv),
          ws: rhoD, ww: rho - rhoD, weightUnit: 'g', totalWeight: rho,
          saturationPercent: Sr * 100, porosityPercent: vv * 100, voidRatio: e,
        },
        heroTip: { mood: 'tip', title: 'Consistent CGS!', message: '1 g/cc = 9.81 kN/m³ (or 10 kN/m³ with the bottom toggle). Never mix g/cc with 9.81 directly!' },
      };
    }

    /* ───────────────────── PART B — Q14(i) ───────────────────── */
    case 'B-Q14(i)': {
      const wPct = Math.max(0, p.w ?? 18);
      const gamma = Math.max(1, p.gamma ?? 20);
      const G = Math.max(0.5, p.G ?? 2.68);
      const w = wPct / 100;
      const gammaD = gamma / (1 + w);
      const e = (G * gammaW) / gammaD - 1;
      const Sr = (w * G) / e;
      const gammaSat = ((G + e) * gammaW) / (1 + e);
      const vs = 1 / (1 + e), vv = 1 - vs;
      return {
        meta: metaOf(id),
        title: 'Pit Sample: e, Sr & Saturated Unit Weight',
        questionStatement: `A soil sample from a pit has water content w = ${fmtClean(wPct)}%, bulk unit weight γ = ${fmt(gamma, 1)} kN/m³, and G = ${fmt(G, 2)}. Estimate void ratio (e), degree of saturation (Sr), and saturated unit weight (γsat).`,
        customFields: [
          { key: 'w', label: 'Water Content w', unit: '%', step: 1, min: 0, max: 70 },
          { key: 'gamma', label: 'Bulk Unit Weight γ', unit: 'kN/m³', step: 0.2, min: 10, max: 26 },
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'w, γ, G', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: γd & e', subtitle: `e = ${fmt(e, 3)}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Sr', subtitle: `${fmt(Sr * 100, 1)}%`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: γsat', subtitle: `${fmt(gammaSat, 2)}`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: '3 Results', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'w', name: 'Water Content', colorKey: 'w', rawDisplay: `${fmtClean(wPct)} %`, convertedDisplay: fmt(w, 2) },
          { id: 'g2', symbol: 'γ', name: 'Bulk Unit Weight', colorKey: 'gamma', rawDisplay: `${fmt(gamma, 1)} kN/m³` },
          { id: 'g3', symbol: 'G', name: 'Specific Gravity', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g4', symbol: 'γ', symbolSub: 'w', name: 'Unit Weight of Water', colorKey: 'gammaW', rawDisplay: `${fmt(gammaW, 2)} kN/m³`, isConstant: true },
        ],
        steps: [
          {
            id: 'step-1', partLabel: 'Step 1', shortTitle: 'γd & e', heading: 'Calculate Dry Unit Weight (γd) & Void Ratio (e)', theme: 'blue',
            formulaTokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v('γ', 'gamma')], [txt('1 +'), v('w', 'w')]), txt('   ,   '), v('e', 'e'), txt('='), frac([v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [v('γ', 'gammaD', 'd')]), txt('− 1')],
            legend: [{ symbol: 'γ', symbolSub: 'd', name: 'Dry unit weight', unit: 'kN/m³', colorKey: 'gammaD' }, { symbol: 'e', name: 'Void ratio', unit: '—', colorKey: 'e' }],
            calculationLines: [
              { label: 'Dry γd', tokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v(fmt(gamma, 1), 'gamma')], [txt(`1 + ${fmt(w, 2)}`)]), txt('='), v(`${fmt(gammaD, 2)} kN/m³`, 'gammaD')] },
              { label: 'Void ratio', tokens: [v('e', 'e'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [v(fmt(gammaD, 2), 'gammaD')]), txt('− 1 ='), v(fmt(e, 4), 'e')] },
            ],
            answerLabel: 'Void Ratio, e', answerValue: fmt(e, 3), answerUnit: `γd = ${fmt(gammaD, 2)} kN/m³`,
            toonTip: { mood: 'tip', title: 'Standard 3-Step Flow', message: 'γ → γd → e → Sr → γsat. Master this chain and you unlock half of Unit 1!' },
          },
          {
            id: 'step-2', partLabel: 'Step 2', shortTitle: 'Saturation', heading: 'Calculate Degree of Saturation (Sr)', theme: 'emerald',
            formulaTokens: [v('S', 'S', 'r'), txt('='), frac([v('w', 'w'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('× 100%')],
            legend: [{ symbol: 'S', symbolSub: 'r', name: 'Degree of saturation', unit: '%', colorKey: 'S' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('S', 'S', 'r'), txt('='), frac([v(fmt(w, 2), 'w'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 4), 'e')]), txt('× 100% ='), v(`${fmt(Sr * 100, 2)} %`, 'S')] },
            ],
            answerLabel: 'Degree of Saturation, Sr', answerValue: fmt(Sr * 100, 2), answerUnit: '%',
            toonTip: { mood: 'calc', title: 'Near Saturation', message: 'Since Sr is already ~88%, γsat will be only slightly higher than bulk γ (20 kN/m³)!' },
          },
          {
            id: 'step-3', partLabel: 'Step 3', shortTitle: 'Saturated Unit Weight', heading: 'Calculate Saturated Unit Weight (γsat)', theme: 'purple',
            formulaTokens: [v('γ', 'na', 'sat'), txt('='), frac([txt('('), v('G', 'G'), txt('+'), v('e', 'e'), txt(') ·'), v('γ', 'gammaW', 'w')], [txt('1 +'), v('e', 'e')])],
            legend: [{ symbol: 'γ', symbolSub: 'sat', name: 'Saturated unit weight', unit: 'kN/m³', colorKey: 'na' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('γ', 'na', 'sat'), txt('='), frac([txt(`(${fmt(G, 2)} + ${fmt(e, 4)}) ×`), v(fmt(gammaW, 2), 'gammaW')], [txt(`1 + ${fmt(e, 4)}`)]), txt('='), v(`${fmt(gammaSat, 2)} kN/m³`, 'na')] },
            ],
            answerLabel: 'Saturated Unit Weight, γsat', answerValue: fmt(gammaSat, 2), answerUnit: 'kN/m³',
            toonTip: { mood: 'happy', title: 'Quick Order Check', message: `γd (${fmt(gammaD, 2)}) < γ (${fmt(gamma, 1)}) < γsat (${fmt(gammaSat, 2)}) kN/m³!` },
          },
        ],
        finalSummary: [
          { label: 'Void Ratio (e)', value: fmt(e, 3), unit: 'ratio', theme: 'blue' },
          { label: 'Saturation (Sr)', value: fmt(Sr * 100, 2), unit: '%', theme: 'emerald' },
          { label: 'Saturated γsat', value: fmt(gammaSat, 2), unit: 'kN/m³', theme: 'purple' },
        ],
        diagram: {
          kind: 'phase',
          totalVolume: 1, volumeUnit: 'm³',
          vs, vw: Math.min(vv, Sr * vv), va: Math.max(0, vv - Sr * vv),
          ws: gammaD, ww: gamma - gammaD, weightUnit: 'kN', totalWeight: gamma,
          saturationPercent: Sr * 100, porosityPercent: vv * 100, voidRatio: e,
        },
        heroTip: { mood: 'tip', title: 'High Bulk Weight Hint', message: 'When γ = 20 kN/m³, the soil is dense and moist — expect a small e (~0.55) and high Sr (~88%)!' },
      };
    }

    default:
      throw new Error(`Unknown Part A/B problem id: ${id}`);
  }
}
