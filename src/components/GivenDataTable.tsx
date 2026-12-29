import { ArrowRight } from 'lucide-react';
import type { GivenDatum } from '../types/soil';
import { SYMBOL_COLOR_CLASSES } from '../types/soil';

interface GivenDataTableProps {
  data: GivenDatum[];
  isHighlighted?: boolean;
}

export function GivenDataTable({ data, isHighlighted }: GivenDataTableProps) {
  return (
    <section
      id="section-given"
      className={`scroll-mt-24 bg-white border border-teal-200 rounded-xl overflow-hidden print-break-avoid print-flat ${
        isHighlighted ? 'highlight-pulse' : ''
      }`}
    >
      {/* Colored Header Banner */}
      <div className="bg-teal-700 text-white px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm sm:text-base font-semibold font-display">
            Given Data, Parameter Naming &amp; Unit Conversions
          </h2>
        </div>
        <span className="text-xs text-teal-100 font-medium">
          Colors match formula substitutions below
        </span>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-teal-50/60 border-b border-teal-100 text-xs font-semibold text-teal-900">
              <th className="py-2.5 px-4 sm:px-5 w-[104px]">Symbol</th>
              <th className="py-2.5 px-4">Full Parameter Name</th>
              <th className="py-2.5 px-4 sm:px-5">Given Value &amp; Unit Conversion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {data.map((row) => {
              const colorCls = SYMBOL_COLOR_CLASSES[row.colorKey];
              return (
                <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 sm:px-5 align-middle">
                    <span
                      className={`inline-flex items-baseline font-mono font-bold text-base px-2.5 py-1 rounded-md border ${colorCls.bg} ${colorCls.border} ${colorCls.text}`}
                    >
                      {row.symbol}
                      {row.symbolSub && (
                        <sub className="text-xs font-semibold ml-[1px]">{row.symbolSub}</sub>
                      )}
                    </span>
                  </td>
                  <td className="py-3 px-4 align-middle">
                    <div className="font-medium text-slate-900">{row.name}</div>
                    {row.isConstant && (
                      <div className="text-xs text-slate-500 mt-0.5">Standard textbook constant</div>
                    )}
                  </td>
                  <td className="py-3 px-4 sm:px-5 align-middle">
                    <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-sm">
                      <span className={`font-semibold ${colorCls.text}`}>{row.rawDisplay}</span>
                      {row.convertedDisplay && (
                        <>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-800 text-xs font-medium">
                            {row.convertedDisplay}
                          </span>
                        </>
                      )}
                    </div>
                    {row.conversionNote && (
                      <div className="text-[11px] text-slate-500 mt-0.5">{row.conversionNote}</div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
