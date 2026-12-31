import type { ProblemId, ProblemParamsMap, SieveComputedRow, SolvedProblem } from '../types/soil';
import { PROBLEM_CATALOG, fmt, fmtClean, frac, txt, v } from './problemCatalog';
import { solvePartAB } from './solversPartAB';

function metaOf(id: ProblemId) {
  return PROBLEM_CATALOG.find((m) => m.id === id)!;
}

/** Log-linear interpolation to find grain size D corresponding to target % passing */
function interpolateD(rows: SieveComputedRow[], targetPassing: number): number {
  const sorted = [...rows].sort((a, b) => a.sizeMm - b.sizeMm);
  if (targetPassing <= sorted[0].percentPassing) return sorted[0].sizeMm;
  if (targetPassing >= sorted[sorted.length - 1].percentPassing) return sorted[sorted.length - 1].sizeMm;
  for (let i = 0; i < sorted.length - 1; i++) {
    const p1 = sorted[i].percentPassing;
    const p2 = sorted[i + 1].percentPassing;
    if (targetPassing >= p1 && targetPassing <= p2 && p2 !== p1) {
      const logD1 = Math.log10(sorted[i].sizeMm);
      const logD2 = Math.log10(sorted[i + 1].sizeMm);
      const t = (targetPassing - p1) / (p2 - p1);
      return Math.pow(10, logD1 + t * (logD2 - logD1));
    }
  }
  return sorted[0].sizeMm;
}

/** Log-linear interpolation to find % passing at a specific sieve size (e.g., 0.425 mm) */
function interpolatePassing(rows: SieveComputedRow[], targetSizeMm: number): number {
  const sorted = [...rows].sort((a, b) => a.sizeMm - b.sizeMm);
  if (targetSizeMm <= sorted[0].sizeMm) return sorted[0].percentPassing;
  if (targetSizeMm >= sorted[sorted.length - 1].sizeMm) return sorted[sorted.length - 1].percentPassing;
  const logT = Math.log10(targetSizeMm);
  for (let i = 0; i < sorted.length - 1; i++) {
    const d1 = sorted[i].sizeMm;
    const d2 = sorted[i + 1].sizeMm;
    if (targetSizeMm >= d1 && targetSizeMm <= d2 && d2 !== d1) {
      const t = (logT - Math.log10(d1)) / (Math.log10(d2) - Math.log10(d1));
      return sorted[i].percentPassing + t * (sorted[i + 1].percentPassing - sorted[i].percentPassing);
    }
  }
  return sorted[0].percentPassing;
}

export function solveUnit1Problem(
  id: ProblemId,
  p: ProblemParamsMap,
  gammaW: number
): SolvedProblem {
  switch (id) {
    /* ───────────────────── PART C — Q1 ───────────────────── */
    case 'C-Q1': {
      const wPct = Math.max(0, p.w ?? 17.5);
      const e = Math.max(0.05, p.e ?? 0.87);
      const G = Math.max(0.5, p.G ?? 2.69);
      const V = Math.max(0.5, p.V ?? 10);
      const w = wPct / 100;
      const Sr = (w * G) / e;
      const gammaD = (G * gammaW) / (1 + e);
      const gamma = gammaD * (1 + w);
      const gammaSat = ((G + e) * gammaW) / (1 + e);
      const waterToSat = (gammaSat - gamma) * V;
      const volWaterToSat = waterToSat / gammaW;
      const vs = V / (1 + e), vv = V - vs;
      return {
        meta: metaOf(id),
        title: 'Water Weight Required to Saturate 10 m³ of Soil',
        questionStatement: `A partially saturated soil has w = ${fmtClean(wPct, 1)}%, void ratio e = ${fmt(e, 2)}, and G = ${fmt(G, 2)}. Find Sr, bulk unit weight (γ), dry unit weight (γd), and weight of water required to saturate ${fmtClean(V)} m³ of soil.`,
        customFields: [
          { key: 'w', label: 'Water Content w', unit: '%', step: 0.5, min: 0, max: 60 },
          { key: 'e', label: 'Void Ratio e', step: 0.01, min: 0.2, max: 2.5 },
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
          { key: 'V', label: 'Soil Volume V', unit: 'm³', step: 1, min: 1, max: 1000 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'w, e, G, V', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: Sr', subtitle: `${fmt(Sr * 100, 1)}%`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: γd & γ', subtitle: `${fmt(gammaD, 2)}/${fmt(gamma, 2)}`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: γsat', subtitle: `${fmt(gammaSat, 2)}`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-4', targetSectionId: 'step-4', title: 'Step 4: Water', subtitle: `${fmt(waterToSat, 2)} kN`, theme: 'orange', stepIndex: 4 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: '4 Results', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'w', name: 'Water Content', colorKey: 'w', rawDisplay: `${fmtClean(wPct, 1)} %`, convertedDisplay: fmt(w, 4) },
          { id: 'g2', symbol: 'e', name: 'Void Ratio', colorKey: 'e', rawDisplay: fmt(e, 2) },
          { id: 'g3', symbol: 'G', name: 'Specific Gravity', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g4', symbol: 'V', name: 'Volume to Saturate', colorKey: 'V', rawDisplay: `${fmtClean(V)} m³` },
          { id: 'g5', symbol: 'γ', symbolSub: 'w', name: 'Unit Weight of Water', colorKey: 'gammaW', rawDisplay: `${fmt(gammaW, 2)} kN/m³`, isConstant: true },
        ],
        steps: [
          {
            id: 'step-1', partLabel: 'Step 1', shortTitle: 'Saturation', heading: 'Calculate Degree of Saturation (Sr)', theme: 'blue',
            formulaTokens: [v('S', 'S', 'r'), txt('='), frac([v('w', 'w'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('× 100%')],
            legend: [{ symbol: 'S', symbolSub: 'r', name: 'Degree of saturation', unit: '%', colorKey: 'S' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('S', 'S', 'r'), txt('='), frac([v(fmt(w, 3), 'w'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 2), 'e')]), txt('× 100% ='), v(`${fmt(Sr * 100, 2)} %`, 'S')] },
            ],
            answerLabel: 'Degree of Saturation, Sr', answerValue: fmt(Sr * 100, 2), answerUnit: '%',
            toonTip: { mood: 'tip', title: 'Air Remaining', message: `${fmt(Math.max(0, 100 - Sr * 100), 2)}% of voids are still filled with air and need water!` },
          },
          {
            id: 'step-2', partLabel: 'Step 2', shortTitle: 'γd & γ', heading: 'Calculate Dry (γd) & Bulk Unit Weight (γ)', theme: 'emerald',
            formulaTokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [txt('1 +'), v('e', 'e')]), txt('   ,   '), v('γ', 'gamma'), txt('='), v('γ', 'gammaD', 'd'), txt('(1 +'), v('w', 'w'), txt(')')],
            legend: [{ symbol: 'γ', symbolSub: 'd', name: 'Dry unit weight', unit: 'kN/m³', colorKey: 'gammaD' }, { symbol: 'γ', name: 'Bulk unit weight', unit: 'kN/m³', colorKey: 'gamma' }],
            calculationLines: [
              { label: 'Dry γd', tokens: [v('γ', 'gammaD', 'd'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [txt(`1 + ${fmt(e, 2)}`)]), txt('='), v(`${fmt(gammaD, 2)} kN/m³`, 'gammaD')] },
              { label: 'Bulk γ', tokens: [v('γ', 'gamma'), txt('='), v(fmt(gammaD, 2), 'gammaD'), txt(`× (1 + ${fmt(w, 3)}) =`), v(`${fmt(gamma, 2)} kN/m³`, 'gamma')] },
            ],
            answerLabel: 'γd and γ', answerValue: fmt(gamma, 2), answerUnit: `γd = ${fmt(gammaD, 2)} kN/m³`,
            toonTip: { mood: 'calc', title: 'Verify Formula', message: `[(G + Sr·e)/(1+e)]·γw = ${fmt(((G + Sr * e) * gammaW) / (1 + e), 2)} kN/m³. Exact match!` },
          },
          {
            id: 'step-3', partLabel: 'Step 3', shortTitle: 'Saturated γsat', heading: 'Calculate Saturated Unit Weight (γsat)', theme: 'purple',
            formulaTokens: [v('γ', 'na', 'sat'), txt('='), frac([txt('('), v('G', 'G'), txt('+'), v('e', 'e'), txt(') ·'), v('γ', 'gammaW', 'w')], [txt('1 +'), v('e', 'e')])],
            legend: [{ symbol: 'γ', symbolSub: 'sat', name: 'Saturated unit weight', unit: 'kN/m³', colorKey: 'na' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('γ', 'na', 'sat'), txt('='), frac([txt(`(${fmt(G, 2)} + ${fmt(e, 2)}) ×`), v(fmt(gammaW, 2), 'gammaW')], [txt(`1 + ${fmt(e, 2)}`)]), txt('='), v(`${fmt(gammaSat, 2)} kN/m³`, 'na')] },
            ],
            answerLabel: 'Saturated Unit Weight, γsat', answerValue: fmt(gammaSat, 2), answerUnit: 'kN/m³',
            toonTip: { mood: 'tip', title: 'Difference = Water Added/m³', message: `Each m³ needs γsat − γ = ${fmt(gammaSat - gamma, 3)} kN of water to fill all air voids!` },
          },
          {
            id: 'step-4', partLabel: 'Step 4', shortTitle: 'Water for 10 m³', heading: `Weight of Water to Saturate ${fmtClean(V)} m³`, theme: 'orange',
            formulaTokens: [v('W', 'w', 'add'), txt('= ('), v('γ', 'na', 'sat'), txt('−'), v('γ', 'gamma'), txt(') ·'), v('V', 'V')],
            legend: [{ symbol: 'W', symbolSub: 'add', name: 'Additional water weight', unit: 'kN', colorKey: 'w' }],
            calculationLines: [
              { label: 'Total weight', tokens: [v('W', 'w', 'add'), txt(`= (${fmt(gammaSat, 3)} − ${fmt(gamma, 3)}) ×`), v(fmtClean(V), 'V'), txt('='), v(`${fmt(waterToSat, 2)} kN`, 'w')] },
              { label: 'In litres', tokens: [v('V', 'V', 'add'), txt('='), frac([v(fmt(waterToSat, 2), 'w')], [v(fmt(gammaW, 2), 'gammaW')]), txt('='), v(`${fmt(volWaterToSat, 3)} m³ (${fmt(volWaterToSat * 1000, 0)} L)`, 'V')] },
            ],
            answerLabel: `Water Needed (${fmtClean(V)} m³)`, answerValue: fmt(waterToSat, 2), answerUnit: `kN (${fmt(volWaterToSat * 1000, 0)} L)`,
            toonTip: { mood: 'happy', title: 'Cross-Check via Air Volume!', message: `Va = (1−Sr)·[e/(1+e)]·V = ${fmt(Math.max(0, (1 - Sr) * vv), 3)} m³ → matches V_add!` },
          },
        ],
        finalSummary: [
          { label: 'Saturation (Sr)', value: fmt(Sr * 100, 2), unit: '%', theme: 'blue' },
          { label: 'Bulk γ', value: fmt(gamma, 2), unit: 'kN/m³', theme: 'emerald' },
          { label: 'Dry γd', value: fmt(gammaD, 2), unit: 'kN/m³', theme: 'purple' },
          { label: `Water for ${fmtClean(V)} m³`, value: fmt(waterToSat, 2), unit: 'kN', theme: 'orange' },
        ],
        diagram: {
          kind: 'phase',
          title: `3-Phase Block (${fmtClean(V)} m³ Total)`,
          totalVolume: V, volumeUnit: 'm³',
          vs, vw: Math.min(vv, Sr * vv), va: Math.max(0, vv - Sr * vv),
          ws: gammaD * V, ww: (gamma - gammaD) * V, weightUnit: 'kN', totalWeight: gamma * V,
          saturationPercent: Sr * 100, porosityPercent: (vv / V) * 100, voidRatio: e,
          compareState: {
            labelA: 'Initial',
            labelB: 'Saturated (100%)',
            vwB: vv, vaB: 0, wwB: vv * gammaW, totalWeightB: gammaSat * V, satPctB: 100,
          },
        },
        heroTip: { mood: 'tip', title: '15-Mark Shortcut', message: 'Water weight = (γsat − γ) × V. Always check it equals Va × γw!' },
      };
    }

    /* ───────────────────── PART C — Q2 ───────────────────── */
    case 'C-Q2': {
      const sieves = [
        { sizeMm: 2.0, label: '2.0 mm', retainedG: Math.max(0, p.r2000 ?? 10) },
        { sizeMm: 1.4, label: '1.4 mm', retainedG: Math.max(0, p.r1400 ?? 18) },
        { sizeMm: 1.0, label: '1.0 mm', retainedG: Math.max(0, p.r1000 ?? 60) },
        { sizeMm: 0.5, label: '500 µm', retainedG: Math.max(0, p.r500 ?? 135) },
        { sizeMm: 0.25, label: '250 µm', retainedG: Math.max(0, p.r250 ?? 145) },
        { sizeMm: 0.125, label: '125 µm', retainedG: Math.max(0, p.r125 ?? 56) },
        { sizeMm: 0.075, label: '75 µm', retainedG: Math.max(0, p.r75 ?? 45) },
      ];
      const panG = Math.max(0, p.rPan ?? 31);
      const totalG = sieves.reduce((s, r) => s + r.retainedG, 0) + panG || 500;

      let cumRetPct = 0;
      const rows: SieveComputedRow[] = sieves.map((s) => {
        const pctRet = (s.retainedG / totalG) * 100;
        cumRetPct += pctRet;
        const pctPass = Math.max(0, 100 - cumRetPct);
        return {
          sizeMm: s.sizeMm,
          label: s.label,
          retainedG: s.retainedG,
          percentRetained: pctRet,
          cumPercentRetained: cumRetPct,
          percentPassing: pctPass,
        };
      });

      const d10 = interpolateD(rows, 10);
      const d30 = interpolateD(rows, 30);
      const d60 = interpolateD(rows, 60);
      const cu = d10 > 0 ? d60 / d10 : 0;
      const cc = d10 > 0 && d60 > 0 ? (d30 * d30) / (d10 * d60) : 0;

      const pass475 = 100; // All passed 2.0mm+ except none recorded above 2.0mm
      const pass200 = interpolatePassing(rows, 2.0);
      const pass0425 = interpolatePassing(rows, 0.425);
      const pass0075 = rows[rows.length - 1].percentPassing;

      const gravelPct = Math.max(0, 100 - pass475);
      const coarseSandPct = Math.max(0, pass475 - pass200);
      const mediumSandPct = Math.max(0, pass200 - pass0425);
      const fineSandPct = Math.max(0, pass0425 - pass0075);
      const finesPct = pass0075;

      const isWellGraded = cu >= 6 && cc >= 1 && cc <= 3;
      const baseSym = isWellGraded ? 'SW' : 'SP';
      const classification = finesPct < 5 ? baseSym : finesPct <= 12 ? `${baseSym}–SM` : 'SM';

      return {
        meta: metaOf(id),
        title: 'Sieve Analysis, Grain-Size Curve & IS 1498 Classification',
        questionStatement: `A ${fmtClean(totalG)} g dry soil sample is sieved: 2 mm (${fmtClean(sieves[0].retainedG)} g), 1.4 mm (${fmtClean(sieves[1].retainedG)} g), 1 mm (${fmtClean(sieves[2].retainedG)} g), 500 µm (${fmtClean(sieves[3].retainedG)} g), 250 µm (${fmtClean(sieves[4].retainedG)} g), 125 µm (${fmtClean(sieves[5].retainedG)} g), 75 µm (${fmtClean(sieves[6].retainedG)} g), and Pan (${fmtClean(panG)} g). Plot the semi-log grain-size curve, find fractions per IS 1498, compute Cu & Cc, and classify the soil.`,
        customFields: [
          { key: 'r2000', label: '2.0 mm (g)', step: 1, min: 0, max: 300 },
          { key: 'r1400', label: '1.4 mm (g)', step: 1, min: 0, max: 300 },
          { key: 'r1000', label: '1.0 mm (g)', step: 1, min: 0, max: 300 },
          { key: 'r500', label: '500 µm (g)', step: 1, min: 0, max: 300 },
          { key: 'r250', label: '250 µm (g)', step: 1, min: 0, max: 300 },
          { key: 'r125', label: '125 µm (g)', step: 1, min: 0, max: 300 },
          { key: 'r75', label: '75 µm (g)', step: 1, min: 0, max: 300 },
          { key: 'rPan', label: 'Pan (g)', step: 1, min: 0, max: 300 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: `${fmtClean(totalG)} g Sample`, theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: '1. D10, D30, D60', subtitle: `${fmt(d10, 3)} / ${fmt(d60, 3)}`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: '2. Cu & Cc', subtitle: `${fmt(cu, 2)} / ${fmt(cc, 2)}`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: '3. IS Fractions', subtitle: `Fines ${fmt(finesPct, 1)}%`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-4', targetSectionId: 'step-4', title: '4. Classify', subtitle: classification, theme: 'orange', stepIndex: 4 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: classification, theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'M', symbolSub: 'total', name: 'Total Dry Soil Mass', colorKey: 'W', rawDisplay: `${fmtClean(totalG)} g` },
          { id: 'g2', symbol: 'Pan', name: 'Mass Passing 75 µm (Silt & Clay)', colorKey: 'na', rawDisplay: `${fmtClean(panG)} g`, convertedDisplay: `${fmt(finesPct, 1)}% fines` },
          { id: 'g3', symbol: 'IS', name: 'IS 1498 Sand Boundaries', colorKey: 'D', rawDisplay: '4.75 · 2.0 · 0.425 · 0.075 mm', isConstant: true },
        ],
        steps: [
          {
            id: 'step-1', partLabel: 'Step 1', shortTitle: 'Effective Diameters', heading: 'Read D10, D30, D60 from Semi-Log Curve (Log Interpolation)', theme: 'blue',
            formulaTokens: [txt('log(D) = log(D1) + '), frac([txt('% − %1')], [txt('%2 − %1')]), txt('· [log(D2) − log(D1)]')],
            legend: [
              { symbol: 'D', symbolSub: '10', name: 'Effective size (10% finer)', unit: 'mm', colorKey: 'D' },
              { symbol: 'D', symbolSub: '30', name: '30% finer diameter', unit: 'mm', colorKey: 'D' },
              { symbol: 'D', symbolSub: '60', name: '60% finer diameter', unit: 'mm', colorKey: 'D' },
            ],
            calculationLines: [
              { label: 'D10 (10% finer)', tokens: [v('D', 'D', '10'), txt('='), v(`${fmt(d10, 3)} mm`, 'D')] },
              { label: 'D30 (30% finer)', tokens: [v('D', 'D', '30'), txt('='), v(`${fmt(d30, 3)} mm`, 'D')] },
              { label: 'D60 (60% finer)', tokens: [v('D', 'D', '60'), txt('='), v(`${fmt(d60, 3)} mm`, 'D')] },
            ],
            answerLabel: 'D10 · D30 · D60', answerValue: `${fmt(d10, 3)} mm`, answerUnit: `D30=${fmt(d30, 3)} · D60=${fmt(d60, 3)}`,
            toonTip: { mood: 'tip', title: 'Semi-Log Graph!', message: 'Always read D10, D30, D60 on a LOG horizontal axis — linear interpolation slightly overestimates them!' },
          },
          {
            id: 'step-2', partLabel: 'Step 2', shortTitle: 'Cu & Cc', heading: 'Calculate Uniformity (Cu) & Curvature (Cc) Coefficients', theme: 'emerald',
            formulaTokens: [v('C', 'Cu', 'u'), txt('='), frac([v('D', 'D', '60')], [v('D', 'D', '10')]), txt('   ,   '), v('C', 'e', 'c'), txt('='), frac([v('D', 'D', '30', '2')], [v('D', 'D', '10'), txt('·'), v('D', 'D', '60')])],
            legend: [{ symbol: 'C', symbolSub: 'u', name: 'Uniformity coefficient', unit: '—', colorKey: 'Cu' }, { symbol: 'C', symbolSub: 'c', name: 'Curvature coefficient', unit: '—', colorKey: 'e' }],
            calculationLines: [
              { label: 'Cu', tokens: [v('C', 'Cu', 'u'), txt('='), frac([v(fmt(d60, 3), 'D')], [v(fmt(d10, 3), 'D')]), txt('='), v(fmt(cu, 2), 'Cu')] },
              { label: 'Cc', tokens: [v('C', 'e', 'c'), txt('='), frac([v(`${fmt(d30, 3)}²`, 'D')], [v(fmt(d10, 3), 'D'), txt('×'), v(fmt(d60, 3), 'D')]), txt('='), v(fmt(cc, 2), 'e')] },
            ],
            answerLabel: 'Cu and Cc', answerValue: `Cu = ${fmt(cu, 2)}`, answerUnit: `Cc = ${fmt(cc, 2)}`,
            toonTip: { mood: 'calc', title: 'Right on the Sand Edge!', message: isWellGraded ? `Cu (${fmt(cu, 2)}) ≥ 6 AND 1 ≤ Cc (${fmt(cc, 2)}) ≤ 3 → Well-graded Sand!` : 'Fails well-graded sand criteria → Poorly graded Sand (SP).' },
          },
          {
            id: 'step-3', partLabel: 'Step 3', shortTitle: 'IS 1498 Fractions', heading: 'Determine Particle-Size Fractions per IS 1498', theme: 'purple',
            formulaTokens: [txt('Gravel > 4.75  |  Coarse S: 2–4.75  |  Medium S: 0.425–2  |  Fine S: 0.075–0.425 mm')],
            legend: [{ symbol: '0.425', name: `Log-interpolated passing = ${fmt(pass0425, 1)}%`, unit: 'mm', colorKey: 'V' }],
            calculationLines: [
              { label: 'Gravel & Coarse', tokens: [txt('Gravel ='), v(`${fmt(gravelPct, 1)}%`, 'G'), txt('  ·  Coarse Sand ='), v(`${fmt(coarseSandPct, 1)}%`, 'V')] },
              { label: 'Med & Fine Sand', tokens: [txt('Medium Sand ='), v(`${fmt(mediumSandPct, 1)}%`, 'D'), txt('  ·  Fine Sand ='), v(`${fmt(fineSandPct, 1)}%`, 'S')] },
              { label: 'Silt + Clay', tokens: [txt('Fines (< 75 µm) ='), v(`${fmt(finesPct, 1)}%`, 'na')] },
            ],
            answerLabel: 'Total Sand Fraction', answerValue: `${fmt(100 - gravelPct - finesPct, 1)}%`, answerUnit: `Fines = ${fmt(finesPct, 1)}%`,
            toonTip: { mood: 'tip', title: 'Sum Check = 100%', message: `Verify: ${fmt(gravelPct, 1)} + ${fmt(coarseSandPct, 1)} + ${fmt(mediumSandPct, 1)} + ${fmt(fineSandPct, 1)} + ${fmt(finesPct, 1)} = 100.0%!` },
          },
          {
            id: 'step-4', partLabel: 'Step 4', shortTitle: 'Classification', heading: 'Final IS 1498 Soil Classification', theme: 'orange',
            formulaTokens: [txt('Fines < 5%: SW/SP  |  5–12%: Dual Symbol  |  > 12%: SM/SC')],
            legend: [{ symbol: 'SW–SM', name: 'Well-graded sand with silt (dual symbol for 5–12% fines)', unit: '—', colorKey: 'Cu' }],
            calculationLines: [
              { label: 'Decision', tokens: [txt(`Predominantly Sand (${fmt(100 - finesPct, 1)}%), ${isWellGraded ? 'well-graded' : 'poorly-graded'} with ${fmt(finesPct, 1)}% fines →`), v(classification, 'Cu')] },
            ],
            answerLabel: 'IS 1498 Classification', answerValue: classification, answerUnit: isWellGraded ? 'Well-Graded Sand w/ Silt' : 'Poorly-Graded Sand',
            answerSubNote: 'Note: Atterberg limits of the 6.2% fines are not given; SM assumed non-plastic (if IP > 7%, SW–SC).',
            toonTip: { mood: 'happy', title: 'Dual Symbol Caught!', message: `Because fines = ${fmt(finesPct, 1)}% falls between 5% and 12%, IS 1498 uses the dual symbol ${classification}!` },
          },
        ],
        finalSummary: [
          { label: 'D10 / D30 / D60', value: `${fmt(d10, 2)}/${fmt(d30, 2)}/${fmt(d60, 2)}`, unit: 'mm', theme: 'blue' },
          { label: 'Cu / Cc', value: `${fmt(cu, 2)} / ${fmt(cc, 2)}`, unit: 'ratio', theme: 'emerald' },
          { label: 'Sand / Fines', value: `${fmt(100 - gravelPct - finesPct, 1)}% / ${fmt(finesPct, 1)}%`, unit: 'IS 1498', theme: 'purple' },
          { label: 'Soil Group', value: classification, unit: 'Symbol', theme: 'orange' },
        ],
        diagram: {
          kind: 'grain-size',
          totalMassG: totalG,
          rows,
          d10, d30, d60, cu, cc,
          gravelPct, coarseSandPct, mediumSandPct, fineSandPct, finesPct,
          classification,
        },
        heroTip: { mood: 'tip', title: 'Inspect the Semi-Log Curve', message: 'Every dot plots exact % passing against sieve size on a log scale, with vertical guides marking D10, D30, and D60!' },
      };
    }

    /* ───────────────────── PART C — Q3 ───────────────────── */
    case 'C-Q3': {
      const G = Math.max(0.5, p.G ?? 2.7);
      const eb = Math.max(0.05, p.eb ?? 0.65);
      const wbPct = Math.max(0, p.wb ?? 15);
      const Ve = Math.max(10, p.Ve ?? 8000);
      const gammaDe = Math.max(5, p.gammaDe ?? 18);
      const wePct = Math.max(0, p.we ?? 18);
      const wb = wbPct / 100, we = wePct / 100;
      const WsTotal = gammaDe * Ve;
      const gammaDb = (G * gammaW) / (1 + eb);
      const Vb = WsTotal / gammaDb;
      const ee = (G * gammaW) / gammaDe - 1;
      const dWwPerM3 = (we - wb) * gammaDe;
      const dVwPerM3 = dWwPerM3 / gammaW;
      const totalWaterL = dVwPerM3 * Ve * 1000;
      return {
        meta: metaOf(id),
        title: 'Embankment Borrow Volume & Extra Water Needed',
        questionStatement: `Borrow area soil has G = ${fmt(G, 2)}, e = ${fmt(eb, 2)}, and w = ${fmtClean(wbPct)}%. An embankment of volume ${fmtClean(Ve)} m³ is compacted to γd = ${fmt(gammaDe, 1)} kN/m³ at w = ${fmtClean(wePct)}%. Calculate the required borrow soil volume and additional water required per m³ of compacted soil.`,
        customFields: [
          { key: 'G', label: 'Specific Gravity G', step: 0.01, min: 2, max: 3.2 },
          { key: 'eb', label: 'Borrow Void Ratio eb', step: 0.01, min: 0.2, max: 1.8 },
          { key: 'wb', label: 'Borrow Water wb', unit: '%', step: 1, min: 0, max: 40 },
          { key: 'Ve', label: 'Embankment Vol Ve', unit: 'm³', step: 500, min: 500, max: 50000 },
          { key: 'gammaDe', label: 'Fill γd,emb', unit: 'kN/m³', step: 0.2, min: 12, max: 23 },
          { key: 'we', label: 'Fill Water we', unit: '%', step: 1, min: 0, max: 45 },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'Borrow & Fill', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: γdb', subtitle: `${fmt(gammaDb, 2)} kN/m³`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: Borrow Vb', subtitle: `${fmt(Vb, 0)} m³`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: Extra Water', subtitle: `${fmt(dVwPerM3 * 1000, 1)} L/m³`, theme: 'purple', stepIndex: 3 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: 'Vb & Water', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'G', name: 'Specific Gravity of Solids', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g2', symbol: 'e', symbolSub: 'b', name: 'Borrow Area Void Ratio', colorKey: 'e', rawDisplay: fmt(eb, 2) },
          { id: 'g3', symbol: 'w', symbolSub: 'b', name: 'Borrow Area Water Content', colorKey: 'w', rawDisplay: `${fmtClean(wbPct)} %`, convertedDisplay: fmt(wb, 2) },
          { id: 'g4', symbol: 'V', symbolSub: 'e', name: 'Embankment Compacted Volume', colorKey: 'V', rawDisplay: `${fmtClean(Ve)} m³` },
          { id: 'g5', symbol: 'γ', symbolSub: 'de', name: 'Embankment Dry Unit Weight', colorKey: 'gammaD', rawDisplay: `${fmt(gammaDe, 1)} kN/m³` },
          { id: 'g6', symbol: 'w', symbolSub: 'e', name: 'Embankment Water Content', colorKey: 'S', rawDisplay: `${fmtClean(wePct)} %`, convertedDisplay: fmt(we, 2) },
        ],
        steps: [
          {
            id: 'step-1', partLabel: 'Step 1', shortTitle: 'Borrow γdb', heading: 'Calculate Borrow Area Dry Unit Weight (γdb)', theme: 'blue',
            formulaTokens: [v('γ', 'gammaD', 'db'), txt('='), frac([v('G', 'G'), txt('·'), v('γ', 'gammaW', 'w')], [txt('1 +'), v('e', 'e', 'b')])],
            legend: [{ symbol: 'γ', symbolSub: 'db', name: 'Borrow pit dry unit weight', unit: 'kN/m³', colorKey: 'gammaD' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('γ', 'gammaD', 'db'), txt('='), frac([v(fmt(G, 2), 'G'), txt('×'), v(fmt(gammaW, 2), 'gammaW')], [txt(`1 + ${fmt(eb, 2)}`)]), txt('='), v(`${fmt(gammaDb, 3)} kN/m³`, 'gammaD')] },
            ],
            answerLabel: 'Borrow Dry Unit Weight, γdb', answerValue: fmt(gammaDb, 2), answerUnit: 'kN/m³',
            toonTip: { mood: 'tip', title: 'Loose vs Dense', message: `Borrow γdb (${fmt(gammaDb, 2)}) < Embankment γde (${fmt(gammaDe, 1)}) — so you MUST dig more than ${fmtClean(Ve)} m³!` },
          },
          {
            id: 'step-2', partLabel: 'Step 2', shortTitle: 'Borrow Volume Vb', heading: 'Equate Dry Solids Weight (Ws) to Find Borrow Volume (Vb)', theme: 'emerald',
            formulaTokens: [v('γ', 'gammaD', 'db'), txt('·'), v('V', 'V', 'b'), txt('='), v('γ', 'gammaD', 'de'), txt('·'), v('V', 'V', 'e'), txt('   ⇒   '), v('V', 'V', 'b'), txt('='), frac([v('γ', 'gammaD', 'de'), txt('·'), v('V', 'V', 'e')], [v('γ', 'gammaD', 'db')])],
            legend: [{ symbol: 'V', symbolSub: 'b', name: 'Required borrow pit excavation', unit: 'm³', colorKey: 'V' }],
            calculationLines: [
              { label: 'Total dry Ws', tokens: [v('W', 'W', 's'), txt('='), v(fmt(gammaDe, 1), 'gammaD'), txt('×'), v(fmtClean(Ve), 'V'), txt('='), v(`${fmt(WsTotal, 0)} kN`, 'W')] },
              { label: 'Borrow Vb', tokens: [v('V', 'V', 'b'), txt('='), frac([v(fmt(WsTotal, 0), 'W')], [v(fmt(gammaDb, 3), 'gammaD')]), txt('='), v(`${fmt(Vb, 2)} m³`, 'V')] },
            ],
            answerLabel: 'Required Borrow Volume, Vb', answerValue: fmt(Vb, 1), answerUnit: 'm³',
            answerSubNote: `Extra excavation over fill volume = ${fmt(Vb - Ve, 1)} m³`,
            toonTip: { mood: 'happy', title: 'Exact Mass Balance!', message: 'Equating Ws = γdb·Vb = γde·Ve solves every borrow-to-embankment problem in 2 lines!' },
          },
          {
            id: 'step-3', partLabel: 'Step 3', shortTitle: 'Extra Water/m³', heading: 'Calculate Additional Water per m³ of Compacted Fill', theme: 'purple',
            formulaTokens: [v('ΔW', 'w', 'w'), txt('= ('), v('w', 'S', 'e'), txt('−'), v('w', 'w', 'b'), txt(') ·'), v('γ', 'gammaD', 'de')],
            legend: [{ symbol: 'ΔW', symbolSub: 'w', name: 'Added water per m³', unit: 'kN/m³', colorKey: 'w' }],
            calculationLines: [
              { label: 'Weight per m³', tokens: [v('ΔW', 'w', 'w'), txt(`= (${fmt(we, 2)} − ${fmt(wb, 2)}) ×`), v(fmt(gammaDe, 1), 'gammaD'), txt('='), v(`${fmt(dWwPerM3, 3)} kN/m³`, 'w')] },
              { label: 'Litres per m³', tokens: [v('ΔV', 'V', 'w'), txt('='), frac([v(fmt(dWwPerM3, 3), 'w')], [v(fmt(gammaW, 2), 'gammaW')]), txt('='), v(`${fmt(dVwPerM3 * 1000, 2)} L/m³`, 'V')] },
              { label: 'Total project', tokens: [txt(`${fmtClean(Ve)} m³ × ${fmt(dVwPerM3 * 1000, 2)} L/m³ =`), v(`${fmt(totalWaterL / 1000, 1)} m³ (${fmt(totalWaterL, 0)} L)`, 'V')] },
            ],
            answerLabel: 'Extra Water per m³', answerValue: `${fmt(dVwPerM3 * 1000, 2)} L`, answerUnit: `${fmt(dWwPerM3, 2)} kN/m³`,
            toonTip: { mood: 'calc', title: 'Watch Which γd!', message: 'Use embankment γde (18 kN/m³) since the question asks for water per m³ of COMPACTED soil!' },
          },
        ],
        finalSummary: [
          { label: 'Borrow γdb', value: fmt(gammaDb, 2), unit: 'kN/m³', theme: 'blue' },
          { label: 'Borrow Volume (Vb)', value: fmt(Vb, 1), unit: 'm³', theme: 'emerald' },
          { label: 'Water Added / m³', value: fmt(dVwPerM3 * 1000, 2), unit: 'L/m³', theme: 'purple' },
          { label: 'Total Project Water', value: fmt(totalWaterL / 1000, 1), unit: 'm³', theme: 'orange' },
        ],
        diagram: {
          kind: 'borrow',
          borrowTitle: 'Borrow Area',
          fillTitle: 'Compacted Embankment',
          borrowV: Vb, borrowE: eb, borrowW: wbPct, borrowGammaD: gammaDb,
          solidsV: Vb / (1 + eb),
          fillV: Ve, fillE: ee, fillW: wePct, fillGammaD: gammaDe,
          waterAddedLabel: 'Water Added per m³',
          waterAddedValue: `${fmt(dVwPerM3 * 1000, 1)} L/m³`,
        },
        heroTip: { mood: 'tip', title: 'Remember Constant Ws!', message: 'Dry solids weight Ws = 144,000 kN travels untouched from borrow pit to embankment!' },
      };
    }

    /* ───────────────────── PART C — Q4 ───────────────────── */
    case 'C-Q4': {
      const mClay = Math.max(10, p.mClay ?? 690);
      const mCoated = Math.max(mClay + 0.1, p.mCoated ?? 697.5);
      const vDisp = Math.max(10, p.vDisp ?? 355);
      const wPct = Math.max(0, p.w ?? 18);
      const G = Math.max(0.5, p.G ?? 2.7);
      const Gwax = Math.max(0.3, p.Gwax ?? 0.89);
      const rhoW = Math.max(0.5, p.rhoW ?? 1.0);
      const w = wPct / 100;
      const mWax = mCoated - mClay;
      const vWax = mWax / (Gwax * rhoW);
      const vSoil = Math.max(1, vDisp - vWax);
      const rho = mClay / vSoil;
      const rhoD = rho / (1 + w);
      const e = (G * rhoW) / rhoD - 1;
      const Sr = (w * G) / e;
      return {
        meta: metaOf(id),
        title: 'Paraffin Wax Immersion Test: ρ, ρd, e & Sr',
        questionStatement: `In a paraffin wax immersion test, wet clay mass = ${fmtClean(mClay, 1)} g, clay + wax mass = ${fmtClean(mCoated, 1)} g, displaced water volume = ${fmtClean(vDisp, 1)} ml, water content w = ${fmtClean(wPct)}%, G = ${fmt(G, 2)}, and Gwax = ${fmt(Gwax, 2)}. Determine bulk density (ρ), dry density (ρd), void ratio (e), and degree of saturation (Sr).`,
        customFields: [
          { key: 'mClay', label: 'Wet Clay Mass', unit: 'g', step: 5, min: 100, max: 2000 },
          { key: 'mCoated', label: 'Clay + Wax Mass', unit: 'g', step: 0.5, min: 100, max: 2100 },
          { key: 'vDisp', label: 'Displaced Water', unit: 'ml', step: 1, min: 50, max: 1500 },
          { key: 'w', label: 'Water Content w', unit: '%', step: 1, min: 0, max: 60 },
          { key: 'G', label: 'Soil G', step: 0.01, min: 2, max: 3.2 },
          { key: 'Gwax', label: 'Wax Gwax', step: 0.01, min: 0.7, max: 1.1 },
          { key: 'rhoW', label: 'Water Density ρw', unit: 'g/cc', step: 0.01, min: 0.9, max: 1.1, presets: [1.0, 0.998] },
        ],
        flowchartNodes: [
          { id: 'fn-given', targetSectionId: 'section-given', title: 'Given Data', subtitle: 'Wax & Immersion', theme: 'teal' },
          { id: 'fn-1', targetSectionId: 'step-1', title: 'Step 1: Soil V', subtitle: `${fmt(vSoil, 1)} cc`, theme: 'blue', stepIndex: 1 },
          { id: 'fn-2', targetSectionId: 'step-2', title: 'Step 2: ρ & ρd', subtitle: `${fmt(rho, 2)}/${fmt(rhoD, 2)}`, theme: 'emerald', stepIndex: 2 },
          { id: 'fn-3', targetSectionId: 'step-3', title: 'Step 3: e', subtitle: fmt(e, 3), theme: 'purple', stepIndex: 3 },
          { id: 'fn-4', targetSectionId: 'step-4', title: 'Step 4: Sr', subtitle: `${fmt(Sr * 100, 1)}%`, theme: 'orange', stepIndex: 4 },
          { id: 'fn-final', targetSectionId: 'section-final', title: 'Final Summary', subtitle: '4 Results', theme: 'slate' },
        ],
        givenData: [
          { id: 'g1', symbol: 'M', name: 'Mass of Wet Clay Chunk', colorKey: 'W', rawDisplay: `${fmtClean(mClay, 1)} g` },
          { id: 'g2', symbol: 'M', symbolSub: 'c+w', name: 'Mass of Clay + Paraffin Wax', colorKey: 'G', rawDisplay: `${fmtClean(mCoated, 1)} g`, convertedDisplay: `Wax = ${fmt(mWax, 2)} g` },
          { id: 'g3', symbol: 'V', symbolSub: 'disp', name: 'Volume of Displaced Water', colorKey: 'V', rawDisplay: `${fmtClean(vDisp, 1)} ml`, convertedDisplay: `${fmtClean(vDisp, 1)} cc` },
          { id: 'g4', symbol: 'w', name: 'Water Content', colorKey: 'w', rawDisplay: `${fmtClean(wPct)} %`, convertedDisplay: fmt(w, 2) },
          { id: 'g5', symbol: 'G', name: 'Specific Gravity of Soil', colorKey: 'G', rawDisplay: fmt(G, 2) },
          { id: 'g6', symbol: 'G', symbolSub: 'wax', name: 'Specific Gravity of Paraffin Wax', colorKey: 'gammaW', rawDisplay: fmt(Gwax, 2) },
        ],
        steps: [
          {
            id: 'step-1', partLabel: 'Step 1', shortTitle: 'Net Soil Volume', heading: 'Subtract Wax Volume to Find True Soil Volume (V)', theme: 'blue',
            formulaTokens: [v('V', 'V', 'wax'), txt('='), frac([v('M', 'G', 'wax')], [v('G', 'gammaW', 'wax'), txt('· ρw')]), txt('   ,   '), v('V', 'V'), txt('='), v('V', 'V', 'disp'), txt('−'), v('V', 'V', 'wax')],
            legend: [{ symbol: 'V', symbolSub: 'wax', name: 'Volume of paraffin coat', unit: 'cc', colorKey: 'V' }, { symbol: 'V', name: 'True volume of clay sample', unit: 'cc', colorKey: 'V' }],
            calculationLines: [
              { label: 'Wax mass', tokens: [v('M', 'G', 'wax'), txt(`= ${fmtClean(mCoated, 1)} − ${fmtClean(mClay, 1)} =`), v(`${fmt(mWax, 2)} g`, 'G')] },
              { label: 'Wax volume', tokens: [v('V', 'V', 'wax'), txt('='), frac([v(fmt(mWax, 2), 'G')], [v(fmt(Gwax, 2), 'gammaW'), txt('× 1')]), txt('='), v(`${fmt(vWax, 3)} cc`, 'V')] },
              { label: 'Soil volume', tokens: [v('V', 'V'), txt(`= ${fmtClean(vDisp, 1)} − ${fmt(vWax, 3)} =`), v(`${fmt(vSoil, 3)} cc`, 'V')] },
            ],
            answerLabel: 'True Volume of Clay, V', answerValue: fmt(vSoil, 2), answerUnit: 'cc',
            toonTip: { mood: 'tip', title: 'Don’t Forget the Wax!', message: 'Wax floats (Gwax = 0.89 < 1), so 7.5 g of wax takes up MORE volume (8.43 cc) than water!' },
          },
          {
            id: 'step-2', partLabel: 'Step 2', shortTitle: 'ρ & ρd', heading: 'Calculate Bulk Density (ρ) & Dry Density (ρd)', theme: 'emerald',
            formulaTokens: [v('ρ', 'rho'), txt('='), frac([v('M', 'W')], [v('V', 'V')]), txt('   ,   '), v('ρ', 'gammaD', 'd'), txt('='), frac([v('ρ', 'rho')], [txt('1 +'), v('w', 'w')])],
            legend: [{ symbol: 'ρ', name: 'Bulk density', unit: 'g/cc', colorKey: 'rho' }, { symbol: 'ρ', symbolSub: 'd', name: 'Dry density', unit: 'g/cc', colorKey: 'gammaD' }],
            calculationLines: [
              { label: 'Bulk ρ', tokens: [v('ρ', 'rho'), txt('='), frac([v(fmtClean(mClay, 1), 'W')], [v(fmt(vSoil, 3), 'V')]), txt('='), v(`${fmt(rho, 4)} g/cc`, 'rho'), txt(`(${fmt(rho * gammaW, 2)} kN/m³)`)] },
              { label: 'Dry ρd', tokens: [v('ρ', 'gammaD', 'd'), txt('='), frac([v(fmt(rho, 4), 'rho')], [txt(`1 + ${fmt(w, 2)}`)]), txt('='), v(`${fmt(rhoD, 4)} g/cc`, 'gammaD'), txt(`(${fmt(rhoD * gammaW, 2)} kN/m³)`)] },
            ],
            answerLabel: 'ρ and ρd', answerValue: fmt(rho, 3), answerUnit: `ρd = ${fmt(rhoD, 3)} g/cc`,
            toonTip: { mood: 'calc', title: 'Density Check', message: `Natural clay chunk bulk density is normally 1.8–2.1 g/cc — ${fmt(rho, 3)} g/cc is right in range!` },
          },
          {
            id: 'step-3', partLabel: 'Step 3', shortTitle: 'Void Ratio', heading: 'Calculate Void Ratio (e)', theme: 'purple',
            formulaTokens: [v('e', 'e'), txt('='), frac([v('G', 'G'), txt('· ρw')], [v('ρ', 'gammaD', 'd')]), txt('− 1')],
            legend: [{ symbol: 'e', name: 'Void ratio', unit: '—', colorKey: 'e' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('e', 'e'), txt('='), frac([v(fmt(G, 2), 'G'), txt('× 1')], [v(fmt(rhoD, 4), 'gammaD')]), txt('− 1 ='), v(fmt(e, 4), 'e')] },
            ],
            answerLabel: 'Void Ratio, e', answerValue: fmt(e, 3), answerUnit: '(ratio)',
            toonTip: { mood: 'tip', title: 'CGS Neatness', message: 'With ρw = 1 g/cc, the formula simplifies cleanly to e = (G / ρd) − 1!' },
          },
          {
            id: 'step-4', partLabel: 'Step 4', shortTitle: 'Saturation', heading: 'Calculate Degree of Saturation (Sr)', theme: 'orange',
            formulaTokens: [v('S', 'S', 'r'), txt('='), frac([v('w', 'w'), txt('·'), v('G', 'G')], [v('e', 'e')]), txt('× 100%')],
            legend: [{ symbol: 'S', symbolSub: 'r', name: 'Degree of saturation', unit: '%', colorKey: 'S' }],
            calculationLines: [
              { label: 'Substitute', tokens: [v('S', 'S', 'r'), txt('='), frac([v(fmt(w, 2), 'w'), txt('×'), v(fmt(G, 2), 'G')], [v(fmt(e, 4), 'e')]), txt('× 100% ='), v(`${fmt(Sr * 100, 2)} %`, 'S')] },
            ],
            answerLabel: 'Degree of Saturation, Sr', answerValue: fmt(Sr * 100, 2), answerUnit: '%',
            toonTip: { mood: 'happy', title: 'Lab Classic Complete!', message: 'Notice we divided M_wet (NOT clay+wax!) by V_soil to compute bulk density ρ.' },
          },
        ],
        finalSummary: [
          { label: 'Bulk Density (ρ)', value: fmt(rho, 3), unit: 'g/cc', theme: 'emerald' },
          { label: 'Dry Density (ρd)', value: fmt(rhoD, 3), unit: 'g/cc', theme: 'blue' },
          { label: 'Void Ratio (e)', value: fmt(e, 3), unit: 'ratio', theme: 'purple' },
          { label: 'Saturation (Sr)', value: fmt(Sr * 100, 2), unit: '%', theme: 'orange' },
        ],
        diagram: {
          kind: 'wax',
          wetClayG: mClay, waxG: mWax, coatedG: mCoated,
          displacedMl: vDisp, waxVolCc: vWax, soilVolCc: vSoil,
          wPercent: wPct, rho, rhoD, e, sr: Sr * 100,
        },
        heroTip: { mood: 'tip', title: 'Paraffin Test Rule', message: '1 ml = 1 cc. Subtract wax volume FIRST, then divide uncoated wet clay mass by net soil volume!' },
      };
    }

    default:
      return solvePartAB(id, p, gammaW);
  }
}
