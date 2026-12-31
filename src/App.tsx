/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useRef, useState } from 'react';
import { ChevronRight, Lock, Printer, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { PartId, ProblemId, ProblemParamsMap } from './types/soil';
import { STEP_THEME_STYLES } from './types/soil';
import { DEFAULT_PROBLEM_PARAMS, PROBLEM_CATALOG, SYLLABUS_TOPICS } from './utils/problemCatalog';
import { solveUnit1Problem } from './utils/solversPartC';
import { FlowchartRoadmap } from './components/FlowchartRoadmap';
import { GeoToonMascot } from './components/GeoToonMascot';
import { ProblemDiagram } from './components/EngineeringDiagrams';
import { GivenDataTable } from './components/GivenDataTable';
import { StepCard } from './components/StepCard';
import { CustomInputsPanel } from './components/CustomInputsPanel';
import { BottomControlBar } from './components/BottomControlBar';

type PartFilter = 'ALL' | PartId;

const PART_TABS: { id: PartFilter; label: string; shortLabel: string; count: number; marks: string }[] = [
  { id: 'ALL', label: 'All Parts', shortLabel: 'All', count: 19, marks: 'All' },
  { id: 'A', label: 'Part A', shortLabel: 'A', count: 5, marks: '2 Marks' },
  { id: 'B', label: 'Part B', shortLabel: 'B', count: 10, marks: '13 Marks' },
  { id: 'C', label: 'Part C', shortLabel: 'C', count: 4, marks: '15 Marks' },
];

export default function App() {
  const [activeProblemId, setActiveProblemId] = useState<ProblemId>('A-Q3');
  const [activePartFilter, setActivePartFilter] = useState<PartFilter>('ALL');
  const [paramsById, setParamsById] = useState<Record<ProblemId, ProblemParamsMap>>(() => {
    const copy = {} as Record<ProblemId, ProblemParamsMap>;
    for (const k of Object.keys(DEFAULT_PROBLEM_PARAMS) as ProblemId[]) {
      copy[k] = { ...DEFAULT_PROBLEM_PARAMS[k] };
    }
    return copy;
  });
  const [gammaW, setGammaW] = useState<number>(9.81);
  const [showCustom, setShowCustom] = useState(true);
  const [showToonTips, setShowToonTips] = useState(true);
  const [revealedCountById, setRevealedCountById] = useState<Partial<Record<ProblemId, number>>>({});
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [highlightedSectionId, setHighlightedSectionId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const currentIndex = PROBLEM_CATALOG.findIndex((p) => p.id === activeProblemId);
  const filteredProblems = useMemo(
    () =>
      activePartFilter === 'ALL'
        ? PROBLEM_CATALOG
        : PROBLEM_CATALOG.filter((p) => p.part === activePartFilter),
    [activePartFilter]
  );

  const groupedBySyllabus = useMemo(() => {
    return SYLLABUS_TOPICS.map((topic) => ({
      topic,
      items: filteredProblems.filter((p) => p.syllabusTopicId === topic.id),
    })).filter((g) => g.items.length > 0);
  }, [filteredProblems]);

  const solved = useMemo(
    () => solveUnit1Problem(activeProblemId, paramsById[activeProblemId], gammaW),
    [activeProblemId, paramsById, gammaW]
  );

  const totalSteps = solved.steps.length;
  const revealedSteps = Math.min(revealedCountById[activeProblemId] ?? totalSteps, totalSteps);

  const isCustomModified = useMemo(() => {
    const defaults = DEFAULT_PROBLEM_PARAMS[activeProblemId];
    const current = paramsById[activeProblemId];
    return Object.keys(defaults).some((k) => Math.abs((current[k] ?? 0) - defaults[k]) > 1e-6);
  }, [activeProblemId, paramsById]);

  const activeSyllabusTopic = useMemo(
    () => SYLLABUS_TOPICS.find((t) => t.id === solved.meta.syllabusTopicId) ?? SYLLABUS_TOPICS[0],
    [solved.meta.syllabusTopicId]
  );

  const triggerHighlight = (sectionId: string, nodeId?: string) => {
    if (nodeId) setActiveNodeId(nodeId);
    setHighlightedSectionId(null);
    if (highlightTimerRef.current) {
      window.clearTimeout(highlightTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      setHighlightedSectionId(sectionId);
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    highlightTimerRef.current = window.setTimeout(() => setHighlightedSectionId(null), 1300);
  };

  const selectProblem = (id: ProblemId) => {
    setActiveProblemId(id);
    const meta = PROBLEM_CATALOG.find((m) => m.id === id);
    if (meta && activePartFilter !== 'ALL' && meta.part !== activePartFilter) {
      setActivePartFilter(meta.part);
    }
    setActiveNodeId(null);
    setHighlightedSectionId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPartTab = (part: PartFilter) => {
    setActivePartFilter(part);
    if (part !== 'ALL') {
      const firstInPart = PROBLEM_CATALOG.find((p) => p.part === part);
      if (firstInPart && solved.meta.part !== part) {
        setActiveProblemId(firstInPart.id);
        setActiveNodeId(null);
        setHighlightedSectionId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleSelectFlowTarget = (targetSectionId: string, nodeId: string, stepIndex?: number) => {
    if (stepIndex !== undefined && stepIndex > revealedSteps) {
      setRevealedCountById((prev) => ({ ...prev, [activeProblemId]: stepIndex }));
      window.setTimeout(() => triggerHighlight(targetSectionId, nodeId), 60);
      return;
    }
    triggerHighlight(targetSectionId, nodeId);
  };

  const handleRevealNextStep = () => {
    if (revealedSteps >= totalSteps) return;
    const next = revealedSteps + 1;
    setRevealedCountById((prev) => ({ ...prev, [activeProblemId]: next }));
    const step = solved.steps[next - 1];
    if (step) window.setTimeout(() => triggerHighlight(step.id), 60);
  };

  const handleRevealAllSteps = () => {
    setRevealedCountById((prev) => ({ ...prev, [activeProblemId]: totalSteps }));
  };

  const handleStepPracticeReset = () => {
    setRevealedCountById((prev) => ({ ...prev, [activeProblemId]: 1 }));
    if (solved.steps[0]) triggerHighlight(solved.steps[0].id);
  };

  const handleChangeField = (key: string, value: number) => {
    setParamsById((prev) => ({
      ...prev,
      [activeProblemId]: { ...prev[activeProblemId], [key]: value },
    }));
  };

  const handleResetParams = () => {
    setParamsById((prev) => ({
      ...prev,
      [activeProblemId]: { ...DEFAULT_PROBLEM_PARAMS[activeProblemId] },
    }));
  };

  const handlePrint = () => {
    setRevealedCountById((prev) => ({ ...prev, [activeProblemId]: totalSteps }));
    window.setTimeout(() => window.print(), 80);
  };

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-slate-900 pb-20 print:pb-0">
      {/* Top Bar: Clean 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
          >
            GeoSolve CE3404
          </a>

          {/* Zone 2: Part Filter Tabs (Part A: 5, Part B: 10, Part C: 4) */}
          <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto" aria-label="Filter by question bank part">
            {PART_TABS.map((tab) => {
              const isActive = activePartFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectPartTab(tab.id)}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-blue-700 bg-blue-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print Sheet</span>
              <span className="sm:hidden">Print</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Sidebar on XL desktop + Main vertical sequence */}
      <div id="top" className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-5 sm:pt-6">
        {/* Horizontal Problem Selector Grouped by Syllabus Topic (mobile / tablet / laptop below xl) */}
        <div className="xl:hidden mb-4 bg-white border border-slate-200 rounded-xl p-3 space-y-2.5 no-print">
          {groupedBySyllabus.map(({ topic, items }) => (
            <div key={topic.id} className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                <span className={`w-2 h-2 rounded-xs ${topic.accentDot} shrink-0`} aria-hidden="true" />
                <span className="truncate">{topic.heading}</span>
                <span className="text-[10.5px] font-mono text-slate-400 shrink-0">({items.length})</span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {items.map((item) => {
                  const active = item.id === activeProblemId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectProblem(item.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {item.shortLabel} · {item.topic}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar: All 3 Parts Classified Under Syllabus Topic Headings */}
          <aside className="hidden xl:block xl:col-span-3 sticky top-20 no-print">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900 font-display">
                  Unit 1 Syllabus Index
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  {currentIndex + 1}/19
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1 p-1.5 bg-slate-50 border-b border-slate-100">
                {PART_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectPartTab(tab.id)}
                    className={`py-1.5 px-0.5 text-[10.5px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activePartFilter === tab.id
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.shortLabel} ({tab.count})
                  </button>
                ))}
              </div>

              <div className="max-h-[calc(100vh-14rem)] overflow-y-auto divide-y divide-slate-200">
                {groupedBySyllabus.map(({ topic, items }) => (
                  <div key={topic.id}>
                    <div
                      className={`sticky top-0 z-10 px-3.5 py-2 border-b ${topic.borderColor} ${topic.headerBg} flex items-start justify-between gap-2`}
                    >
                      <div className="min-w-0">
                        <div className={`text-[11px] font-bold leading-snug ${topic.headerText} flex items-start gap-1.5`}>
                          <span className={`w-2 h-2 mt-1 rounded-xs ${topic.accentDot} shrink-0`} aria-hidden="true" />
                          <span>{topic.heading}</span>
                        </div>
                      </div>
                      <span className={`text-[10.5px] font-mono font-semibold ${topic.headerText} shrink-0 mt-0.5`}>
                        {items.length}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {items.map((item) => {
                        const active = item.id === activeProblemId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => selectProblem(item.id)}
                            className={`w-full text-left px-4 py-2.5 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                              active ? 'bg-blue-50/90 text-blue-950' : 'hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className={`text-xs font-bold font-mono flex items-center gap-1.5 ${active ? 'text-blue-700' : 'text-slate-900'}`}>
                                <span>{item.shortLabel}</span>
                                <span className="text-[10px] font-sans font-medium text-slate-400">
                                  · {item.marks}
                                </span>
                              </div>
                              <div className="text-xs text-slate-600 truncate mt-0.5">{item.topic}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Vertical Solution Sequence */}
          <main className="xl:col-span-9 space-y-5 min-w-0">
            {/* Print-only header */}
            <div className="hidden print-only border-b-2 border-slate-900 pb-3 mb-4">
              <div className="text-xs text-slate-600">
                Anna University · CE3404 / CE25402 Soil Mechanics · Unit 1 · {activeSyllabusTopic.heading} · γw = {gammaW} kN/m³
              </div>
              <h1 className="text-xl font-bold text-slate-900 font-display mt-0.5">
                {solved.meta.shortLabel}: {solved.title}
              </h1>
            </div>

            {/* Problem Statement Header & Custom Values Toggle */}
            <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 print-break-avoid print-flat">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="min-w-0 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className={`inline-flex items-center gap-1.5 font-semibold ${activeSyllabusTopic.headerText}`}>
                      <span className={`w-2 h-2 rounded-xs ${activeSyllabusTopic.accentDot}`} aria-hidden="true" />
                      {activeSyllabusTopic.heading}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-700">Part {solved.meta.part} – {solved.meta.qNo}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-700">{solved.meta.marks}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-indigo-700 font-semibold">γw = {gammaW} kN/m³</span>
                    {solved.extraBadge && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-amber-800">{solved.extraBadge}</span>
                      </>
                    )}
                    {isCustomModified && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-rose-700">Custom Values Active</span>
                      </>
                    )}
                  </div>

                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-display tracking-tight mt-1.5 [text-wrap:balance]">
                    {solved.meta.shortLabel}: {solved.title}
                  </h1>
                  <p className="mt-2.5 text-[15px] sm:text-base text-slate-700 leading-relaxed">
                    {solved.questionStatement}
                  </p>
                </div>

                <div className="shrink-0 no-print">
                  <button
                    type="button"
                    onClick={() => setShowCustom((v) => !v)}
                    aria-expanded={showCustom}
                    className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      showCustom
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    {showCustom ? 'Hide Parameters' : 'Edit All Parameters'}
                  </button>
                </div>
              </div>
            </section>

            {/* 1. VERY STARTING: Pure Steps & Formulas Only Flowchart (Zero Calculations) */}
            <FlowchartRoadmap
              givenData={solved.givenData}
              steps={solved.steps}
              finalOutputLabels={solved.finalSummary.map((item) => item.label)}
              activeNodeId={activeNodeId}
              onSelectTarget={handleSelectFlowTarget}
            />

            {/* 2. Live All-Parameter Controls (Open by default!) */}
            {showCustom && (
              <CustomInputsPanel
                fields={solved.customFields}
                values={paramsById[activeProblemId]}
                gammaW={gammaW}
                onChangeField={handleChangeField}
                onChangeGammaW={setGammaW}
                onReset={handleResetParams}
              />
            )}

            {/* 2 & 3. Problem-Matched Visual Diagram + Geo-Toon Guide */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className={showToonTips ? 'lg:col-span-8' : 'lg:col-span-12'}>
                <ProblemDiagram diagram={solved.diagram} />
              </div>

              {showToonTips && (
                <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 no-print">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 font-display pb-3 border-b border-slate-100">
                      Geo-Toon Engineering Guide
                    </h2>
                    <div className="mt-4">
                      <GeoToonMascot tip={solved.heroTip} />
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 space-y-1.5">
                    <div className="font-semibold text-slate-900">Quick Reference Constants</div>
                    <div className="font-mono tabular-nums flex justify-between">
                      <span>γw (active)</span>
                      <span className="font-semibold text-indigo-800">{gammaW} kN/m³</span>
                    </div>
                    <div className="font-mono tabular-nums flex justify-between">
                      <span>ρw (CGS)</span>
                      <span className="font-semibold text-sky-800">1.00 g/cc</span>
                    </div>
                    <div className="font-mono tabular-nums flex justify-between">
                      <span>1000 cc (cm³)</span>
                      <span className="font-semibold text-teal-800">1 × 10⁻³ m³</span>
                    </div>
                  </div>
                </aside>
              )}
            </section>

            {/* 4. Given Data, Parameter Naming & Unit Conversions */}
            <GivenDataTable
              data={solved.givenData}
              isHighlighted={highlightedSectionId === 'section-given'}
            />

            {/* 5. Multi-Colored Step-by-Step Solutions */}
            <section aria-label="Step-by-step calculations" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 font-display">
                  Step-by-Step Solution ({revealedSteps} of {totalSteps} shown)
                </h2>
                {totalSteps > 1 && (
                  <div className="flex items-center gap-2 no-print">
                    {revealedSteps > 1 && (
                      <button
                        type="button"
                        onClick={handleStepPracticeReset}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Step-by-Step Mode
                      </button>
                    )}
                    {revealedSteps < totalSteps && (
                      <button
                        type="button"
                        onClick={handleRevealAllSteps}
                        className="text-xs font-semibold text-blue-700 hover:text-blue-900 px-2.5 py-1.5 rounded-md hover:bg-blue-50 transition-colors cursor-pointer"
                      >
                        Show All Steps
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-5">
                {solved.steps.slice(0, revealedSteps).map((step) => (
                  <StepCard
                    key={`${activeProblemId}-${step.id}`}
                    step={step}
                    showToonTips={showToonTips}
                    isHighlighted={highlightedSectionId === step.id}
                  />
                ))}

                {revealedSteps < totalSteps && (
                  <div className="bg-white border border-dashed border-slate-300 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 no-print">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                        <Lock className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          Next: {solved.steps[revealedSteps].heading}
                        </div>
                        <div className="text-xs text-slate-500">
                          {totalSteps - revealedSteps} remaining step{totalSteps - revealedSteps > 1 ? 's' : ''} hidden for practice
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRevealNextStep}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Reveal Next Step
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Final Answer Summary Card */}
            <section
              id="section-final"
              className={`scroll-mt-24 bg-slate-900 text-white rounded-xl p-5 sm:p-6 print-break-avoid print-flat ${
                highlightedSectionId === 'section-final' ? 'highlight-pulse' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-700">
                <h2 className="text-base font-semibold font-display">
                  Final Answer Summary · {solved.meta.shortLabel} ({solved.meta.marks})
                </h2>
                <span className="text-xs text-slate-300 font-mono">γw = {gammaW} kN/m³</span>
              </div>
              <div
                className={`mt-4 grid gap-3 ${
                  solved.finalSummary.length <= 2
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : solved.finalSummary.length === 3
                      ? 'grid-cols-1 sm:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {solved.finalSummary.map((item, idx) => {
                  const style = STEP_THEME_STYLES[item.theme];
                  return (
                    <div key={idx} className="rounded-lg bg-slate-800 border border-slate-700 p-3.5 flex flex-col justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-sm ${style.bannerBg} shrink-0`} aria-hidden="true" />
                        <span className="text-xs text-slate-300 font-medium leading-tight">{item.label}</span>
                      </div>
                      <div className="mt-2.5 flex items-baseline gap-1.5 font-mono tabular-nums flex-wrap">
                        <span className="text-xl font-bold text-white">{item.value}</span>
                        <span className="text-xs font-medium text-slate-300">{item.unit}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </main>
        </div>
      </div>

      {/* Compact Sticky Bottom Control Bar */}
      <BottomControlBar
        currentIndex={currentIndex}
        totalProblems={PROBLEM_CATALOG.length}
        onPrevProblem={() => currentIndex > 0 && selectProblem(PROBLEM_CATALOG[currentIndex - 1].id)}
        onNextProblem={() =>
          currentIndex < PROBLEM_CATALOG.length - 1 &&
          selectProblem(PROBLEM_CATALOG[currentIndex + 1].id)
        }
        revealedSteps={revealedSteps}
        totalSteps={totalSteps}
        onRevealNextStep={handleRevealNextStep}
        onRevealAllSteps={handleRevealAllSteps}
        showToonTips={showToonTips}
        onToggleToonTips={() => setShowToonTips((v) => !v)}
        gammaW={gammaW}
        onToggleGammaW={() => setGammaW((w) => (Math.abs(w - 9.81) < 0.001 ? 10 : 9.81))}
        onPrint={handlePrint}
      />
    </div>
  );
}
