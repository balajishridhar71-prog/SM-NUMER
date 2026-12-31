import type {
  FormulaToken,
  ProblemId,
  ProblemMeta,
  ProblemParamsMap,
  SyllabusTopicMeta,
  SymbolColorKey,
} from '../types/soil';

export const SYLLABUS_TOPICS: SyllabusTopicMeta[] = [
  {
    id: 'phase-relations',
    order: 1,
    heading: '1. Phase Relationships & Index Properties',
    shortHeading: 'Phase Relationships',
    subtitle: 'Three-phase system, e, n, Sr, ac, na, γd, γsat, γ′, borrow-pit volume & wax test',
    accentDot: 'bg-blue-600',
    headerBg: 'bg-blue-50/80',
    headerText: 'text-blue-900',
    borderColor: 'border-blue-200',
  },
  {
    id: 'consistency-limits',
    order: 2,
    heading: '2. Consistency Limits & Atterberg States',
    shortHeading: 'Consistency Limits',
    subtitle: 'Liquid limit (wL), plastic limit (wP), shrinkage limit (ws), IP, IL & IC',
    accentDot: 'bg-violet-600',
    headerBg: 'bg-violet-50/80',
    headerText: 'text-violet-900',
    borderColor: 'border-violet-200',
  },
  {
    id: 'grain-size-classification',
    order: 3,
    heading: '3. Grain-Size Distribution & IS 1498 Classification',
    shortHeading: 'IS 1498 Classification',
    subtitle: 'Sieve analysis, semi-log curve, Cu, Cc, A-line chart & dual group symbols',
    accentDot: 'bg-emerald-600',
    headerBg: 'bg-emerald-50/80',
    headerText: 'text-emerald-900',
    borderColor: 'border-emerald-200',
  },
  {
    id: 'compaction',
    order: 4,
    heading: '4. Soil Compaction & Field Moisture Control',
    shortHeading: 'Compaction & Moisture',
    subtitle: 'MDD/OMC, Zero Air Voids (ZAV) line, specimen prep & moisture addition',
    accentDot: 'bg-orange-600',
    headerBg: 'bg-orange-50/80',
    headerText: 'text-orange-900',
    borderColor: 'border-orange-200',
  },
];

export const PROBLEM_CATALOG: ProblemMeta[] = [
  // PART A — 5 Problems (2 Marks)
  { id: 'A-Q3', part: 'A', qNo: 'Q3', shortLabel: 'A-Q3', topic: 'Void Ratio & Porosity', syllabusTopicId: 'phase-relations', marks: '2 Marks' },
  { id: 'A-Q11', part: 'A', qNo: 'Q11', shortLabel: 'A-Q11', topic: 'Dry γd, Sr & Air Content', syllabusTopicId: 'phase-relations', marks: '2 Marks' },
  { id: 'A-Q10', part: 'A', qNo: 'Q10', shortLabel: 'A-Q10', topic: 'Liquidity Index (IL)', syllabusTopicId: 'consistency-limits', marks: '2 Marks' },
  { id: 'A-Q18', part: 'A', qNo: 'Q18', shortLabel: 'A-Q18', topic: 'Shrinkage Limit (ws)', syllabusTopicId: 'consistency-limits', marks: '2 Marks' },
  { id: 'A-Q20', part: 'A', qNo: 'Q20', shortLabel: 'A-Q20', topic: 'Plasticity Chart & Settlement', syllabusTopicId: 'grain-size-classification', marks: '2 Marks' },

  // PART B — 10 Problems (13 Marks)
  { id: 'B-Q4(i)', part: 'B', qNo: 'Q4(i)', shortLabel: 'B-Q4(i)', topic: 'Earth Fill Saturation', syllabusTopicId: 'phase-relations', marks: '13 Marks' },
  { id: 'B-Q6', part: 'B', qNo: 'Q6', shortLabel: 'B-Q6', topic: 'Borrow-Pit Volume & ΔSr', syllabusTopicId: 'phase-relations', marks: '13 Marks' },
  { id: 'B-Q10(i)', part: 'B', qNo: 'Q10(i)', shortLabel: 'B-Q10(i)', topic: 'Natural vs. Dry Soil', syllabusTopicId: 'phase-relations', marks: '13 Marks' },
  { id: 'B-Q11', part: 'B', qNo: 'Q11', shortLabel: 'B-Q11', topic: 'Oven-Dry Phase Audit', syllabusTopicId: 'phase-relations', marks: '13 Marks' },
  { id: 'B-Q12(ii)', part: 'B', qNo: 'Q12(ii)', shortLabel: 'B-Q12(ii)', topic: 'Borrow Pit (g/cc)', syllabusTopicId: 'phase-relations', marks: '13 Marks' },
  { id: 'B-Q14(i)', part: 'B', qNo: 'Q14(i)', shortLabel: 'B-Q14(i)', topic: 'Pit Sample Saturation', syllabusTopicId: 'phase-relations', marks: '13 Marks' },
  { id: 'B-Q8(ii)', part: 'B', qNo: 'Q8(ii)', shortLabel: 'B-Q8(ii)', topic: 'IS 1498 Dual Symbol', syllabusTopicId: 'grain-size-classification', marks: '13 Marks' },
  { id: 'B-Q2(ii)', part: 'B', qNo: 'Q2(ii)', shortLabel: 'B-Q2(ii)', topic: 'Specimen Preparation', syllabusTopicId: 'compaction', marks: '13 Marks' },
  { id: 'B-Q3', part: 'B', qNo: 'Q3', shortLabel: 'B-Q3', topic: 'Earth Dam Moisture', syllabusTopicId: 'compaction', marks: '13 Marks' },
  { id: 'B-Q9', part: 'B', qNo: 'Q9', shortLabel: 'B-Q9', topic: 'Lab Compaction & ZAV', syllabusTopicId: 'compaction', marks: '13 Marks' },

  // PART C — 4 Problems (15 Marks)
  { id: 'C-Q1', part: 'C', qNo: 'Q1', shortLabel: 'C-Q1', topic: 'Saturation Water Need', syllabusTopicId: 'phase-relations', marks: '15 Marks' },
  { id: 'C-Q3', part: 'C', qNo: 'Q3', shortLabel: 'C-Q3', topic: 'Embankment Borrow', syllabusTopicId: 'phase-relations', marks: '15 Marks' },
  { id: 'C-Q4', part: 'C', qNo: 'Q4', shortLabel: 'C-Q4', topic: 'Paraffin Wax Immersion', syllabusTopicId: 'phase-relations', marks: '15 Marks' },
  { id: 'C-Q2', part: 'C', qNo: 'Q2', shortLabel: 'C-Q2', topic: 'Sieve Analysis & IS 1498', syllabusTopicId: 'grain-size-classification', marks: '15 Marks' },
];

export const DEFAULT_PROBLEM_PARAMS: Record<ProblemId, ProblemParamsMap> = {
  'A-Q3': { ratio: 1, V: 1 },
  'A-Q10': { w: 35, wL: 65, wP: 25 },
  'A-Q11': { gamma: 19.62, w: 15, G: 2.65 },
  'A-Q18': { Md: 30, Vd: 15, G: 2.65, rhoW: 1.0 },
  'A-Q20': { wLA: 44, wPA: 29, wA: 30, wLB: 55, wPB: 35, wB: 50 },
  'B-Q2(ii)': { dMm: 50, hMm: 100, w: 15, na: 20, G: 2.69 },
  'B-Q3': { gamma: 16.5, w1: 11, w2: 15, G: 2.7 },
  'B-Q4(i)': { w: 22, gamma: 19, G: 2.65 },
  'B-Q6': { gammaS: 25.8, w: 11, gamma: 16.4, V1: 3500, n2: 30 },
  'B-Q8(ii)': { pass75: 10, pass475: 70, Cu: 8, Cc: 2.8, IP: 4 },
  'B-Q9': { G: 2.67, gammaDMax: 17.8, omc: 15 },
  'B-Q10(i)': { V: 1, Wwet: 17.75, Wdry: 15.08, G: 2.7 },
  'B-Q11': { WwetN: 22.9, Vcc: 1150, WdryN: 20.35, G: 2.65 },
  'B-Q12(ii)': { w: 15, rho: 1.9, G: 2.7, rhoW: 1.0 },
  'B-Q14(i)': { w: 18, gamma: 20, G: 2.68 },
  'C-Q1': { w: 17.5, e: 0.87, G: 2.69, V: 10 },
  'C-Q2': {
    r2000: 10,
    r1400: 18,
    r1000: 60,
    r500: 135,
    r250: 145,
    r125: 56,
    r75: 45,
    rPan: 31,
  },
  'C-Q3': { G: 2.7, eb: 0.65, wb: 15, Ve: 8000, gammaDe: 18, we: 18 },
  'C-Q4': { mClay: 690, mCoated: 697.5, vDisp: 355, w: 18, G: 2.7, Gwax: 0.89, rhoW: 1.0 },
};

export function fmt(n: number, dec = 2): string {
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs >= 10000) {
    return n.toLocaleString('en-US', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });
  }
  return n.toFixed(dec);
}

export function fmtClean(n: number, dec = 2): string {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
  return fmt(n, dec);
}

export function txt(value: string): FormulaToken {
  return { type: 'text', value };
}

export function v(
  symbol: string,
  colorKey?: SymbolColorKey,
  sub?: string,
  sup?: string
): FormulaToken {
  return { type: 'var', symbol, colorKey, sub, sup };
}

export function frac(num: FormulaToken[], den: FormulaToken[]): FormulaToken {
  return { type: 'frac', num, den };
}

export function consistencyStateFromIL(IL: number): string {
  if (IL < 0) return 'Semi-solid / Solid state (Brittle)';
  if (IL === 0) return 'At Plastic Limit (Stiff)';
  if (IL < 0.25) return 'Stiff Plastic state';
  if (IL < 0.5) return 'Medium Stiff Plastic state';
  if (IL < 0.75) return 'Soft to Medium Plastic state';
  if (IL < 1) return 'Very Soft Plastic state';
  if (IL === 1) return 'At Liquid Limit';
  return 'Liquid state (Flows easily)';
}

export function classifyFineByIS1498(wL: number, IP: number): {
  symbol: string;
  name: string;
  aLineIP: number;
  aboveALine: boolean;
} {
  const aLineIP = 0.73 * (wL - 20);
  const aboveALine = IP >= aLineIP;
  const comp = wL < 35 ? 'L' : wL < 50 ? 'I' : 'H';
  const compName =
    comp === 'L' ? 'Low Compressibility' : comp === 'I' ? 'Intermediate Compressibility' : 'High Compressibility';

  // CL-ML dual hatched zone (4 <= IP <= 7 and above A-line and wL < 30 approx)
  if (aboveALine && IP >= 4 && IP <= 7 && wL < 30) {
    return { symbol: 'CL–ML', name: 'Silty Clay of Low Plasticity', aLineIP, aboveALine };
  }
  const letter = aboveALine ? 'C' : 'M';
  const typeName = aboveALine ? 'Clay' : 'Silt / Organic Silt';
  return {
    symbol: `${letter}${comp}`,
    name: `${typeName} of ${compName}`,
    aLineIP,
    aboveALine,
  };
}
