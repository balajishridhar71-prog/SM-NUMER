import { ArrowRight, Lock } from 'lucide-react';
import type { FlowchartNode } from '../types/soil';
import { STEP_THEME_STYLES } from '../types/soil';

interface FlowchartRoadmapProps {
  nodes: FlowchartNode[];
  revealedSteps: number;
  activeNodeId: string | null;
  onSelectNode: (node: FlowchartNode) => void;
}

export function FlowchartRoadmap({
  nodes,
  revealedSteps,
  activeNodeId,
  onSelectNode,
}: FlowchartRoadmapProps) {
  return (
    <section
      aria-label="Solution Heading Flowchart"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 print-break-avoid print-flat"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-sm font-semibold text-slate-900 font-display">
          Solution Roadmap Flowchart
        </h2>
        <span className="text-xs text-slate-500 no-print">
          Click any box to jump to and highlight that step
        </span>
      </div>

      <div className="flex flex-wrap lg:flex-nowrap items-stretch gap-2 overflow-x-auto pb-1">
        {nodes.map((node, index) => {
          const isLocked = node.stepIndex !== undefined && node.stepIndex > revealedSteps;
          const isActive = activeNodeId === node.id;

          const styleClasses =
            node.theme === 'slate'
              ? 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800'
              : `${STEP_THEME_STYLES[node.theme].flowBg} ${STEP_THEME_STYLES[node.theme].flowBorder} ${STEP_THEME_STYLES[node.theme].flowText} hover:brightness-[0.97]`;

          return (
            <div key={node.id} className="flex items-center gap-2 shrink-0 flex-1 min-w-[126px]">
              <button
                type="button"
                onClick={() => onSelectNode(node)}
                className={`w-full h-full min-h-[58px] text-left rounded-lg border px-3 py-2 transition-all cursor-pointer flex flex-col justify-center ${
                  isLocked
                    ? 'bg-slate-50 border-dashed border-slate-300 text-slate-400 hover:border-slate-400 hover:text-slate-600'
                    : styleClasses
                } ${isActive ? 'ring-2 ring-offset-2 ring-blue-600' : ''}`}
                title={isLocked ? `Click to reveal & jump to ${node.title}` : `Jump to ${node.title}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold leading-tight truncate">
                    {node.title}
                  </span>
                  {isLocked && <Lock className="w-3 h-3 shrink-0 opacity-70" />}
                </div>
                <span
                  className={`text-[11px] font-mono tabular-nums mt-1 truncate ${
                    node.theme === 'slate' && !isLocked ? 'text-slate-300' : 'opacity-80'
                  }`}
                >
                  {isLocked ? 'Hidden' : node.subtitle}
                </span>
              </button>

              {index < nodes.length - 1 && (
                <ArrowRight
                  className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block"
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
