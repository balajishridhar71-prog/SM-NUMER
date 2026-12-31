export type PartId = 'A' | 'B' | 'C';

export type ProblemId =
  | 'A-Q3'
  | 'A-Q10'
  | 'A-Q11'
  | 'A-Q18'
  | 'A-Q20'
  | 'B-Q2(ii)'
  | 'B-Q3'
  | 'B-Q4(i)'
  | 'B-Q6'
  | 'B-Q8(ii)'
  | 'B-Q9'
  | 'B-Q10(i)'
  | 'B-Q11'
  | 'B-Q12(ii)'
  | 'B-Q14(i)'
  | 'C-Q1'
  | 'C-Q2'
  | 'C-Q3'
  | 'C-Q4';

export type StepColorTheme = 'blue' | 'emerald' | 'purple' | 'orange' | 'rose' | 'teal';

export type SymbolColorKey =
  | 'gamma'
  | 'w'
  | 'G'
  | 'n'
  | 'V'
  | 'W'
  | 'gammaW'
  | 'gammaD'
  | 'e'
  | 'S'
  | 'na'
  | 'ac'
  | 'IP'
  | 'IL'
  | 'rho'
  | 'D'
  | 'Cu';

export type SyllabusTopicId =
  | 'phase-relations'
  | 'consistency-limits'
  | 'grain-size-classification'
  | 'compaction';

export interface SyllabusTopicMeta {
  id: SyllabusTopicId;
  order: number;
  heading: string;
  shortHeading: string;
  subtitle: string;
  accentDot: string;
  headerBg: string;
  headerText: string;
  borderColor: string;
}

export interface ProblemMeta {
  id: ProblemId;
  part: PartId;
  qNo: string;
  shortLabel: string;
  topic: string;
  syllabusTopicId: SyllabusTopicId;
  marks: string;
}

export interface CustomFieldDef {
  key: string;
  label: string;
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  presets?: number[];
}

export interface SieveRowInput {
  sizeMm: number;
  label: string;
  retainedG: number;
}

export type ProblemParamsMap = Record<string, number>;

export interface GivenDatum {
  id: string;
  symbol: string;
  symbolSub?: string;
  name: string;
  colorKey: SymbolColorKey;
  rawDisplay: string;
  convertedDisplay?: string;
  conversionNote?: string;
  isConstant?: boolean;
}

export interface ParameterLegendItem {
  symbol: string;
  symbolSub?: string;
  name: string;
  unit: string;
  colorKey: SymbolColorKey;
}

export interface FormulaFraction {
  type: 'frac';
  num: FormulaToken[];
  den: FormulaToken[];
}

export type FormulaToken =
  | { type: 'text'; value: string }
  | { type: 'var'; symbol: string; sub?: string; sup?: string; colorKey?: SymbolColorKey }
  | FormulaFraction;

export interface CalculationLine {
  label?: string;
  tokens: FormulaToken[];
}

export interface ToonTip {
  mood: 'tip' | 'warn' | 'happy' | 'calc';
  title: string;
  message: string;
}

export interface SolutionStep {
  id: string;
  partLabel: string;
  shortTitle: string;
  heading: string;
  theme: StepColorTheme;
  formulaTokens: FormulaToken[];
  formulaNote?: string;
  legend: ParameterLegendItem[];
  calculationLines: CalculationLine[];
  answerLabel: string;
  answerValue: string;
  answerUnit: string;
  answerSubNote?: string;
  warningNote?: string;
  toonTip: ToonTip;
}

export interface FlowchartNode {
  id: string;
  targetSectionId: string;
  title: string;
  subtitle: string;
  theme: StepColorTheme | 'slate';
  stepIndex?: number;
}

export interface PhaseDiagramData {
  kind: 'phase';
  title?: string;
  subtitle?: string;
  totalVolume: number;
  volumeUnit: string;
  vs: number;
  vw: number;
  va: number;
  ws: number;
  ww: number;
  weightUnit: string;
  totalWeight: number;
  saturationPercent: number;
  porosityPercent: number;
  voidRatio: number;
  isPhysicallyInvalid?: boolean;
  invalidMessage?: string;
  compareState?: {
    labelA: string;
    labelB: string;
    vwB: number;
    vaB: number;
    wwB: number;
    totalWeightB: number;
    satPctB: number;
  };
  note?: string;
}

export interface PlasticityPoint {
  label: string;
  wL: number;
  wP: number;
  w?: number;
  IP: number;
  symbol: string;
  color: string;
}

export interface PlasticityDiagramData {
  kind: 'plasticity';
  mode: 'atterberg' | 'chart' | 'dual';
  points: PlasticityPoint[];
  consistencyBar?: {
    wL: number;
    wP: number;
    w: number;
    IL: number;
    stateText: string;
  };
  summaryNote?: string;
}

export interface CylinderDiagramData {
  kind: 'cylinder';
  diameterMm: number;
  heightMm: number;
  volumeCc: number;
  wsN: number;
  wwN: number;
  wsG: number;
  wwG: number;
  wPercent: number;
  naPercent: number;
  gammaD: number;
  vsCc: number;
  vwCc: number;
  vaCc: number;
}

export interface BorrowDiagramData {
  kind: 'borrow';
  borrowTitle: string;
  fillTitle: string;
  borrowV: number;
  borrowE: number;
  borrowW: number;
  borrowSr?: number;
  borrowGammaD: number;
  solidsV: number;
  fillV: number;
  fillE: number;
  fillW: number;
  fillSr?: number;
  fillGammaD: number;
  waterAddedLabel: string;
  waterAddedValue: string;
}

export interface WaxDiagramData {
  kind: 'wax';
  wetClayG: number;
  waxG: number;
  coatedG: number;
  displacedMl: number;
  waxVolCc: number;
  soilVolCc: number;
  wPercent: number;
  rho: number;
  rhoD: number;
  e: number;
  sr: number;
}

export interface ProctorDiagramData {
  kind: 'proctor';
  G: number;
  gammaW: number;
  omc: number;
  mdd: number;
  zavAtOmc: number;
  srAtMdd: number;
  naAtMdd: number;
}

export interface SieveComputedRow {
  sizeMm: number;
  label: string;
  retainedG: number;
  percentRetained: number;
  cumPercentRetained: number;
  percentPassing: number;
}

export interface GrainSizeDiagramData {
  kind: 'grain-size';
  totalMassG: number;
  rows: SieveComputedRow[];
  d10: number;
  d30: number;
  d60: number;
  cu: number;
  cc: number;
  gravelPct: number;
  coarseSandPct: number;
  mediumSandPct: number;
  fineSandPct: number;
  finesPct: number;
  classification: string;
}

export interface CoarseClassificationDiagramData {
  kind: 'coarse-class';
  gravelPct: number;
  sandPct: number;
  finesPct: number;
  cu: number;
  cc: number;
  ip: number;
  classification: string;
  checks: { label: string; value: string; pass: boolean }[];
}

export type DiagramData =
  | PhaseDiagramData
  | PlasticityDiagramData
  | CylinderDiagramData
  | BorrowDiagramData
  | WaxDiagramData
  | ProctorDiagramData
  | GrainSizeDiagramData
  | CoarseClassificationDiagramData;

export interface SolvedProblem {
  meta: ProblemMeta;
  title: string;
  questionStatement: string;
  customFields: CustomFieldDef[];
  extraBadge?: string;
  flowchartNodes: FlowchartNode[];
  givenData: GivenDatum[];
  steps: SolutionStep[];
  finalSummary: { label: string; value: string; unit: string; theme: StepColorTheme }[];
  diagram: DiagramData;
  secondaryPhase?: PhaseDiagramData;
  heroTip: ToonTip;
}

export const SYMBOL_COLOR_CLASSES: Record<
  SymbolColorKey,
  { text: string; bg: string; border: string; darkText: string }
> = {
  gamma: { text: 'text-sky-800', bg: 'bg-sky-50', border: 'border-sky-200', darkText: 'text-sky-300' },
  w: { text: 'text-cyan-800', bg: 'bg-cyan-50', border: 'border-cyan-200', darkText: 'text-cyan-300' },
  G: { text: 'text-amber-800', bg: 'bg-amber-50', border: 'border-amber-200', darkText: 'text-amber-300' },
  n: { text: 'text-violet-800', bg: 'bg-violet-50', border: 'border-violet-200', darkText: 'text-violet-300' },
  V: { text: 'text-teal-800', bg: 'bg-teal-50', border: 'border-teal-200', darkText: 'text-teal-300' },
  W: { text: 'text-rose-800', bg: 'bg-rose-50', border: 'border-rose-200', darkText: 'text-rose-300' },
  gammaW: { text: 'text-indigo-800', bg: 'bg-indigo-50', border: 'border-indigo-200', darkText: 'text-indigo-300' },
  gammaD: { text: 'text-blue-800', bg: 'bg-blue-50', border: 'border-blue-200', darkText: 'text-blue-300' },
  e: { text: 'text-emerald-800', bg: 'bg-emerald-50', border: 'border-emerald-200', darkText: 'text-emerald-300' },
  S: { text: 'text-purple-800', bg: 'bg-purple-50', border: 'border-purple-200', darkText: 'text-purple-300' },
  na: { text: 'text-orange-800', bg: 'bg-orange-50', border: 'border-orange-200', darkText: 'text-orange-300' },
  ac: { text: 'text-pink-800', bg: 'bg-pink-50', border: 'border-pink-200', darkText: 'text-pink-300' },
  IP: { text: 'text-fuchsia-800', bg: 'bg-fuchsia-50', border: 'border-fuchsia-200', darkText: 'text-fuchsia-300' },
  IL: { text: 'text-indigo-800', bg: 'bg-indigo-50', border: 'border-indigo-200', darkText: 'text-indigo-300' },
  rho: { text: 'text-lime-800', bg: 'bg-lime-50', border: 'border-lime-200', darkText: 'text-lime-300' },
  D: { text: 'text-sky-800', bg: 'bg-sky-50', border: 'border-sky-200', darkText: 'text-sky-300' },
  Cu: { text: 'text-emerald-800', bg: 'bg-emerald-50', border: 'border-emerald-200', darkText: 'text-emerald-300' },
};

export const STEP_THEME_ORDER: StepColorTheme[] = [
  'blue',
  'emerald',
  'purple',
  'orange',
  'rose',
  'teal',
];

export const STEP_THEME_STYLES: Record<
  StepColorTheme,
  {
    bannerBg: string;
    bannerText: string;
    cardBorder: string;
    softBg: string;
    answerBg: string;
    answerBorder: string;
    answerText: string;
    flowBg: string;
    flowBorder: string;
    flowText: string;
  }
> = {
  blue: {
    bannerBg: 'bg-blue-700',
    bannerText: 'text-white',
    cardBorder: 'border-blue-200',
    softBg: 'bg-blue-50/60',
    answerBg: 'bg-blue-50',
    answerBorder: 'border-blue-600',
    answerText: 'text-blue-950',
    flowBg: 'bg-blue-50',
    flowBorder: 'border-blue-300',
    flowText: 'text-blue-900',
  },
  emerald: {
    bannerBg: 'bg-emerald-700',
    bannerText: 'text-white',
    cardBorder: 'border-emerald-200',
    softBg: 'bg-emerald-50/60',
    answerBg: 'bg-emerald-50',
    answerBorder: 'border-emerald-600',
    answerText: 'text-emerald-950',
    flowBg: 'bg-emerald-50',
    flowBorder: 'border-emerald-300',
    flowText: 'text-emerald-900',
  },
  purple: {
    bannerBg: 'bg-violet-700',
    bannerText: 'text-white',
    cardBorder: 'border-violet-200',
    softBg: 'bg-violet-50/60',
    answerBg: 'bg-violet-50',
    answerBorder: 'border-violet-600',
    answerText: 'text-violet-950',
    flowBg: 'bg-violet-50',
    flowBorder: 'border-violet-300',
    flowText: 'text-violet-900',
  },
  orange: {
    bannerBg: 'bg-orange-700',
    bannerText: 'text-white',
    cardBorder: 'border-orange-200',
    softBg: 'bg-orange-50/60',
    answerBg: 'bg-orange-50',
    answerBorder: 'border-orange-600',
    answerText: 'text-orange-950',
    flowBg: 'bg-orange-50',
    flowBorder: 'border-orange-300',
    flowText: 'text-orange-900',
  },
  rose: {
    bannerBg: 'bg-rose-700',
    bannerText: 'text-white',
    cardBorder: 'border-rose-200',
    softBg: 'bg-rose-50/60',
    answerBg: 'bg-rose-50',
    answerBorder: 'border-rose-600',
    answerText: 'text-rose-950',
    flowBg: 'bg-rose-50',
    flowBorder: 'border-rose-300',
    flowText: 'text-rose-900',
  },
  teal: {
    bannerBg: 'bg-teal-700',
    bannerText: 'text-white',
    cardBorder: 'border-teal-200',
    softBg: 'bg-teal-50/60',
    answerBg: 'bg-teal-50',
    answerBorder: 'border-teal-600',
    answerText: 'text-teal-950',
    flowBg: 'bg-teal-50',
    flowBorder: 'border-teal-300',
    flowText: 'text-teal-900',
  },
};
